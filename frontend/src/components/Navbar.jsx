import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, LogIn, BookOpen, ShieldAlert, LayoutDashboard, Sun, Moon, Sparkles, ShoppingBag } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light');
    } else {
      document.body.classList.remove('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '70px',
      background: 'var(--navbar-bg)',
      backdropFilter: 'blur(15px)',
      borderBottom: '1px solid var(--navbar-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 40px',
      zIndex: 1000,
      transition: 'background 0.3s, border-color 0.3s'
    }}>
      {/* Brand logo */}
      <Link to="/dashboard" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        color: 'var(--text-main)',
        textDecoration: 'none',
        fontSize: '1.4rem',
        fontWeight: 800,
        letterSpacing: '-0.5px'
      }}>
        <BookOpen size={24} style={{ color: '#8b5cf6' }} />
        <span>Book<span style={{ color: '#3b82f6' }}>Scraper</span></span>
      </Link>

      {/* Navigation links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
        <Link to="/dashboard" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: 'var(--text-main)',
          textDecoration: 'none',
          fontWeight: 500,
          fontSize: '0.95rem',
          transition: 'color 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = '#8b5cf6'}
        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-main)'}>
          <LayoutDashboard size={18} />
          Dashboard
        </Link>

        <Link to="/chat" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: 'var(--text-main)',
          textDecoration: 'none',
          fontWeight: 500,
          fontSize: '0.95rem',
          transition: 'color 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = '#8b5cf6'}
        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-main)'}>
          <Sparkles size={18} style={{ color: '#8b5cf6' }} />
          AI Assistant
        </Link>

        <Link to="/my-orders" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: 'var(--text-main)',
          textDecoration: 'none',
          fontWeight: 500,
          fontSize: '0.95rem',
          transition: 'color 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = '#8b5cf6'}
        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-main)'}>
          <ShoppingBag size={18} />
          My Orders
        </Link>

        {user && user.role === 'admin' && (
          <Link to="/admin" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--text-main)',
            textDecoration: 'none',
            fontWeight: 500,
            fontSize: '0.95rem',
            transition: 'color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = '#d946ef'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-main)'}>
            <ShieldAlert size={18} />
            Admin Portal
          </Link>
        )}
      </div>

      {/* User profile, theme toggle & logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          style={{
            background: 'var(--btn-secondary-bg)',
            border: '1px solid var(--btn-secondary-border)',
            color: 'var(--text-main)',
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--btn-secondary-hover-bg)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--btn-secondary-bg)';
          }}
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {user ? (
          <>
            {/* Profile */}
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>{user.name}</div>
              <div style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: user.role === 'admin' ? '#d946ef' : '#3b82f6'
              }}>{user.role}</div>
            </div>

            {/* Logout */}
            <button 
              onClick={handleLogout}
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                color: '#ef4444',
                padding: '8px 14px',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.9rem',
                fontWeight: 600,
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#ef4444';
                e.currentTarget.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                e.currentTarget.style.color = '#ef4444';
              }}>
              <LogOut size={16} />
              Logout
            </button>
          </>
        ) : (
          /* Admin Login */
          <Link 
            to="/login"
            style={{
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              color: '#3b82f6',
              padding: '8px 14px',
              borderRadius: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.9rem',
              fontWeight: 600,
              textDecoration: 'none',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#3b82f6';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(59, 130, 246, 0.1)';
              e.currentTarget.style.color = '#3b82f6';
            }}>
            <LogIn size={16} />
            Admin Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
