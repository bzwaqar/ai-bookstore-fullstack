import React, { useState, useEffect, useRef, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { CartContext } from '../context/CartContext';
import { Search, SlidersHorizontal, ShoppingCart, Star, ArrowRight, ChevronLeft, ChevronRight, MessageSquare, Send, X, Sparkles, Loader2 } from 'lucide-react';

const Dashboard = () => {
  const { cart, toggleCart, getCartTotal, handleCheckout, checkoutLoading } = useContext(CartContext);

  // Query parameters state
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSort, setSelectedSort] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);

  // UI state
  const [loading, setLoading] = useState(true);

  // AI Assistant UI State
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hello! I am your AI Book Assistant. Ask me anything about our books catalogue! For example, try:\n\n* "Suggest beginner programming books"\n* "Show me travel-related books"\n* "Which books have a high rating?"\n* "Recommend books similar to adventure stories."'
    }
  ]);
  const [queryText, setQueryText] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState(null);

  const chatMessagesEndRef = useRef(null);

  // Scroll chat drawer to bottom on new messages
  useEffect(() => {
    if (chatOpen && chatMessagesEndRef.current) {
      chatMessagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, chatLoading, chatOpen]);

  // Handle RAG Chat submit
  const handleSendChat = async (e) => {
    if (e) e.preventDefault();
    if (!queryText.trim() || chatLoading) return;

    const currentQuery = queryText;
    setMessages(prev => [...prev, { sender: 'user', text: currentQuery }]);
    setQueryText('');
    setChatLoading(true);
    setChatError(null);

    try {
      console.log('[API CALL] Sending query to RAG chatbot:', currentQuery);
      const response = await api.post('/chat', { query: currentQuery });
      if (response.data.success) {
        setMessages(prev => [...prev, {
          sender: 'ai',
          text: response.data.answer,
          books: response.data.books || []
        }]);
      } else {
        setChatError(response.data.message || 'The AI assistant failed to process your query.');
      }
    } catch (err) {
      console.error('[CHAT ERROR]', err);
      setChatError(err.response?.data?.message || 'Error connecting to the AI Assistant.');
    } finally {
      setChatLoading(false);
    }
  };

  // Convert basic Markdown to JSX element lists
  const renderMessageText = (text) => {
    if (!text) return null;
    const lines = text.split('\n');
    return lines.map((line, i) => {
      let cleanLine = line;
      // Bold syntax **text**
      cleanLine = cleanLine.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Italic syntax *text* or _text_
      cleanLine = cleanLine.replace(/\*(.*?)\*/g, '<em>$1</em>');
      cleanLine = cleanLine.replace(/_(.*?)_/g, '<em>$1</em>');

      if (cleanLine.trim().startsWith('- ') || cleanLine.trim().startsWith('* ')) {
        const bulletText = cleanLine.trim().substring(2);
        return (
          <li 
            key={i} 
            dangerouslySetInnerHTML={{ __html: bulletText }} 
            style={{ marginLeft: '20px', marginBottom: '4px', listStyleType: 'disc' }} 
          />
        );
      }
      return (
        <p 
          key={i} 
          dangerouslySetInnerHTML={{ __html: cleanLine }} 
          style={{ minHeight: '1.2em', marginBottom: '8px' }} 
        />
      );
    });
  };

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');
        if (response.data.success) {
          setCategories(response.data.categories);
        }
      } catch (err) {
        console.error('Error fetching categories:', err.message);
      }
    };
    fetchCategories();
  }, []);

  // Fetch books when search/category/sort/page changes
  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const params = {
          page,
          limit: 12,
          search: search || undefined,
          category: selectedCategory || undefined,
          sort: selectedSort || undefined
        };
        const response = await api.get('/books', { params });
        if (response.data.success) {
          setBooks(response.data.books);
          setTotalPages(response.data.pages);
          setTotalBooks(response.data.total);
        }
      } catch (err) {
        console.error('Error fetching books:', err.message);
      } finally {
        setLoading(false);
      }
    };

    // Debounce search query to avoid spamming requests
    const delayDebounceFn = setTimeout(() => {
      fetchBooks();
    }, search ? 400 : 0);

    return () => clearTimeout(delayDebounceFn);
  }, [search, selectedCategory, selectedSort, page]);

  // Reset page when filters change
  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSelectedSort(e.target.value);
    setPage(1);
  };

  // Cart operations are now managed globally via CartContext

  // Render Star ratings
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          size={14}
          fill={i <= fullStars ? '#f59e0b' : 'none'}
          color={i <= fullStars ? '#f59e0b' : '#4b5563'}
          style={{ marginRight: '2px' }}
        />
      );
    }
    return stars;
  };

  return (
    <div className="main-content">
      {/* Page Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px',
        marginBottom: '40px',
        animation: 'fadeIn 0.5s ease'
      }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-1px', background: 'var(--primary-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Book Catalogue
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginTop: '4px' }}>
            Browse and purchase through {totalBooks} verified book titles
          </p>
        </div>
        
        <button
          onClick={() => setChatOpen(true)}
          className="btn btn-secondary"
          style={{
            padding: '10px 20px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            background: 'rgba(139, 92, 246, 0.05)',
            color: '#c084fc',
            fontWeight: 700
          }}
        >
          <Sparkles size={16} style={{ color: '#8b5cf6' }} />
          Ask AI Assistant
        </button>
      </div>

      {/* Filters & Control Panel */}
      <div className="glass-card" style={{
        padding: '20px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1', minWidth: '280px' }}>
          <Search size={18} style={{
            position: 'absolute',
            left: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)'
          }} />
          <input
            type="text"
            className="form-input"
            placeholder="Search book titles..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            style={{ paddingLeft: '48px' }}
          />
        </div>

        {/* Dropdowns */}
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <SlidersHorizontal size={16} style={{ color: 'var(--text-muted)' }} />
            <select 
              value={selectedCategory} 
              onChange={handleCategoryChange}
              className="form-input"
              style={{ width: '180px', padding: '10px 16px', cursor: 'pointer' }}>
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <select 
            value={selectedSort} 
            onChange={handleSortChange}
            className="form-input"
            style={{ width: '180px', padding: '10px 16px', cursor: 'pointer' }}>
            <option value="">Sort By (Latest)</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Rating: High to Low</option>
            <option value="rating_asc">Rating: Low to High</option>
          </select>
        </div>
      </div>

      {/* Book Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
          <div style={{
            border: '4px solid rgba(139, 92, 246, 0.1)',
            borderLeft: '4px solid #8b5cf6',
            borderRadius: '50%',
            width: '50px',
            height: '50px',
            animation: 'spin 1s linear infinite'
          }}></div>
        </div>
      ) : books.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px 40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <h3>No books match your criteria.</h3>
          <p style={{ marginTop: '5px' }}>Try clearing filters or search terms.</p>
        </div>
      ) : (
        <>
          <div className="books-grid">
            {books.map(book => {
              const isInCart = cart.some(item => item._id === book._id);
              return (
                <div key={book._id} className="glass-card" style={{
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  height: '100%'
                }}>
                  {/* Clickable cover and details */}
                  <Link to={`/book/${book._id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                    {/* Book Cover Image */}
                    <div style={{
                      width: '100%',
                      height: '240px',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      background: '#161e31',
                      position: 'relative'
                    }}>
                      <img 
                        src={book.Image_Path} 
                        alt={book.Title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                          transition: 'transform 0.5s ease'
                        }}
                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.08)'}
                        onMouseLeave={(e) => e.target.style.transform = 'scale(1.0)'}
                      />
                      <div style={{
                        position: 'absolute',
                        bottom: '10px',
                        right: '10px',
                        padding: '4px 10px',
                        background: book.Availability === 'In Stock' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(239, 68, 68, 0.9)',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: '#fff'
                      }}>
                        {book.Availability}
                      </div>
                    </div>

                    {/* Details */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: '1' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#8b5cf6', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {book.category?.name || 'Uncategorized'}
                      </span>
                      <h3 style={{
                        fontSize: '1.05rem',
                        fontWeight: 700,
                        lineHeight: '1.3',
                        display: '-webkit-box',
                        WebkitLineClamp: '2',
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        height: '42px',
                        color: 'var(--text-main)'
                      }} title={book.Title}>
                        {book.Title}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        {renderStars(book.Rating)}
                      </div>
                    </div>
                  </Link>

                  {/* Pricing and Action */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid rgba(255,255,255,0.05)',
                    paddingTop: '12px',
                    marginTop: '4px'
                  }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--success)' }}>
                      {book.Price}
                    </span>
                    <button
                      onClick={() => toggleCart(book)}
                      style={{
                        padding: '8px 12px',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        borderRadius: '8px',
                        border: 'none',
                        cursor: 'pointer',
                        background: isInCart ? '#ef4444' : 'rgba(139, 92, 246, 0.15)',
                        color: isInCart ? '#fff' : '#c084fc',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        if (!isInCart) {
                          e.currentTarget.style.background = '#8b5cf6';
                          e.currentTarget.style.color = '#fff';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isInCart) {
                          e.currentTarget.style.background = 'rgba(139, 92, 246, 0.15)';
                          e.currentTarget.style.color = '#c084fc';
                        }
                      }}
                    >
                      <ShoppingCart size={14} />
                      {isInCart ? 'Remove' : 'Buy'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '15px',
              marginTop: '40px',
              paddingBottom: cart.length > 0 ? '100px' : '0'
            }}>
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="btn btn-secondary"
                style={{ padding: '8px 12px', borderRadius: '8px' }}>
                <ChevronLeft size={18} />
              </button>
              <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="btn btn-secondary"
                style={{ padding: '8px 12px', borderRadius: '8px' }}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}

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

      {/* Floating AI assistant button */}
      {!chatOpen && (
        <button 
          className="ai-chat-toggle"
          onClick={() => setChatOpen(true)}
          title="Ask AI Book Assistant"
        >
          <Sparkles size={24} />
        </button>
      )}

      {/* AI Assistant Chat Drawer */}
      <div className={`ai-chat-drawer ${chatOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="ai-chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={20} style={{ color: '#8b5cf6' }} />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>AI Assistant</h3>
          </div>
          <button 
            onClick={() => setChatOpen(false)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4px',
              borderRadius: '50%',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <X size={20} />
          </button>
        </div>

        {/* Messages */}
        <div className="ai-chat-messages">
          {messages.map((msg, index) => (
            <div key={index} className={`message-bubble ${msg.sender}`}>
              <div className="message-text">
                {renderMessageText(msg.text)}
              </div>

              {/* Recommended Books List */}
              {msg.books && msg.books.length > 0 && (
                <div className="recommended-books-container">
                  <div className="recommended-books-title">Matching Recommendations</div>
                  <div className="recommended-books-list">
                    {msg.books.map(book => {
                      const isInCart = cart.some(item => item._id === book._id);
                      return (
                        <div key={book._id} className="rec-book-card">
                          <img src={book.Image_Path} alt={book.Title} />
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-main)', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden', height: '30px', lineHeight: '1.2' }} title={book.Title}>
                            {book.Title}
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--success)' }}>{book.Price}</span>
                            <button
                              onClick={() => toggleCart(book)}
                              style={{
                                background: isInCart ? '#ef4444' : 'rgba(139, 92, 246, 0.15)',
                                color: isInCart ? '#fff' : '#c084fc',
                                border: 'none',
                                padding: '4px 6px',
                                borderRadius: '4px',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '2px'
                              }}
                            >
                              <ShoppingCart size={10} />
                              {isInCart ? 'Remove' : 'Buy'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {chatLoading && (
            <div className="typing-indicator">
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
            </div>
          )}

          {chatError && (
            <div style={{
              alignSelf: 'center',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: '#ef4444',
              padding: '10px 14px',
              borderRadius: '12px',
              fontSize: '0.85rem',
              textAlign: 'center',
              maxWidth: '90%'
            }}>
              {chatError}
            </div>
          )}
          
          <div ref={chatMessagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendChat} className="ai-chat-footer" style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Ask AI Book Assistant..."
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            disabled={chatLoading}
            style={{ flex: 1, padding: '10px 14px', fontSize: '0.9rem', borderRadius: '10px' }}
          />
          <button
            type="submit"
            disabled={chatLoading || !queryText.trim()}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: queryText.trim() ? 'var(--primary-gradient)' : 'rgba(255,255,255,0.03)',
              color: queryText.trim() ? '#fff' : 'var(--text-muted)',
              border: '1px solid rgba(255,255,255,0.08)',
              cursor: queryText.trim() ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Dashboard;
