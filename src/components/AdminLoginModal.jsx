import React, { useState } from 'react';
import { X, Lock, ShieldCheck, Key, AlertCircle, CheckCircle2 } from 'lucide-react';
import { authenticateAdmin } from '../utils/security';

export default function AdminLoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      const res = authenticateAdmin(username, password);
      setLoading(false);

      if (res.success) {
        onLoginSuccess();
        onClose();
        setPassword('');
      } else {
        setError(res.error);
      }
    }, 400);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '460px', padding: '32px' }}
      >
        <button className="btn-icon modal-close-btn" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'rgba(229, 9, 20, 0.15)',
            color: 'var(--accent-red)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 14px auto',
            boxShadow: 'var(--shadow-red)'
          }}>
            <Lock size={28} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: '800' }}>
            Admin Portal Login
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '4px' }}>
            Authenticate with your secure credentials to unlock platform administration rights.
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(229, 9, 20, 0.15)',
            border: '1px solid var(--accent-red)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#ff6b6b',
            fontSize: '0.88rem'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Admin Username / Email</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. admin" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Secure Admin Password</label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="Enter password..." 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.03)',
            padding: '12px',
            borderRadius: '6px',
            border: '1px solid rgba(255,255,255,0.08)',
            marginBottom: '24px',
            fontSize: '0.8rem',
            color: 'var(--text-muted)'
          }}>
            <div style={{ color: 'white', fontWeight: '700', marginBottom: '2px' }}>
              🔑 Default Admin Credentials:
            </div>
            Username: <code style={{ color: 'var(--accent-red)' }}>admin</code> • Password: <code style={{ color: 'var(--accent-red)' }}>StreamFlix2026!</code>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger" disabled={loading}>
              <ShieldCheck size={18} />
              <span>{loading ? 'Authenticating...' : 'Sign In as Admin'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
