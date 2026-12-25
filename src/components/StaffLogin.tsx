import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { useRestaurant } from '../context/RestaurantContext';
import { isFirebaseConfigured } from '../services/firebase';
import type { PageRoute, UserRole } from '../types/models';

interface StaffLoginProps {
  title: string;
  requiredRole: UserRole;
  onNavigate: (route: PageRoute) => void;
}

export function StaffLogin({ title, requiredRole, onNavigate }: StaffLoginProps) {
  const { settings } = useRestaurant();
  const { signIn, signInDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await signIn(email, password);
      if (requiredRole === 'admin' && user.role !== 'admin') {
        setError('This dashboard requires an Admin/Owner account.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="qr-login-screen">
      <div className="qr-login-card">
        <div>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-caramel)' }}>
            {settings.name}
          </span>
          <h1>{title}</h1>
          <p>
            {requiredRole === 'admin'
              ? 'Sign in with your restaurant owner/admin account.'
              : 'Sign in with your reception or admin account to manage live orders.'}
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div className="qr-alert qr-alert--warning">
            <strong>Demo Mode (Local Storage):</strong> Firebase credentials are not configured in <code>.env</code> yet. You can test the full workflow right now using the Demo Sign-In button below.
          </div>
        )}

        {error && <div className="qr-alert qr-alert--error">{error}</div>}

        {isFirebaseConfigured ? (
          <form onSubmit={(e) => void handleSubmit(e)} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="qr-field">
              <label htmlFor="staff-email">Email</label>
              <input
                id="staff-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@restaurant.com"
              />
            </div>

            <div className="qr-field">
              <label htmlFor="staff-password">Password</label>
              <input
                id="staff-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>

            <button type="submit" className="qr-btn qr-btn--primary" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <button
              type="button"
              className="qr-btn qr-btn--primary"
              onClick={() => signInDemo(requiredRole)}
            >
              Continue as Demo {requiredRole === 'admin' ? 'Owner (Admin)' : 'Reception Staff'}
            </button>
          </div>
        )}

        <button
          type="button"
          className="qr-btn qr-btn--ghost"
          onClick={() => onNavigate('home')}
        >
          ← Back to Customer Site
        </button>
      </div>
    </div>
  );
}
