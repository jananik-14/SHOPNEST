import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { extractErrorMessage } from '../services/api';
import Logo from '../components/Logo';

export default function AdminLogin() {
  const { adminLogin } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await adminLogin(email.trim(), password);
      notify('Signed in to Admin Dashboard.', 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid administrator credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-grey)', display: 'flex', alignItems: 'center', padding: 20 }}>
      <div className="container" style={{ maxWidth: 440 }}>
        <div className="card" style={{ padding: 36, borderTop: '4px solid var(--primary)', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ display: 'inline-block', marginBottom: 14 }}>
              <Logo />
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 6 }}>Administrator Portal</h1>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.9rem' }}>
              Restricted to authorized staff &amp; superusers
            </p>
          </div>

          {error && (
            <div
              style={{
                backgroundColor: 'var(--danger-soft)',
                color: 'var(--danger)',
                padding: '10px 14px',
                borderRadius: 8,
                fontSize: '0.9rem',
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Admin Email</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shopnest.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  style={{ paddingRight: 42 }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                    display: 'flex',
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn btn-navy btn-lg" style={{ width: '100%', marginTop: 6 }}>
              <ShieldCheck size={18} />
              {submitting ? 'Verifying...' : 'Admin Login'}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center', fontSize: '0.88rem' }}>
            <Link to="/" style={{ color: 'var(--orange)', fontWeight: 600 }}>
              ← Return to SHOPNEST Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
