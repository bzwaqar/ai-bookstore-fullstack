import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { BookOpen, Tag, Users, Plus, Edit2, Trash2, Ban, ShieldCheck, AlertCircle, BarChart2, TrendingUp } from 'lucide-react';

const AdminPortal = () => {
  const [activeTab, setActiveTab] = useState('books');

  // Shared state
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // 1. Books State
  const [books, setBooks] = useState([]);
  const [bookForm, setBookForm] = useState({
    id: null,
    Title: '',
    Price: '',
    Rating: 5,
    categoryId: '',
    Availability: 'In Stock',
    Image_Path: '',
    Description: ''
  });
  const [isBookEditing, setIsBookEditing] = useState(false);

  // 2. Categories State
  const [catForm, setCatForm] = useState({
    id: null,
    name: '',
    description: ''
  });
  const [isCatEditing, setIsCatEditing] = useState(false);

  // 3. Users State
  const [users, setUsers] = useState([]);

  // 4. Analytics State
  const [bookAnalytics, setBookAnalytics] = useState([]);
  const [categoryAnalytics, setCategoryAnalytics] = useState([]);

  // Fetch all basic data
  const fetchData = async () => {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      if (activeTab === 'books') {
        const [booksRes, catsRes] = await Promise.all([
          api.get('/books?limit=50'),
          api.get('/categories')
        ]);
        if (booksRes.data.success) setBooks(booksRes.data.books);
        if (catsRes.data.success) setCategories(catsRes.data.categories);
      } else if (activeTab === 'categories') {
        const response = await api.get('/categories');
        if (response.data.success) setCategories(response.data.categories);
      } else if (activeTab === 'users') {
        const response = await api.get('/users');
        if (response.data.success) setUsers(response.data.users);
      } else if (activeTab === 'analytics') {
        const [booksRes, catsRes] = await Promise.all([
          api.get('/analytics/books'),
          api.get('/analytics/categories')
        ]);
        if (booksRes.data.success) setBookAnalytics(booksRes.data.analytics);
        if (catsRes.data.success) setCategoryAnalytics(catsRes.data.analytics);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // Alert flash helpers
  const triggerSuccess = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };
  const triggerError = (msg) => {
    setError(msg);
    setTimeout(() => setError(''), 4000);
  };

  // --- BOOK OPERATIONS ---
  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isBookEditing) {
        const response = await api.put(`/books/${bookForm.id}`, bookForm);
        if (response.data.success) {
          triggerSuccess('Book updated successfully!');
          resetBookForm();
          fetchData();
        }
      } else {
        const response = await api.post('/books', bookForm);
        if (response.data.success) {
          triggerSuccess('Book created successfully!');
          resetBookForm();
          fetchData();
        }
      }
    } catch (err) {
      triggerError(err.response?.data?.message || 'Book operation failed.');
    }
  };

  const editBook = (book) => {
    setBookForm({
      id: book._id,
      Title: book.Title,
      Price: book.Price.replace('£', ''),
      Rating: book.Rating,
      categoryId: book.category?._id || '',
      Availability: book.Availability,
      Image_Path: book.Image_Path,
      Description: book.Description || ''
    });
    setIsBookEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteBook = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      const response = await api.delete(`/books/${id}`);
      if (response.data.success) {
        triggerSuccess('Book record deleted successfully!');
        fetchData();
      }
    } catch (err) {
      triggerError(err.response?.data?.message || 'Could not delete book.');
    }
  };

  const resetBookForm = () => {
    setBookForm({
      id: null,
      Title: '',
      Price: '',
      Rating: 5,
      categoryId: '',
      Availability: 'In Stock',
      Image_Path: '',
      Description: ''
    });
    setIsBookEditing(false);
  };


  // --- CATEGORY OPERATIONS ---
  const handleCatSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isCatEditing) {
        const response = await api.put(`/categories/${catForm.id}`, catForm);
        if (response.data.success) {
          triggerSuccess('Category updated successfully!');
          resetCatForm();
          fetchData();
        }
      } else {
        const response = await api.post('/categories', catForm);
        if (response.data.success) {
          triggerSuccess('Category created successfully!');
          resetCatForm();
          fetchData();
        }
      }
    } catch (err) {
      triggerError(err.response?.data?.message || 'Category operation failed.');
    }
  };

  const editCategory = (cat) => {
    setCatForm({
      id: cat._id,
      name: cat.name,
      description: cat.description || ''
    });
    setIsCatEditing(true);
  };

  const deleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      const response = await api.delete(`/categories/${id}`);
      if (response.data.success) {
        triggerSuccess('Category deleted successfully.');
        fetchData();
      }
    } catch (err) {
      triggerError(err.response?.data?.message || 'Could not delete category.');
    }
  };

  const resetCatForm = () => {
    setCatForm({ id: null, name: '', description: '' });
    setIsCatEditing(false);
  };


  // --- USER OPERATIONS ---
  const toggleBlockUser = async (id) => {
    try {
      const response = await api.put(`/users/${id}/block`);
      if (response.data.success) {
        triggerSuccess(response.data.message);
        fetchData();
      }
    } catch (err) {
      triggerError(err.response?.data?.message || 'Block operation failed.');
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      const response = await api.delete(`/users/${id}`);
      if (response.data.success) {
        triggerSuccess(response.data.message);
        fetchData();
      }
    } catch (err) {
      triggerError(err.response?.data?.message || 'Could not delete user.');
    }
  };


  return (
    <div className="main-content">
      <div style={{ marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-1px' }}>
          Admin Panel
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Manage books, categories, and block unauthorized users
        </p>
      </div>

      {/* Tab select bar */}
      <div style={{
        display: 'flex',
        gap: '15px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        paddingBottom: '15px',
        marginBottom: '35px'
      }}>
        <button
          onClick={() => setActiveTab('books')}
          className={`btn ${activeTab === 'books' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '10px 20px', borderRadius: '10px' }}
        >
          <BookOpen size={16} />
          Books
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`btn ${activeTab === 'categories' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '10px 20px', borderRadius: '10px' }}
        >
          <Tag size={16} />
          Categories
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '10px 20px', borderRadius: '10px' }}
        >
          <Users size={16} />
          Users
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`btn ${activeTab === 'analytics' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '10px 20px', borderRadius: '10px' }}
        >
          <BarChart2 size={16} />
          Sales Analytics
        </button>
      </div>

      {/* Message Notifications */}
      {message && (
        <div className="animate-fade-in" style={{
          padding: '12px 20px',
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.2)',
          color: 'var(--success)',
          borderRadius: '12px',
          marginBottom: '20px',
          fontWeight: 500
        }}>{message}</div>
      )}

      {error && (
        <div className="animate-fade-in" style={{
          padding: '12px 20px',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          color: 'var(--error)',
          borderRadius: '12px',
          marginBottom: '20px',
          fontWeight: 500
        }}>{error}</div>
      )}

      {/* loading indicator */}
      {loading && books.length === 0 && users.length === 0 && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '50px 0' }}>
          <div style={{
            border: '3px solid rgba(139, 92, 246, 0.1)',
            borderLeft: '3px solid #8b5cf6',
            borderRadius: '50%',
            width: '30px',
            height: '30px',
            animation: 'spin 1s linear infinite'
          }}></div>
        </div>
      )}

      {/* TAB CONTENTS: BOOKS */}
      {activeTab === 'books' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {/* Add / Edit Book Form */}
          <div className="glass-card" style={{ padding: '30px' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={20} style={{ color: '#8b5cf6' }} />
              {isBookEditing ? 'Edit Book Details' : 'Add New Book Record'}
            </h2>

            <form onSubmit={handleBookSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Book Title</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Rising Strong"
                  value={bookForm.Title}
                  onChange={(e) => setBookForm({ ...bookForm, Title: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Price (£)</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. 45.17"
                  value={bookForm.Price}
                  onChange={(e) => setBookForm({ ...bookForm, Price: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Rating (1 - 5 stars)</label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  required
                  className="form-input"
                  value={bookForm.Rating}
                  onChange={(e) => setBookForm({ ...bookForm, Rating: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Category</label>
                <select
                  required
                  className="form-input"
                  value={bookForm.categoryId}
                  onChange={(e) => setBookForm({ ...bookForm, categoryId: e.target.value })}
                  style={{ cursor: 'pointer' }}
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Availability</label>
                <select
                  className="form-input"
                  value={bookForm.Availability}
                  onChange={(e) => setBookForm({ ...bookForm, Availability: e.target.value })}
                  style={{ cursor: 'pointer' }}
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Image Link (URL)</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. http://localhost:8000/images/Nonfiction/Rising_Strong.jpg"
                  value={bookForm.Image_Path}
                  onChange={(e) => setBookForm({ ...bookForm, Image_Path: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', gridColumn: 'span 1' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Description (Optional)</label>
                <textarea
                  className="form-input"
                  placeholder="Enter book description summary..."
                  value={bookForm.Description}
                  onChange={(e) => setBookForm({ ...bookForm, Description: e.target.value })}
                  style={{ minHeight: '80px', resize: 'vertical' }}
                />
              </div>

              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '15px', marginTop: '10px' }}>
                <button type="submit" className="btn btn-primary">
                  {isBookEditing ? 'Update Book' : 'Add Book'}
                </button>
                {isBookEditing && (
                  <button type="button" onClick={resetBookForm} className="btn btn-secondary">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Book List table */}
          <div className="glass-card" style={{ overflowX: 'auto', padding: '20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>Cover</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>Title</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>Category</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>Price</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>Rating</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map(book => (
                  <tr key={book._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <img src={book.Image_Path} alt={book.Title} style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'contain', background: '#161e31' }} />
                    </td>
                    <td style={{ padding: '12px 16px', fontWeight: 600, maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {book.Title}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#8b5cf6', fontWeight: 500 }}>
                      {book.category?.name || 'Uncategorized'}
                    </td>
                    <td style={{ padding: '12px 16px', color: 'var(--success)', fontWeight: 700 }}>
                      {book.Price}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#f59e0b' }}>
                      ⭐ {book.Rating}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button onClick={() => editBook(book)} className="btn btn-secondary" style={{ padding: '6px 10px', borderRadius: '6px' }}>
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => deleteBook(book._id)} className="btn btn-danger" style={{ padding: '6px 10px', borderRadius: '6px' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENTS: CATEGORIES */}
      {activeTab === 'categories' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px', alignItems: 'start', flexWrap: 'wrap' }}>
          {/* Add / Edit Category Form */}
          <div className="glass-card" style={{ padding: '25px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px' }}>
              {isCatEditing ? 'Edit Category' : 'Create Category'}
            </h3>
            <form onSubmit={handleCatSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Category Name</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Biography"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Description (Optional)</label>
                <textarea
                  className="form-input"
                  placeholder="Brief summary description..."
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  style={{ minHeight: '80px', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px' }}>
                  {isCatEditing ? 'Update' : 'Create'}
                </button>
                {isCatEditing && (
                  <button type="button" onClick={resetCatForm} className="btn btn-secondary" style={{ padding: '10px 20px' }}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Category List */}
          <div className="glass-card" style={{ padding: '20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>Name</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>Description</th>
                  <th style={{ padding: '12px 16px', color: 'var(--text-muted)', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(cat => (
                  <tr key={cat._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 600 }}>{cat.name}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{cat.description || 'No description provided'}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button onClick={() => editCategory(cat)} className="btn btn-secondary" style={{ padding: '6px 10px', borderRadius: '6px' }}>
                          <Edit2 size={12} />
                        </button>
                        <button onClick={() => deleteCategory(cat._id)} className="btn btn-danger" style={{ padding: '6px 10px', borderRadius: '6px' }}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENTS: USERS */}
      {activeTab === 'users' && (
        <div className="glass-card" style={{ padding: '20px', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>Name</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>Email</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>Role</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>Status</th>
                <th style={{ padding: '12px 16px', color: 'var(--text-muted)', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{u.name}</td>
                  <td style={{ padding: '12px 16px' }}>{u.email}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '3px 8px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      borderRadius: '4px',
                      textTransform: 'uppercase',
                      background: u.role === 'admin' ? 'rgba(217, 70, 239, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                      color: u.role === 'admin' ? '#d946ef' : '#3b82f6'
                    }}>{u.role}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {u.isBlocked ? (
                      <span style={{ color: 'var(--error)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Ban size={14} /> Blocked
                      </span>
                    ) : (
                      <span style={{ color: 'var(--success)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <ShieldCheck size={14} /> Active
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                    {u.role !== 'admin' && (
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          onClick={() => toggleBlockUser(u._id)}
                          className="btn btn-secondary"
                          style={{
                            padding: '6px 12px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            borderRadius: '6px',
                            color: u.isBlocked ? 'var(--success)' : 'var(--warning)',
                            borderColor: u.isBlocked ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'
                          }}
                        >
                          {u.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                        <button
                          onClick={() => deleteUser(u._id)}
                          className="btn btn-danger"
                          style={{ padding: '6px 10px', borderRadius: '6px' }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB CONTENTS: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }} className="animate-fade-in">
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
            
            {/* Top Selling Books Chart */}
            <div className="glass-card" style={{ padding: '30px' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <TrendingUp size={22} style={{ color: '#ef4444' }} />
                Top Selling Books
              </h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {bookAnalytics.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No completed sales data available yet.</p>
                ) : (
                  bookAnalytics.slice(0, 10).map((item, idx) => {
                    // Calculate percentage width relative to the highest seller
                    const maxSold = bookAnalytics[0].totalSold;
                    const widthPercent = (item.totalSold / maxSold) * 100;
                    
                    return (
                      <div key={item._id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600 }}>
                          <span style={{ maxWidth: '70%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {idx + 1}. {item.title || 'Unknown Book'}
                          </span>
                          <span style={{ color: '#ef4444' }}>{item.totalSold} sold</span>
                        </div>
                        {/* Progress Bar Track */}
                        <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                          {/* Progress Fill */}
                          <div style={{
                            width: `${widthPercent}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #ef4444, #f97316)',
                            borderRadius: '10px',
                            transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)'
                          }}></div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Category Analytics Chart */}
            <div className="glass-card" style={{ padding: '30px' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <BarChart2 size={22} style={{ color: '#3b82f6' }} />
                Sales by Category
              </h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {categoryAnalytics.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No category sales data available yet.</p>
                ) : (
                  categoryAnalytics.map((item, idx) => {
                    const maxSold = categoryAnalytics[0].totalSold;
                    const widthPercent = (item.totalSold / maxSold) * 100;
                    
                    return (
                      <div key={item._id || 'uncat'} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600 }}>
                          <span>{item.categoryName}</span>
                          <span style={{ color: '#3b82f6' }}>{item.totalSold} sold</span>
                        </div>
                        <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                          <div style={{
                            width: `${widthPercent}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
                            borderRadius: '10px',
                            transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)'
                          }}></div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPortal;
