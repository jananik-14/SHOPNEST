import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Pizza,
  ShoppingBag,
  ShoppingCart,
  Store,
  User,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import Logo from './Logo';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, activeMode, switchMode, logout } = useAuth();
  const { cart } = useCart();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    notify('You have been logged out.', 'info');
    setMobileOpen(false);
    navigate(isAdmin ? '/admin/login' : '/');
  };

  const handleModeSwitch = (mode) => {
    switchMode(mode);
    setMobileOpen(false);
    notify(`Switched to ${mode === 'seller' ? 'Seller' : 'Buyer'} Mode`, 'info');
    navigate(mode === 'seller' ? '/seller/products' : '/products');
  };

  const navLinkStyle = ({ isActive }) => ({
    fontWeight: 600,
    fontSize: '0.92rem',
    padding: '7px 11px',
    borderRadius: 8,
    color: isActive ? 'var(--orange)' : 'var(--navy)',
    backgroundColor: isActive ? 'var(--orange-soft)' : 'transparent',
    transition: 'var(--transition)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    whiteSpace: 'nowrap',
  });

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        backgroundColor: 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-color)',
        boxShadow: '0 2px 14px rgba(48, 58, 58, 0.05)',
      }}
    >
      <div
        className="container"
        style={{
          height: 70,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <Link to={isAdmin ? '/admin' : '/'} onClick={() => setMobileOpen(false)}>
          <Logo />
        </Link>

        {/* Desktop Nav */}
        <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {isAuthenticated && isAdmin ? (
            <>
              <NavLink to="/admin" end style={navLinkStyle}>
                <LayoutDashboard size={15} /> Dashboard
              </NavLink>
              <NavLink to="/admin/users" style={navLinkStyle}>
                <Users size={15} /> Users
              </NavLink>
              <NavLink to="/admin/products" style={navLinkStyle}>
                <Package size={15} /> Products
              </NavLink>
              <NavLink to="/admin/restaurants" style={navLinkStyle}>
                <UtensilsCrossed size={15} /> Restaurants
              </NavLink>
              <NavLink to="/admin/food-items" style={navLinkStyle}>
                <Pizza size={15} /> Food Items
              </NavLink>
              <NavLink to="/admin/orders" style={navLinkStyle}>
                <ClipboardList size={15} /> Orders
              </NavLink>
              <NavLink to="/admin/reviews" style={navLinkStyle}>
                <MessageSquare size={15} /> Reviews
              </NavLink>
            </>
          ) : isAuthenticated && activeMode === 'seller' ? (
            <>
              <NavLink to="/dashboard" style={navLinkStyle}>
                <LayoutDashboard size={15} /> Dashboard
              </NavLink>
              <NavLink to="/seller/products" style={navLinkStyle}>
                <Package size={15} /> My Products
              </NavLink>
              <NavLink to="/seller/restaurants" style={navLinkStyle}>
                <UtensilsCrossed size={15} /> My Restaurants
              </NavLink>
              <NavLink to="/seller/orders" style={navLinkStyle}>
                <ClipboardList size={15} /> Seller Orders
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" end style={navLinkStyle}>Home</NavLink>
              <NavLink to="/products" style={navLinkStyle}>Products</NavLink>
              <NavLink to="/restaurants" style={navLinkStyle}>Restaurants</NavLink>
              {isAuthenticated && (
                <>
                  <NavLink to="/wishlist" style={navLinkStyle}>
                    <Heart size={15} /> Wishlist
                  </NavLink>
                  <NavLink to="/orders" style={navLinkStyle}>
                    <Package size={15} /> My Orders
                  </NavLink>
                </>
              )}
              <NavLink to="/cart" style={navLinkStyle}>
                <ShoppingCart size={15} /> My Cart
                {cart.item_count > 0 && (
                  <span
                    style={{
                      backgroundColor: 'var(--orange)',
                      color: '#FFFFFF',
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      borderRadius: 999,
                      padding: '2px 7px',
                      lineHeight: 1.2,
                    }}
                  >
                    {cart.item_count}
                  </span>
                )}
              </NavLink>
            </>
          )}
        </nav>

        {/* Desktop Auth & Mode Switcher */}
        <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {isAuthenticated ? (
            isAdmin ? (
              <button onClick={handleLogout} className="btn btn-outline-orange btn-sm">
                <LogOut size={14} /> Logout
              </button>
            ) : (
              <>
                {/* Mode Switcher Pill for Normal Customers Only */}
                <div
                  style={{
                    display: 'inline-flex',
                    backgroundColor: 'var(--bg-grey)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 999,
                    padding: 3,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('buyer')}
                    style={{
                      border: 'none',
                      borderRadius: 999,
                      padding: '5px 10px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      backgroundColor: activeMode === 'buyer' ? 'var(--navy)' : 'transparent',
                      color: activeMode === 'buyer' ? '#FFFFFF' : 'var(--text-muted)',
                    }}
                  >
                    <ShoppingBag size={12} /> Buyer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('seller')}
                    style={{
                      border: 'none',
                      borderRadius: 999,
                      padding: '5px 10px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      backgroundColor: activeMode === 'seller' ? 'var(--orange)' : 'transparent',
                      color: activeMode === 'seller' ? '#FFFFFF' : 'var(--text-muted)',
                    }}
                  >
                    <Store size={12} /> Seller
                  </button>
                </div>

                <Link to="/profile" className="btn btn-outline btn-sm">
                  <User size={14} />
                  {user?.full_name?.split(' ')[0] || 'Profile'}
                </Link>
                <button onClick={handleLogout} className="btn btn-outline-orange btn-sm" aria-label="Logout">
                  <LogOut size={14} />
                </button>
              </>
            )
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="mobile-controls" style={{ display: 'none', alignItems: 'center', gap: 10 }}>
          {!isAdmin && (
            <Link to="/cart" style={{ position: 'relative', color: 'var(--navy)', padding: 6, display: 'inline-flex' }} aria-label="Cart">
              <ShoppingCart size={22} />
              {cart.item_count > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    backgroundColor: 'var(--orange)',
                    color: '#FFFFFF',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    borderRadius: 999,
                    padding: '1px 5px',
                  }}
                >
                  {cart.item_count}
                </span>
              )}
            </Link>
          )}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            style={{
              border: '1px solid var(--border-color)',
              background: '#FFFFFF',
              borderRadius: 8,
              padding: 7,
              cursor: 'pointer',
              color: 'var(--navy)',
              display: 'inline-flex',
            }}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="mobile-drawer"
          style={{
            borderTop: '1px solid var(--border-color)',
            backgroundColor: '#FFFFFF',
            padding: '14px 20px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {isAuthenticated && isAdmin ? (
            <>
              <NavLink to="/admin" end style={navLinkStyle} onClick={() => setMobileOpen(false)}>Dashboard</NavLink>
              <NavLink to="/admin/users" style={navLinkStyle} onClick={() => setMobileOpen(false)}>Users</NavLink>
              <NavLink to="/admin/products" style={navLinkStyle} onClick={() => setMobileOpen(false)}>Products</NavLink>
              <NavLink to="/admin/restaurants" style={navLinkStyle} onClick={() => setMobileOpen(false)}>Restaurants</NavLink>
              <NavLink to="/admin/food-items" style={navLinkStyle} onClick={() => setMobileOpen(false)}>Food Items</NavLink>
              <NavLink to="/admin/orders" style={navLinkStyle} onClick={() => setMobileOpen(false)}>Orders</NavLink>
              <button onClick={handleLogout} className="btn btn-outline-orange" style={{ marginTop: 6 }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              {isAuthenticated && (
                <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('buyer')}
                    className={`btn btn-sm ${activeMode === 'buyer' ? 'btn-navy' : 'btn-outline'}`}
                    style={{ flex: 1 }}
                  >
                    <ShoppingBag size={14} /> Buyer Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('seller')}
                    className={`btn btn-sm ${activeMode === 'seller' ? 'btn-primary' : 'btn-outline'}`}
                    style={{ flex: 1 }}
                  >
                    <Store size={14} /> Seller Mode
                  </button>
                </div>
              )}

              {isAuthenticated && activeMode === 'seller' ? (
                <>
                  <NavLink to="/dashboard" style={navLinkStyle} onClick={() => setMobileOpen(false)}>Dashboard</NavLink>
                  <NavLink to="/seller/products" style={navLinkStyle} onClick={() => setMobileOpen(false)}>My Products</NavLink>
                  <NavLink to="/seller/restaurants" style={navLinkStyle} onClick={() => setMobileOpen(false)}>My Restaurants</NavLink>
                  <NavLink to="/seller/orders" style={navLinkStyle} onClick={() => setMobileOpen(false)}>Seller Orders</NavLink>
                </>
              ) : (
                <>
                  <NavLink to="/" end style={navLinkStyle} onClick={() => setMobileOpen(false)}>Home</NavLink>
                  <NavLink to="/products" style={navLinkStyle} onClick={() => setMobileOpen(false)}>Products</NavLink>
                  <NavLink to="/restaurants" style={navLinkStyle} onClick={() => setMobileOpen(false)}>Restaurants</NavLink>
                  <NavLink to="/cart" style={navLinkStyle} onClick={() => setMobileOpen(false)}>My Cart ({cart.item_count})</NavLink>
                  {isAuthenticated && (
                    <>
                      <NavLink to="/dashboard" style={navLinkStyle} onClick={() => setMobileOpen(false)}>Dashboard</NavLink>
                      <NavLink to="/wishlist" style={navLinkStyle} onClick={() => setMobileOpen(false)}>Wishlist</NavLink>
                      <NavLink to="/orders" style={navLinkStyle} onClick={() => setMobileOpen(false)}>My Orders</NavLink>
                    </>
                  )}
                </>
              )}

              {isAuthenticated ? (
                <>
                  <NavLink to="/profile" style={navLinkStyle} onClick={() => setMobileOpen(false)}>User Profile</NavLink>
                  <button onClick={handleLogout} className="btn btn-outline-orange" style={{ marginTop: 6 }}>
                    <LogOut size={16} /> Logout
                  </button>
                </>
              ) : (
                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <Link to="/login" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setMobileOpen(false)}>Login</Link>
                  <Link to="/register" className="btn btn-primary" style={{ flex: 1 }} onClick={() => setMobileOpen(false)}>Register</Link>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 1060px) {
          .desktop-nav { display: none !important; }
          .mobile-controls { display: flex !important; }
        }
      `}</style>
    </header>
  );
}
