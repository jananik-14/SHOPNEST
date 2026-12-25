import { useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

export default function AdminNavbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    notify('Logged out of Admin Dashboard.', 'info');
    navigate('/admin/login');
  };

  return (
    <header
      style={{
        height: 64,
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid var(--border-color)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        position: 'sticky',
        top: 0,
        zIndex: 900,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={onToggleSidebar}
          className="admin-menu-btn"
          aria-label="Open menu"
          style={{
            display: 'none',
            border: '1px solid var(--border-color)',
            background: '#FFFFFF',
            borderRadius: 8,
            padding: 7,
            cursor: 'pointer',
            color: 'var(--navy)',
          }}
        >
          <Menu size={20} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--navy)' }}>
          <ShieldCheck size={19} color="var(--orange)" />
          <span>SHOPNEST Admin Portal</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              backgroundColor: 'var(--teal-tint)',
              color: 'var(--primary)',
              fontWeight: 800,
              fontSize: '0.82rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {(user?.full_name || 'A')[0].toUpperCase()}
          </span>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-dark)', fontWeight: 600 }}>
            {user?.full_name || user?.email}
          </span>
        </div>
        <button onClick={handleLogout} className="btn btn-outline-orange btn-sm">
          <LogOut size={15} />
          Logout
        </button>
      </div>
    </header>
  );
}
