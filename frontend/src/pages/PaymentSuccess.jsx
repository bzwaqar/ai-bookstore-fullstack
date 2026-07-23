import React, { useEffect, useState, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft, Ticket, Loader2, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { CartContext } from '../context/CartContext';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [order, setOrder] = useState(null);
  const { clearCart } = useContext(CartContext);

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) {
        setError('No payment session identifier found.');
        setLoading(false);
        return;
      }

      try {
        console.log('[VERIFYING CHECKOUT SESSION]', sessionId);
        const response = await api.post('/purchases/verify', { sessionId });
        if (response.data.success) {
          const verifiedOrder = response.data.order;
          setOrder(verifiedOrder);
          clearCart();

          // Save order to guestOrders in localStorage if user is not logged in
          const savedUser = localStorage.getItem('user');
          if (!savedUser && verifiedOrder && verifiedOrder._id) {
            try {
              const guestOrders = JSON.parse(localStorage.getItem('guestOrders') || '[]');
              if (!guestOrders.includes(verifiedOrder._id)) {
                guestOrders.push(verifiedOrder._id);
                localStorage.setItem('guestOrders', JSON.stringify(guestOrders));
              }
            } catch (storageErr) {
              console.error('Failed to save guest order to localStorage:', storageErr);
            }
          }
        } else {
          setError(response.data.message || 'Payment verification failed.');
        }
      } catch (err) {
        console.error('Payment verification API error:', err);
        setError(err.response?.data?.message || 'Verification failed. Please contact support.');
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId]);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        gap: '16px'
      }}>
        <Loader2 size={48} className="animate-spin" style={{ color: '#8b5cf6' }} />
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)' }}>
          Verifying your purchase...
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Please do not refresh the page or close this tab.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        padding: '20px'
      }}>
        <div className="glass-card animate-fade-in" style={{
          width: '100%',
          maxWidth: '500px',
          padding: '50px 40px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
          border: '1px solid rgba(239, 68, 68, 0.2)'
        }}>
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            color: 'var(--error)',
            padding: '16px',
            borderRadius: '50%',
            display: 'inline-flex'
          }}>
            <AlertCircle size={48} />
          </div>

          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
              Verification Failed
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '8px', lineHeight: '1.5' }}>
              {error}
            </p>
          </div>

          <Link to="/dashboard" className="btn btn-primary" style={{ width: '100%' }}>
            Go to Catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '80vh',
      padding: '40px 20px'
    }}>
      <div className="glass-card animate-fade-in" style={{
        width: '100%',
        maxWidth: '600px',
        padding: '40px 30px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}>
        {/* Success Icon Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            color: 'var(--success)',
            padding: '14px',
            borderRadius: '50%',
            display: 'inline-flex'
          }}>
            <CheckCircle2 size={44} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
              Purchase Confirmed!
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
              Your order has been recorded in the database.
            </p>
          </div>
        </div>

        {/* Order Receipt */}
        {order && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.01)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '12px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            {/* Header info */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
              paddingBottom: '12px',
              fontSize: '0.85rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                <Ticket size={14} />
                <span>Session: {order.stripeSessionId?.substring(0, 16)}...</span>
              </div>
              <div style={{ color: 'var(--text-muted)' }}>
                {new Date(order.createdAt).toLocaleDateString()}
              </div>
            </div>

            {/* Book items bought */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#8b5cf6', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Purchased Books
              </div>
              {order.books?.map((book) => (
                <div key={book._id} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <img 
                    src={book.Image_Path} 
                    alt={book.Title} 
                    style={{ width: '40px', height: '50px', objectFit: 'contain', background: '#161e31', borderRadius: '4px' }} 
                  />
                  <div style={{ flex: '1', minWidth: 0 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-main)' }}>
                      {book.Title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Rating: {book.Rating}/5
                    </div>
                  </div>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {book.Price}
                  </span>
                </div>
              ))}
            </div>

            {/* Total price */}
            <div style={{
              borderTop: '1px solid rgba(255, 255, 255, 0.05)',
              paddingTop: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Paid</span>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--success)' }}>
                £{order.totalAmount?.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Link to="/dashboard" className="btn btn-primary" style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px'
          }}>
            <ArrowLeft size={16} />
            Back to Book Catalogue
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
