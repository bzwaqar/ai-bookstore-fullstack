import React from 'react';
import { Link } from 'react-router-dom';
import { XCircle, ArrowLeft, RefreshCw } from 'lucide-react';

const PaymentFailure = () => {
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
        gap: '24px'
      }}>
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          color: 'var(--error)',
          padding: '16px',
          borderRadius: '50%',
          display: 'inline-flex'
        }}>
          <XCircle size={48} />
        </div>

        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
            Payment Cancelled or Failed
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '8px', lineHeight: '1.5' }}>
            Your transaction was not completed. This could be due to a cancelled checkout or authorization issues. No charges were made.
          </p>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          width: '100%',
          marginTop: '10px'
        }}>
          <Link to="/dashboard" className="btn btn-primary" style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px'
          }}>
            <RefreshCw size={16} />
            Try Purchasing Again
          </Link>

          <Link to="/dashboard" className="btn btn-secondary" style={{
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

export default PaymentFailure;
