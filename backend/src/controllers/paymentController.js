const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Book = require('../models/Book');

// @desc    Create Stripe Checkout Session
// @route   POST /api/payments/checkout
// @access  Private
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

    const lineItems = books.map(book => {
      // Parse string price "£45.17" -> 45.17 float -> 4517 (pence)
      const rawPrice = book.Price.replace('£', '').trim();
      const priceNumeric = parseFloat(rawPrice);
      const amountInPence = Math.round(priceNumeric * 100);

      return {
        price_data: {
          currency: 'gbp', // British Pound Sterling
          product_data: {
            name: book.Title,
            images: book.Image_Path && book.Image_Path.startsWith('http') ? [book.Image_Path] : [],
          },
          unit_amount: amountInPence,
        },
        quantity: 1,
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/payment-failure`,
      metadata: {
        userId: req.user._id.toString(),
        bookIds: JSON.stringify(bookIds)
      }
    });

    return res.json({ success: true, url: session.url });
  } catch (error) {
    console.error('[STRIPE ERROR]', error.message);
    return res.status(500).json({ success: false, message: 'Stripe integration error: ' + error.message });
  }
};

// @desc    Stripe Webhook handler
// @route   POST /api/payments/webhook
// @access  Public (Called by Stripe)
exports.stripeWebhook = async (req, res) => {
  let event = req.body;
  const signature = req.headers['stripe-signature'];

  // In production, we construct event using the signature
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

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      console.log(`[ORDER FULFILLED] Payment success for Session: ${session.id}`);
      console.log(`[ORDER FULFILLED] User: ${session.metadata.userId}`);
      console.log(`[ORDER FULFILLED] Purchased Book IDs: ${session.metadata.bookIds}`);
      // Here you would typically store the order inside an Orders collection in MongoDB
      break;
    default:
      console.log(`[WEBHOOK] Unhandled event type ${event.type}`);
  }

  return res.json({ received: true });
};
