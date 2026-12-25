import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, ShoppingCart, Trash2, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../services/api';
import CartItem from '../components/CartItem';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Cart() {
  const { isAuthenticated } = useAuth();
  const { cart, loadingCart, updateQuantity, removeItem, clearCart } = useCart();

  if (!isAuthenticated) {
    return (
      <section className="section section-grey" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center' }}>
        <div className="container" style={{ maxWidth: 540 }}>
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <ShoppingCart size={48} color="var(--orange)" style={{ margin: '0 auto 14px' }} />
            <h2 style={{ marginBottom: 8 }}>Sign in to view your cart</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
              Your cart is synced securely with your SHOPNEST account.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <Link to="/login" className="btn btn-primary">Login</Link>
              <Link to="/register" className="btn btn-outline">Register</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (loadingCart) return <LoadingSpinner text="Loading your cart..." />;

  if (!cart.items || cart.items.length === 0) {
    return (
      <section className="section section-grey" style={{ minHeight: '72vh', display: 'flex', alignItems: 'center' }}>
        <div className="container" style={{ maxWidth: 580 }}>
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                backgroundColor: 'var(--orange-soft)',
                color: 'var(--orange)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 18px',
              }}
            >
              <ShoppingCart size={34} />
            </div>
            <h2 style={{ marginBottom: 8 }}>Your SHOPNEST Cart is Empty</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
              Add retail products or delicious restaurant meals to get started.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/products" className="btn btn-primary">
                <ShoppingBag size={17} /> Explore Products
              </Link>
              <Link to="/restaurants" className="btn btn-navy">
                <UtensilsCrossed size={17} /> Explore Restaurants
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section section-grey" style={{ minHeight: '75vh' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">My Shopping Cart</h1>
            <p className="section-subtitle">{cart.item_count} item(s) ready for checkout</p>
          </div>
          <button onClick={clearCart} className="btn btn-outline btn-sm" style={{ color: 'var(--danger)', borderColor: '#FCA5A5' }}>
            <Trash2 size={15} /> Clear Cart
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 360px',
            gap: 24,
            alignItems: 'start',
          }}
          className="cart-layout"
        >
          <div style={{ display: 'grid', gap: 14 }}>
            {cart.items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </div>

          <div className="card" style={{ padding: 24, position: 'sticky', top: 90 }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Order Summary</h3>
            <div style={{ display: 'grid', gap: 12, fontSize: '0.95rem', marginBottom: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
                <strong>{formatCurrency(cart.subtotal)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Delivery Charges</span>
                <strong style={{ color: Number(cart.delivery_charge) === 0 ? 'var(--success)' : 'var(--navy)' }}>
                  {Number(cart.delivery_charge) === 0 ? 'FREE' : formatCurrency(cart.delivery_charge)}
                </strong>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Free delivery on orders ₹499 and above.
              </div>
              <div
                style={{
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  color: 'var(--navy)',
                }}
              >
                <span>Total Amount</span>
                <span>{formatCurrency(cart.total_amount)}</span>
              </div>
            </div>

            <Link to="/checkout" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              Proceed to Checkout <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .cart-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
