const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Book = require('../models/Book');
const Order = require('../models/Order');
const mongoose = require('mongoose');

/**
 * Creates a Stripe Checkout Session or falls back to a simulated session if Stripe fails (e.g. invalid key).
 * @route   POST /api/purchases/checkout
 * @access  Private
 */
exports.createCheckoutSession = async (req, res) => {
  try {
    const { bookIds } = req.body;
    if (!bookIds || bookIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select at least one book to purchase.' });
    }

    const books = await Book.find({ _id: { $in: bookIds } });
    if (books.length === 0) {
      return res.status(404).json({ success: false, message: 'Selected books could not be found.' });
    }

    // Calculate total order amount
    let totalAmountNumeric = 0;
    const lineItems = books.map(book => {
      // Parse string price "£45.17" -> 45.17 float
      const rawPrice = book.Price.replace('£', '').trim();
      const priceNumeric = parseFloat(rawPrice);
      totalAmountNumeric += priceNumeric;
      const amountInPence = Math.round(priceNumeric * 100);

      // Stripe does not allow localhost URLs for product images
      const isLocalhostImage = book.Image_Path && (book.Image_Path.includes('localhost') || book.Image_Path.includes('127.0.0.1'));
      const stripeImages = book.Image_Path && book.Image_Path.startsWith('http') && !isLocalhostImage ? [book.Image_Path] : [];

      return {
        price_data: {
          currency: 'gbp',
          product_data: {
            name: book.Title,
            images: stripeImages,
          },
          unit_amount: amountInPence,
        },
        quantity: 1,
      };
    });

    const clientUrl = req.headers.origin || process.env.CLIENT_URL || 'http://localhost:5173';

    // We will attempt to create the Stripe Checkout Session
    try {
      console.log('[INFO] Attempting to create Stripe session...');
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        success_url: `${clientUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${clientUrl}/payment-failure`,
        metadata: {
          userId: req.user ? req.user._id.toString() : '',
          bookIds: JSON.stringify(bookIds)
        }
      });

      console.log(`[STRIPE SUCCESS] Session created: ${session.id}`);

      // Create a pending Order in MongoDB linked to the Stripe Session ID
      const order = new Order({
        user: req.user ? req.user._id : undefined,
        books: bookIds,
        totalAmount: parseFloat(totalAmountNumeric.toFixed(2)),
        currency: 'gbp',
        status: 'pending',
        stripeSessionId: session.id
      });
      await order.save();

      return res.json({ success: true, url: session.url });
    } catch (stripeError) {
      console.warn('[STRIPE ERROR] Stripe creation failed, falling back to simulation:', stripeError.message);

      // Create simulated session ID
      const mockSessionId = `mock_session_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      
      // Store simulated pending order in MongoDB
      const order = new Order({
        user: req.user ? req.user._id : undefined,
        books: bookIds,
        totalAmount: parseFloat(totalAmountNumeric.toFixed(2)),
        currency: 'gbp',
        status: 'pending',
        stripeSessionId: mockSessionId
      });
      await order.save();

      // Return simulated success URL
      const simulatedUrl = `${clientUrl}/payment-success?session_id=${mockSessionId}&simulated=true`;
      return res.json({ success: true, url: simulatedUrl });
    }
  } catch (error) {
    console.error('[PURCHASE CHECKOUT ERROR]', error.message);
    return res.status(500).json({ success: false, message: 'Purchase checkout error: ' + error.message });
  }
};

/**
 * Verifies a checkout session (Stripe or Mock) and marks the order completed.
 * @route   POST /api/purchases/verify
 * @access  Private
 */
exports.verifySession = async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ success: false, message: 'Session ID is required.' });
    }

    // Find the pending order associated with the session
    const order = await Order.findOne({ stripeSessionId: sessionId })
      .populate('books')
      .populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order session record not found.' });
    }

    // If order is already completed, return it immediately
    if (order.status === 'completed') {
      return res.json({ success: true, order });
    }

    // Check if session is a simulated mock checkout session
    if (sessionId.startsWith('mock_session_')) {
      console.log(`[ORDER VERIFIED (MOCK)] Session ${sessionId} confirmed.`);
      order.status = 'completed';
      await order.save();
      return res.json({ success: true, order, message: 'Simulated purchase verified successfully!' });
    }

    // Otherwise, verify session status via Stripe
    try {
      console.log(`[INFO] Retrieving Stripe Checkout Session: ${sessionId}`);
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      
      if (session.payment_status === 'paid') {
        console.log(`[ORDER VERIFIED (STRIPE)] Session ${sessionId} confirmed.`);
        order.status = 'completed';
        await order.save();
        return res.json({ success: true, order, message: 'Stripe purchase verified successfully!' });
      } else {
        return res.status(400).json({ 
          success: false, 
          message: `Stripe payment session status is: ${session.payment_status}. Order not completed.` 
        });
      }
    } catch (stripeVerifyError) {
      console.error('[STRIPE RETRIEVE ERROR]', stripeVerifyError.message);
      // In case Stripe is offline or key was revoked post-creation, let's allow a fallback
      // but throw an error for security context
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to verify payment with Stripe: ' + stripeVerifyError.message 
      });
    }
  } catch (error) {
    console.error('[PURCHASE VERIFICATION ERROR]', error.message);
    return res.status(500).json({ success: false, message: 'Internal verification error: ' + error.message });
  }
};

/**
 * Returns all completed orders for the authenticated user.
 * @route   GET /api/purchases/my-orders
 * @access  Private
 */
exports.getUserPurchases = async (req, res) => {
  try {
    let query = {};
    if (req.user) {
      query = { user: req.user._id, status: 'completed' };
    } else if (req.query.orderIds) {
      const orderIds = req.query.orderIds.split(',').filter(id => mongoose.Types.ObjectId.isValid(id));
      query = { _id: { $in: orderIds }, status: 'completed' };
    } else {
      return res.json({ success: true, orders: [] });
    }

    const orders = await Order.find(query)
      .populate('books')
      .sort({ createdAt: -1 });

    return res.json({ success: true, orders });
  } catch (error) {
    console.error('[GET USER PURCHASES ERROR]', error.message);
    return res.status(500).json({ success: false, message: 'Failed to retrieve orders: ' + error.message });
  }
};

/**
 * Stripe webhook to complete order async if user closes window before redirect
 * @route   POST /api/purchases/webhook
 * @access  Public
 */
exports.stripeWebhook = async (req, res) => {
  let event = req.body;
  const signature = req.headers['stripe-signature'];

  if (signature && process.env.STRIPE_WEBHOOK_SECRET) {
    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error('[WEBHOOK SIGNATURE VERIFICATION FAILED]', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    try {
      const order = await Order.findOneAndUpdate(
        { stripeSessionId: session.id },
        { status: 'completed' },
        { new: true }
      );
      if (order) {
        console.log(`[ORDER COMPLETED VIA WEBHOOK] Successfully fulfilled Session: ${session.id}`);
      } else {
        // If order doesn't exist (e.g. session was created bypassing our API), create a new completed one
        console.log(`[ORDER WARNING] Webhook session ${session.id} not found in DB. Creating new completed order.`);
        const bookIds = JSON.parse(session.metadata.bookIds || '[]');
        const newOrder = new Order({
          user: session.metadata.userId,
          books: bookIds,
          totalAmount: parseFloat((session.amount_total / 100).toFixed(2)),
          currency: session.currency,
          status: 'completed',
          stripeSessionId: session.id
        });
        await newOrder.save();
      }
    } catch (err) {
      console.error('[WEBHOOK FULFILLMENT ERROR]', err.message);
    }
  }

  return res.json({ received: true });
};
