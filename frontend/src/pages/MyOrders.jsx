import React, { useState, useEffect } from 'react';
import { ShoppingBag, ArrowLeft, Calendar, FileText, Landmark, Star, ExternalLink } from 'lucide-react';
import api from '../services/api';
import { Link } from 'react-router-dom';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        console.log('[API CALL] Fetching completed orders...');
        const savedGuestOrders = localStorage.getItem('guestOrders');
        const params = {};
        if (savedGuestOrders) {
          try {
            params.orderIds = JSON.parse(savedGuestOrders).join(',');
          } catch (e) {
            console.error('Error parsing guestOrders from localStorage:', e);
          }
        }

        const response = await api.get('/purchases/my-orders', { params });
        if (response.data.success) {
          setOrders(response.data.orders);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError(err.response?.data?.message || 'Failed to retrieve order logs.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getTotalSpent = () => {
    return orders.reduce((sum, order) => sum + order.totalAmount, 0).toFixed(2);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="main-content">
      {/* Header */}
      <div style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-1px' }}>
            My Orders
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Track details and download books from your transaction logs
          </p>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
          <div style={{
            border: '4px solid rgba(139, 92, 246, 0.1)',
            borderLeft: '4px solid #8b5cf6',
            borderRadius: '50%',
            width: '50px',
            height: '50px',
            animation: 'spin 1s linear infinite'
          }}></div>
        </div>
      ) : error ? (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <h3>Error Loading Orders</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '5px' }}>{error}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <ShoppingBag size={48} style={{ color: 'var(--text-muted)', marginBottom: '15px' }} />
          <h3>No purchases found.</h3>
          <p style={{ marginTop: '5px' }}>Buy books from the catalogue dashboard to register orders.</p>
          <Link to="/dashboard" className="btn btn-primary" style={{ marginTop: '20px', display: 'inline-flex' }}>
            Browse Books Catalog
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {/* Summary Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px'
          }}>
            <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{
                background: 'rgba(139, 92, 246, 0.15)',
                color: '#8b5cf6',
                padding: '12px',
                borderRadius: '12px'
              }}>
                <ShoppingBag size={24} />
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Completed Orders</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '2px' }}>{orders.length}</div>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{
                background: 'rgba(16, 185, 129, 0.15)',
                color: 'var(--success)',
                padding: '12px',
                borderRadius: '12px'
              }}>
                <Landmark size={24} />
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Money Invested</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)', marginTop: '2px' }}>£{getTotalSpent()}</div>
              </div>
            </div>
          </div>

          {/* Orders History list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {orders.map(order => (
              <div key={order._id} className="glass-card animate-fade-in" style={{ padding: '25px' }}>
                {/* Order Top Info */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '15px',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  paddingBottom: '15px',
                  marginBottom: '20px'
                }}>
                  <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      <Calendar size={16} />
                      <span>{formatDate(order.createdAt)}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <FileText size={16} />
                      <span style={{ fontFamily: 'monospace' }}>TX: {order.stripeSessionId?.substring(0, 24)}...</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{
                      background: 'rgba(16, 185, 129, 0.15)',
                      color: 'var(--success)',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      textTransform: 'uppercase'
                    }}>
                      Completed
                    </span>
                    <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--success)' }}>
                      £{order.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Book rows inside order */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {order.books.map(book => (
                    <div key={book._id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '15px',
                      padding: '10px',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid rgba(255,255,255,0.02)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        {/* Book image */}
                        <div style={{ width: '45px', height: '60px', borderRadius: '4px', overflow: 'hidden', background: '#161e31', display: 'flex', justifyContent: 'center' }}>
                          <img src={book.Image_Path} alt={book.Title} style={{ height: '100%', objectFit: 'contain' }} />
                        </div>
                        {/* Title, rating */}
                        <div>
                          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>{book.Title}</h4>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                            <span style={{ fontSize: '0.75rem', color: '#f59e0b', display: 'flex', alignItems: 'center' }}>
                              ★ {book.Rating}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>{book.Price}</span>
                        <Link to={`/book/${book._id}`} className="btn btn-secondary" style={{
                          padding: '6px 12px',
                          fontSize: '0.8rem',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <span>View Detail</span>
                          <ExternalLink size={12} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
