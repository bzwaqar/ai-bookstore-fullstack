import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ShoppingCart, Star, Sparkles, BookOpen, ExternalLink, ShieldCheck, Heart, Info, CheckCircle, AlertTriangle, Flame } from 'lucide-react';
import api from '../services/api';
import { CartContext } from '../context/CartContext';

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cart, toggleCart, getCartTotal, handleCheckout, checkoutLoading } = useContext(CartContext);

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorite, setFavorite] = useState(false);
  const [salesCount, setSalesCount] = useState(0);

  useEffect(() => {
    const fetchBookDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        console.log('[API CALL] Fetching book details for ID:', id);
        const response = await api.get(`/books/${id}`);
        if (response.data.success) {
          setBook(response.data.book);
        } else {
          setError(response.data.message || 'Book details could not be found.');
        }
      } catch (err) {
        console.error('Error fetching book details:', err);
        setError(err.response?.data?.message || 'Error connecting to the server. Please try again.');
      } finally {
        setLoading(false);
      }

      // Fetch sales analytics for this specific book independently
      try {
        const analyticsRes = await api.get(`/analytics/books/${id}`);
        if (analyticsRes.data.success) {
          setSalesCount(analyticsRes.data.totalSold);
        }
      } catch (err) {
        console.error('Error fetching sales count:', err);
      }
    };

    fetchBookDetails();
  }, [id]);

  // Deterministically generate a fictional author name using the book ID so it feels realistic
  const getFictionalAuthor = (bookId, categoryName) => {
    if (!bookId) return 'Unknown Scraper Author';
    const authors = [
      'Julian Blackwood', 'Eleanor Vance', 'Arthur Pendelton', 
      'Amelia Thorne', 'Douglas Croft', 'Sarah Jenkins', 
      'Victor Sterling', 'Clarissa Harlowe', 'G. K. Chesterton', 
      'Jane Sterling', 'Richard Vance', 'H. G. Wells (Scraped)'
    ];
    let sum = 0;
    for (let i = 0; i < bookId.length; i++) {
      sum += bookId.charCodeAt(i);
    }
    return `${authors[sum % authors.length]}`;
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        color: '#fff'
      }}>
        <div style={{
          border: '4px solid rgba(139, 92, 246, 0.1)',
          borderLeft: '4px solid #8b5cf6',
          borderRadius: '50%',
          width: '50px',
          height: '50px',
          animation: 'spin 1s linear infinite'
        }}></div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="main-content" style={{ display: 'flex', justifyContent: 'center', padding: '60px 20px' }}>
        <div className="glass-card animate-fade-in" style={{
          width: '100%',
          maxWidth: '550px',
          padding: '40px',
          textAlign: 'center',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px'
        }}>
          <AlertTriangle size={48} style={{ color: 'var(--error)' }} />
          <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Error Loading Book</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>{error || 'The requested book details are unavailable.'}</p>
          </div>
          <Link to="/dashboard" className="btn btn-primary" style={{ width: '100%' }}>
            <ArrowLeft size={16} />
            Back to Book Catalogue
          </Link>
        </div>
      </div>
    );
  }

  const isInCart = cart.some(item => item._id === book._id);
  const fictionalAuthor = getFictionalAuthor(book._id, book.category?.name);

  // Render Stars Helper
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          size={18}
          fill={i <= fullStars ? '#f59e0b' : 'none'}
          color={i <= fullStars ? '#f59e0b' : '#4b5563'}
          style={{ marginRight: '3px' }}
        />
      );
    }
    return stars;
  };

  return (
    <div className="main-content">
      {/* Breadcrumbs */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '0.9rem',
        color: 'var(--text-muted)',
        marginBottom: '30px',
        flexWrap: 'wrap'
      }}>
        <Link to="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#8b5cf6'} onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}>Home</Link>
        <span>/</span>
        <Link to="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#8b5cf6'} onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}>Books</Link>
        <span>/</span>
        <span style={{ color: '#c084fc', fontWeight: 500 }}>{book.category?.name || 'Uncategorized'}</span>
      </div>

      {/* Main Details Card */}
      <div className="glass-card animate-fade-in" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '40px',
        padding: '40px',
        marginBottom: '40px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow Effects inside card */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          left: '-10%',
          width: '300px',
          height: '300px',
          background: 'rgba(139, 92, 246, 0.08)',
          filter: 'blur(80px)',
          borderRadius: '50%',
          pointerEvents: 'none'
        }} />

        {/* Left Column: Image Area */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '360px',
            height: '420px',
            borderRadius: '16px',
            background: 'linear-gradient(145deg, #111827, #1e293b)',
            border: '1px solid rgba(255,255,255,0.06)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
            padding: '30px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <img 
              src={book.Image_Path} 
              alt={book.Title}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                borderRadius: '8px',
                transition: 'transform 0.4s ease'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1.0)'}
            />
            {/* Availability Overlay */}
            <div style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              padding: '6px 12px',
              background: book.Availability === 'In Stock' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(239, 68, 68, 0.9)',
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#fff',
              boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
            }}>
              {book.Availability}
            </div>
          </div>

          {/* Interaction Row */}
          <div style={{ display: 'flex', gap: '15px', width: '100%', maxWidth: '360px' }}>
            <button 
              onClick={() => setFavorite(!favorite)}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px',
                borderRadius: '12px',
                border: '1px solid var(--border-color)',
                background: favorite ? 'rgba(236, 72, 153, 0.1)' : 'rgba(255,255,255,0.02)',
                color: favorite ? '#f472b6' : 'var(--text-main)',
                cursor: 'pointer',
                fontWeight: 600,
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = favorite ? 'rgba(236, 72, 153, 0.1)' : 'rgba(255,255,255,0.02)'}
            >
              <Heart size={18} fill={favorite ? '#f472b6' : 'none'} />
              {favorite ? 'Added to Wishlist' : 'Add to Wishlist'}
            </button>
          </div>
        </div>

        {/* Right Column: Content Area */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}>
          {/* Badge & Info Header */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span style={{
                background: 'rgba(139, 92, 246, 0.15)',
                color: '#c084fc',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                border: '1px solid rgba(139, 92, 246, 0.2)'
              }}>
                {book.category?.name || 'Uncategorized'}
              </span>
              <span style={{
                background: 'rgba(59, 130, 246, 0.1)',
                color: '#60a5fa',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                border: '1px solid rgba(59, 130, 246, 0.15)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <BookOpen size={12} />
                Fictional Catalog
              </span>
            </div>

            <h1 style={{
              fontSize: '2.2rem',
              fontWeight: 800,
              letterSpacing: '-0.8px',
              color: 'var(--text-main)',
              lineHeight: '1.2',
              marginTop: '10px'
            }}>
              {book.Title}
            </h1>

            <div style={{
              fontSize: '1.1rem',
              fontWeight: 500,
              color: 'var(--text-muted)',
              marginTop: '4px'
            }}>
              By <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{fictionalAuthor}</span>
            </div>

            {/* Ratings Summary */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {renderStars(book.Rating)}
              </div>
              <span style={{
                fontSize: '0.9rem',
                fontWeight: 700,
                color: '#f59e0b',
                background: 'rgba(245, 158, 11, 0.1)',
                padding: '2px 8px',
                borderRadius: '6px'
              }}>
                {book.Rating.toFixed(1)} / 5.0
              </span>

              {/* Sales Analytics Badge */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.85rem',
                fontWeight: 700,
                color: '#ef4444',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                padding: '3px 10px',
                borderRadius: '6px',
                marginLeft: '10px'
              }}>
                <Flame size={14} fill="#ef4444" />
                {salesCount} {salesCount === 1 ? 'Copy' : 'Copies'} Sold
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderBottom: '1px solid rgba(255,255,255,0.06)' }} />

          {/* Pricing Banner */}
          <div style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '15px'
          }}>
            <span style={{
              fontSize: '2.5rem',
              fontWeight: 800,
              color: 'var(--success)'
            }}>
              {book.Price}
            </span>
            <span style={{
              fontSize: '0.9rem',
              color: 'var(--text-muted)',
              textDecoration: 'line-through'
            }}>
              {/* Calculate a fake MSRP for premium feel */}
              £{(parseFloat(book.Price.replace('£', '')) * 1.25).toFixed(2)}
            </span>
            <span style={{
              fontSize: '0.85rem',
              fontWeight: 700,
              color: 'var(--error)',
              background: 'rgba(239, 68, 68, 0.1)',
              padding: '2px 8px',
              borderRadius: '6px'
            }}>
              20% Off
            </span>
          </div>

          {/* Description Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Description</h3>
            <p style={{
              color: 'var(--text-muted)',
              fontSize: '0.95rem',
              lineHeight: '1.6',
              textAlign: 'justify'
            }}>
              {book.Description || 'No description is currently available for this book. This fictional title is part of our extensive web-scraped inventory, showcasing standard availability and structural categorization attributes.'}
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="glass-card" style={{
            padding: '20px',
            background: 'rgba(255,255,255,0.01)',
            border: '1px solid rgba(255,255,255,0.04)',
            borderRadius: '12px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px'
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Genre / Category</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: '2px' }}>{book.category?.name || 'Uncategorized'}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Stock Availability</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: '2px', color: book.Availability === 'In Stock' ? 'var(--success)' : 'var(--error)' }}>
                {book.Availability}
              </div>
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Source Metadata</div>
              <a 
                href={book.Product_URL || '#'} 
                target="_blank" 
                rel="noreferrer"
                style={{
                  fontSize: '0.9rem',
                  color: '#3b82f6',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontWeight: 600,
                  marginTop: '4px',
                  wordBreak: 'break-all'
                }}
              >
                <span>Original Scraping URL</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <hr style={{ border: 'none', borderBottom: '1px solid rgba(255,255,255,0.06)' }} />

          {/* CTAs */}
          <div style={{
            display: 'flex',
            gap: '15px',
            flexWrap: 'wrap',
            marginTop: '10px'
          }}>
            <button
              onClick={() => toggleCart(book)}
              className="btn btn-primary"
              style={{
                flex: '1',
                minWidth: '200px',
                background: isInCart ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' : 'var(--primary-gradient)',
                boxShadow: isInCart ? '0 4px 15px rgba(239, 68, 68, 0.3)' : '0 4px 15px rgba(139, 92, 246, 0.3)'
              }}
            >
              <ShoppingCart size={18} />
              {isInCart ? 'Remove from Shopping Cart' : 'Purchase & Add to Cart'}
            </button>

            <Link to="/dashboard" className="btn btn-secondary" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <ArrowLeft size={16} />
              Back to Catalogue
            </Link>
          </div>
        </div>
      </div>

      {/* Sticky Cart Checkout Bar */}
      {cart.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: '25px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '90%',
          maxWidth: '800px',
          background: 'rgba(17, 24, 39, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(139, 92, 246, 0.3)',
          boxShadow: '0 10px 40px rgba(139, 92, 246, 0.25), 0 0 15px rgba(139, 92, 246, 0.15)',
          borderRadius: '20px',
          padding: '16px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 999,
          animation: 'fadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{
              background: 'rgba(139, 92, 246, 0.2)',
              color: '#c084fc',
              padding: '10px',
              borderRadius: '12px'
            }}>
              <ShoppingCart size={22} />
            </div>
            <div>
              <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                Selected Items ({cart.length})
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--success)', marginTop: '2px' }}>
                £{getCartTotal()}
              </div>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={checkoutLoading}
            className="btn btn-primary"
            style={{
              padding: '12px 28px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '1rem',
              fontWeight: 700
            }}
          >
            {checkoutLoading ? 'Processing Checkout...' : 'Checkout via Stripe'}
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default BookDetails;
