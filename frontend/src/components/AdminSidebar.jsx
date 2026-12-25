import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Package,
  UtensilsCrossed,
  Pizza,
  ClipboardList,
  Users,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Logo from './Logo';

export default function AdminSidebar({ mobileOpen, onClose }) {
  const { logout } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/restaurants', label: 'Restaurants', icon: UtensilsCrossed },
    { to: '/admin/food-items', label: 'Food Items', icon: Pizza },
    { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
    { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  ];

  const handleLogout = async () => {
    await logout();
    if (onClose) onClose();
    notify('Logged out of Admin Dashboard.', 'info');
    navigate('/admin/login', { replace: true });
  };

  const linkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '11px 14px',
    borderRadius: 10,
    fontWeight: 600,
    fontSize: '0.93rem',
    color: isActive ? '#397C78' : '#F5F0E6',
    backgroundColor: isActive ? '#FFFFFF' : 'transparent',
    transition: 'var(--transition)',
  });

  return (
    <aside
      className={`admin-sidebar ${mobileOpen ? 'open' : ''}`}
      style={{
        width: 250,
        backgroundColor: 'var(--navy)',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 16px',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, padding: '0 4px' }}>
        <Logo light size="sm" />
        <button
          onClick={onClose}
          className="admin-sidebar-close"
          aria-label="Close sidebar"
          style={{
            display: 'none',
            border: 'none',
            background: 'transparent',
            color: '#FFFFFF',
            cursor: 'pointer',
          }}
        >
          <X size={20} />
        </button>
      </div>

      <div style={{ fontSize: '0.73rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#A9C9BE', padding: '0 10px 10px' }}>
        Admin Navigation
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} style={linkStyle} onClick={onClose}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 16 }}>
        <button
          type="button"
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 14px',
            borderRadius: 8,
            border: 'none',
            cursor: 'pointer',
            color: '#FFFFFF',
            backgroundColor: 'rgba(255, 255, 255, 0.16)',
            fontSize: '0.9rem',
            fontWeight: 600,
          }}
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  );
}
