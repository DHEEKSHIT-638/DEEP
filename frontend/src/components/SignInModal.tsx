import React, { useState, useEffect } from 'react';
import { Icon } from './icons';
import { api } from '../lib/api';

interface SignInModalProps {
  open: boolean;
  onClose: () => void;
  onSignedIn: (user: { role: string; full_name: string; token: string }) => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({ open, onClose, onSignedIn }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both your institutional username and password.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.login(username.trim(), password);
      onSignedIn({ role: res.role, full_name: res.full_name, token: res.access_token });
      setPassword('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Ensure the FastAPI server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-scrim" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="signin-title">
      <div
        className="modal"
        style={{
          maxWidth: 440,
          borderTop: '4px solid var(--primary-deep)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="modal-hd"
          style={{
            background: 'linear-gradient(180deg, var(--primary-fade) 0%, var(--surface) 100%)',
            textAlign: 'center',
            padding: '24px 24px 16px',
          }}
        >
          <img
            src="/gitam_logo.png"
            alt="GITAM Deemed to be University"
            style={{
              height: 36,
              width: 'auto',
              display: 'inline-block',
              marginBottom: 12,
              background: '#FFFFFF',
              padding: '4px 8px',
              borderRadius: 6,
            }}
          />
          <div className="modal-eyebrow" style={{ color: 'var(--primary)' }}>
            Controller of Examinations · SSO
          </div>
          <div className="modal-title" id="signin-title" style={{ fontSize: 22 }}>
            Sign in to G-Eval
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div
                role="alert"
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'var(--danger-tint)',
                  border: '1px solid var(--danger)',
                  color: 'var(--danger)',
                  fontSize: 12.5,
                  marginBottom: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Icon.Alert size={14} />
                <span>{error}</span>
              </div>
            )}

            <div className="field">
              <label className="field-label field-required" htmlFor="signin-username">
                Username / Institutional ID
              </label>
              <input
                id="signin-username"
                className="input"
                type="text"
                autoComplete="username"
                placeholder="e.g. admin or priya"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="field-label field-required" htmlFor="signin-password">
                Password
              </label>
              <input
                id="signin-password"
                className="input"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div
              style={{
                padding: '10px 12px',
                borderRadius: 8,
                background: 'var(--brand-gold-tint)',
                border: '1px solid var(--line)',
                fontSize: 11.5,
                color: 'var(--ink-2)',
              }}
            >
              JWT bearer tokens expire after 24 hours. All authentication events are recorded under GITAM examination governance.
            </div>
          </div>

          <div className="modal-ft">
            <button type="button" className="btn ghost" onClick={onClose}>
              Continue Demo
            </button>
            <button type="submit" className="btn primary" disabled={loading}>
              <Icon.Lock size={13} /> {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
