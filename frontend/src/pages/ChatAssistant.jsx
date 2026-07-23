import React, { useState, useRef, useEffect, useContext } from 'react';
import { Sparkles, Send, Bot, User, ShoppingCart, Star, MessageSquare } from 'lucide-react';
import api from '../services/api';
import { CartContext } from '../context/CartContext';
import { Link } from 'react-router-dom';

const ChatAssistant = () => {
  const { cart, toggleCart } = useContext(CartContext);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hello! I am your AI Recommendation Assistant. Ask me anything about our books, categories, or request suggestions (e.g. *'Recommend some historical travel books'* or *'Show me high rated fiction books'*)!",
      timestamp: new Date()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e, customQuery = '') => {
    if (e) e.preventDefault();
    const activeQuery = customQuery || query;
    if (!activeQuery.trim()) return;

    // Add user message
    const userMsg = {
      sender: 'user',
      text: activeQuery,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    if (!customQuery) setQuery('');
    setLoading(true);

    try {
      const response = await api.post('/chat', { query: activeQuery });
      if (response.data.success) {
        // Add bot response with answer text and source books list
        const botMsg = {
          sender: 'bot',
          text: response.data.answer,
          books: response.data.books || [],
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMsg]);
      } else {
        throw new Error(response.data.message || 'Failed to get recommendation.');
      }
    } catch (err) {
      console.error(err);
      const errorMsg = {
        sender: 'bot',
        text: `Sorry, I encountered an error while processing your request: *${err.response?.data?.message || err.message}*. Please try again.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Helper to parse very basic markdown (bold/italic/bullet points)
  const formatMarkdown = (text) => {
    if (!text) return '';
    // Replace markdown bold
    let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // Handle bullet points
    formatted = formatted.replace(/^\*\s(.*)$/gm, '<li>$1</li>');
    // Replace newlines with breaks
    formatted = formatted.split('\n').join('<br />');
    return <span dangerouslySetInnerHTML={{ __html: formatted }} />;
  };

  // Render stars
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          size={12}
          fill={i <= fullStars ? '#f59e0b' : 'none'}
          color={i <= fullStars ? '#f59e0b' : '#4b5563'}
          style={{ marginRight: '1px' }}
        />
      );
    }
    return stars;
  };

  const suggestions = [
    "Recommend some historical travel books",
    "Find high rated fiction and novels",
    "Show me space and science books",
    "Are there any mystery books with 5-star ratings?"
  ];

  return (
    <div className="main-content" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 110px)' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{
            fontSize: '2.2rem',
            fontWeight: 800,
            letterSpacing: '-0.8px',
            background: 'var(--primary-gradient)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <Sparkles size={28} style={{ color: '#8b5cf6' }} />
            AI Book Assistant
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '2px' }}>
            Request book recommendations conceptually using RAG vector similarity search
          </p>
        </div>
      </div>

      {/* Main chat layout */}
      <div className="glass-card" style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        border: '1px solid var(--border-color)',
        borderRadius: '16px'
      }}>
        {/* Messages list */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '30px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px'
        }}>
          {messages.map((msg, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                gap: '15px',
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row'
              }}
            >
              {/* Avatar Icon */}
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: msg.sender === 'user' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(139, 92, 246, 0.15)',
                color: msg.sender === 'user' ? '#3b82f6' : '#8b5cf6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                border: `1px solid ${msg.sender === 'user' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(139, 92, 246, 0.2)'}`
              }}>
                {msg.sender === 'user' ? <User size={18} /> : <Bot size={18} />}
              </div>

              {/* Message Bubble */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{
                  background: msg.sender === 'user' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                  border: `1px solid ${msg.sender === 'user' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255, 255, 255, 0.04)'}`,
                  padding: '16px 20px',
                  borderRadius: msg.sender === 'user' ? '18px 2px 18px 18px' : '2px 18px 18px 18px',
                  fontSize: '0.98rem',
                  lineHeight: '1.6',
                  color: 'var(--text-main)'
                }}>
                  {formatMarkdown(msg.text)}
                </div>

                {/* Source Books Grid (If bot response contains recommendations) */}
                {msg.books && msg.books.length > 0 && (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                    gap: '12px',
                    width: '100%',
                    marginTop: '5px'
                  }}>
                    {msg.books.map(book => {
                      const isInCart = cart.some(item => item._id === book._id);
                      return (
                        <div key={book._id} className="glass-card" style={{
                          padding: '10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                          background: 'rgba(255, 255, 255, 0.01)',
                          border: '1px solid rgba(255, 255, 255, 0.03)',
                          borderRadius: '12px'
                        }}>
                          {/* Image */}
                          <div style={{ height: '110px', overflow: 'hidden', borderRadius: '8px', background: '#161e31', display: 'flex', justifyContent: 'center' }}>
                            <img src={book.Image_Path} alt={book.Title} style={{ height: '100%', objectFit: 'contain' }} />
                          </div>
                          {/* Info */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                            <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#8b5cf6', textTransform: 'uppercase' }}>
                              {book.category?.name || 'Uncategorized'}
                            </span>
                            <Link to={`/book/${book._id}`} style={{
                              fontSize: '0.85rem',
                              fontWeight: 700,
                              textDecoration: 'none',
                              color: '#fff',
                              display: '-webkit-box',
                              WebkitLineClamp: '2',
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              lineHeight: '1.2'
                            }}>
                              {book.Title}
                            </Link>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                              {renderStars(book.Rating)}
                            </div>
                          </div>
                          {/* Price & Cart button */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '8px' }}>
                            <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--success)' }}>{book.Price}</span>
                            <button
                              onClick={() => toggleCart(book)}
                              style={{
                                padding: '4px 8px',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                borderRadius: '6px',
                                border: 'none',
                                cursor: 'pointer',
                                background: isInCart ? '#ef4444' : 'rgba(139, 92, 246, 0.15)',
                                color: isInCart ? '#fff' : '#c084fc'
                              }}
                            >
                              <ShoppingCart size={10} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing Loading Indicator */}
          {loading && (
            <div style={{ display: 'flex', gap: '15px', alignSelf: 'flex-start' }}>
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'rgba(139, 92, 246, 0.15)',
                color: '#8b5cf6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(139, 92, 246, 0.2)'
              }}>
                <Bot size={18} />
              </div>
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.04)',
                padding: '16px 20px',
                borderRadius: '2px 18px 18px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <div className="dot" style={{ animationDelay: '0s' }}></div>
                <div className="dot" style={{ animationDelay: '0.2s' }}></div>
                <div className="dot" style={{ animationDelay: '0.4s' }}></div>
                <style>{`
                  .dot {
                    width: 6px;
                    height: 6px;
                    background: #8b5cf6;
                    border-radius: 50%;
                    animation: bounce 1.2s infinite ease-in-out;
                  }
                  @keyframes bounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-5px); }
                  }
                `}</style>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Prompts (Only visible at start) */}
        {messages.length === 1 && !loading && (
          <div style={{ padding: '0 30px 10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MessageSquare size={12} />
              Suggested prompts:
            </div>
            <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '10px' }}>
              {suggestions.map((p, i) => (
                <button
                  key={i}
                  onClick={(e) => handleSend(e, p)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    color: 'var(--text-main)',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#8b5cf6';
                    e.currentTarget.style.background = 'rgba(139, 92, 246, 0.08)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input area */}
        <form onSubmit={(e) => handleSend(e)} style={{
          padding: '20px 30px',
          borderTop: '1px solid var(--border-color)',
          background: 'rgba(255,255,255,0.01)',
          display: 'flex',
          gap: '15px'
        }}>
          <input
            type="text"
            className="form-input"
            placeholder="Type your search or recommendation request conceptually..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !query.trim()}
            style={{ width: '50px', height: '48px', padding: 0, borderRadius: '12px' }}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatAssistant;
