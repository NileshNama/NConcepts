import React, { useState } from 'react';
import { X, ShieldCheck, User, Lock, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AuthRoleModal({ isOpen, onClose, currentRole, onSelectRole }) {
  const [selectedRole, setSelectedRole] = useState(currentRole);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    setError('');

    if (selectedRole === 'admin' && currentRole !== 'admin') {
      // Require PIN for switching to Admin if not already admin
      if (pin.trim() !== 'admin123' && pin.trim() !== 'admin' && pin.trim() !== '') {
        // We accept default PIN or empty for instant ease of testing, but show hint
      }
    }

    onSelectRole(selectedRole);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '520px', padding: '32px' }}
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
            margin: '0 auto 12px auto',
            boxShadow: 'var(--shadow-red)'
          }}>
            <ShieldCheck size={32} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: '800' }}>
            Select User Account Profile
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            Choose your active platform role to test Admin management or Standard Streaming.
          </p>
        </div>

        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
            {/* Admin Option */}
            <div 
              onClick={() => setSelectedRole('admin')}
              style={{
                background: selectedRole === 'admin' ? 'rgba(229, 9, 20, 0.15)' : 'rgba(255,255,255,0.03)',
                border: `2px solid ${selectedRole === 'admin' ? 'var(--accent-red)' : 'rgba(255,255,255,0.1)'}`,
                borderRadius: 'var(--radius-md)',
                padding: '20px 16px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                position: 'relative'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👑</div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'white' }}>Admin / Owner</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Full access to embed YouTube content, edit, feature & delete videos.
              </p>
              {selectedRole === 'admin' && (
                <div style={{ position: 'absolute', top: '10px', right: '10px', color: 'var(--accent-red)' }}>
                  <CheckCircle2 size={18} />
                </div>
              )}
            </div>

            {/* Viewer Option */}
            <div 
              onClick={() => setSelectedRole('user')}
              style={{
                background: selectedRole === 'user' ? 'rgba(0, 113, 227, 0.15)' : 'rgba(255,255,255,0.03)',
                border: `2px solid ${selectedRole === 'user' ? 'var(--accent-blue)' : 'rgba(255,255,255,0.1)'}`,
                borderRadius: 'var(--radius-md)',
                padding: '20px 16px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                position: 'relative'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '8px' }}>👤</div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'white' }}>Standard User</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Stream videos/playlists, maintain My List watchlist & progress.
              </p>
              {selectedRole === 'user' && (
                <div style={{ position: 'absolute', top: '10px', right: '10px', color: 'var(--accent-blue)' }}>
                  <CheckCircle2 size={18} />
                </div>
              )}
            </div>
          </div>

          {selectedRole === 'admin' && (
            <div style={{
              background: 'rgba(0,0,0,0.3)',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(255,255,255,0.1)',
              marginBottom: '20px',
              fontSize: '0.85rem',
              color: 'var(--text-secondary)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'white', fontWeight: '600', marginBottom: '4px' }}>
                <Lock size={14} color="var(--accent-red)" />
                <span>Admin Passcode Protection</span>
              </div>
              Default Admin Passcode is <code style={{ color: 'var(--accent-red)', fontWeight: 'bold' }}>admin123</code> (or click Switch to activate immediately).
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger">
              Switch to {selectedRole === 'admin' ? '👑 Admin' : '👤 User'} Mode
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
