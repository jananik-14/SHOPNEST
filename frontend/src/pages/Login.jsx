import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { extractErrorMessage } from '../services/api';
import Logo from '../components/Logo';

export default function Login() {
  const { login } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email address and password.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await login(email.trim(), password);
      notify('Welcome back to SHOPNEST!', 'success');
      if (data?.user?.is_staff || data?.user?.is_superuser) {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section section-grey" style={{ minHeight: '75vh', display: 'flex', alignItems: 'center' }}>
      <div className="container" style={{ maxWidth: 460 }}>
        <div className="card" style={{ padding: 36, borderTop: '4px solid var(--primary)', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ display: 'inline-block', marginBottom: 12 }}>
              <Logo />
            </div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: 6 }}>Sign In to SHOPNEST</h1>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.94rem' }}>
              Access your cart, wishlist, and order history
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
                fontWeight: 500,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  style={{ paddingRight: 44 }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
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

            <button type="submit" disabled={submitting} className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 6 }}>
              <LogIn size={18} />
              {submitting ? 'Signing In...' : 'Login'}
            </button>
          </form>

          <div style={{ marginTop: 22, textAlign: 'center', fontSize: '0.92rem', color: 'var(--text-muted)' }}>
            New to SHOPNEST?{' '}
            <Link to="/register" style={{ color: 'var(--orange)', fontWeight: 700 }}>
              Create an account
            </Link>
          </div>
          <div style={{ marginTop: 10, textAlign: 'center', fontSize: '0.84rem' }}>
            <Link to="/admin/login" style={{ color: 'var(--navy)', fontWeight: 600 }}>
              Administrator Login →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
