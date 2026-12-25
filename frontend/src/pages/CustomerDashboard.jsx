import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ClipboardList,
  Heart,
  Package,
  ShoppingBag,
  ShoppingCart,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function CustomerDashboard() {
  const { user, activeMode, switchMode } = useAuth();
  const { cart, wishlist } = useCart();
  const navigate = useNavigate();

  const [buyerOrderCount, setBuyerOrderCount] = useState(0);
  const [sellerStats, setSellerStats] = useState(null);

  useEffect(() => {
    api.get('/orders/my-orders/').then((res) => setBuyerOrderCount(res.data.length)).catch(() => {});
    api.get('/seller/dashboard/').then((res) => setSellerStats(res.data)).catch(() => {});
  }, []);

  const chooseBuyer = () => {
    switchMode('buyer');
    navigate('/products');
  };

  const chooseSeller = () => {
    switchMode('seller');
    navigate('/seller/products');
  };

  return (
    <section className="section section-grey" style={{ minHeight: '78vh' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge badge-orange" style={{ marginBottom: 8 }}>
              Active Mode: {activeMode === 'seller' ? 'Seller Mode' : 'Buyer Mode'}
            </span>
            <h1 className="section-title">Welcome, {user?.full_name}</h1>
            <p className="section-subtitle">
              Choose how you want to use SHOPNEST today — switch between Buyer and Seller modes anytime.
            </p>
          </div>
        </div>

        {/* Two Primary Role Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 24,
            marginBottom: 32,
          }}
        >
          {/* Continue as Buyer */}
          <div
            className="card card-hover"
            style={{
              padding: 32,
              borderTop: '4px solid var(--navy)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            <div>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 12,
                  backgroundColor: 'var(--olive-tint)',
                  color: 'var(--navy)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}
              >
                <ShoppingBag size={28} />
              </div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: 8 }}>Continue as Buyer</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
                Browse retail products, explore restaurants and food menus, manage your cart &amp; wishlist, and track orders.
              </p>

              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.88rem' }}>
                <span className="badge badge-navy"><ShoppingCart size={13} /> {cart.item_count} in Cart</span>
                <span className="badge badge-navy"><Heart size={13} /> {wishlist.length} Wishlist</span>
                <span className="badge badge-navy"><Package size={13} /> {buyerOrderCount} Orders</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button onClick={chooseBuyer} className="btn btn-navy btn-lg" style={{ flex: 1 }}>
                Continue as Buyer <ArrowRight size={17} />
              </button>
              <Link to="/restaurants" onClick={() => switchMode('buyer')} className="btn btn-outline btn-lg">
                Restaurants
              </Link>
            </div>
          </div>

          {/* Continue as Seller */}
          <div
            className="card card-hover"
            style={{
              padding: 32,
              borderTop: '4px solid var(--coral)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            <div>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 12,
                  backgroundColor: 'var(--coral-soft)',
                  color: '#9A4834',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}
              >
                <Store size={28} />
              </div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: 8 }}>Continue as Seller</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
                List and sell products, register your restaurants, manage food menus, and fulfill incoming customer orders.
              </p>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.88rem' }}>
                <span className="badge badge-orange"><Package size={13} /> {sellerStats?.my_products_count ?? 0} Products</span>
                <span className="badge badge-orange"><UtensilsCrossed size={13} /> {sellerStats?.my_restaurants_count ?? 0} Restaurants</span>
                <span className="badge badge-orange"><ClipboardList size={13} /> {sellerStats?.my_orders_count ?? 0} Sales Orders</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button onClick={chooseSeller} className="btn btn-primary btn-lg" style={{ flex: 1 }}>
                Continue as Seller <ArrowRight size={17} />
              </button>
              <Link to="/seller/orders" onClick={() => switchMode('seller')} className="btn btn-outline-orange btn-lg">
                Seller Orders
              </Link>
            </div>
          </div>
        </div>

        {/* Seller Quick Summary */}
        {sellerStats && (
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: 16 }}>Your Seller Activity Snapshot</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
              <Link to="/seller/products" style={{ padding: 14, borderRadius: 10, backgroundColor: 'var(--bg-grey)' }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>My Listed Products</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy)' }}>{sellerStats.my_products_count}</div>
              </Link>
              <Link to="/seller/restaurants" style={{ padding: 14, borderRadius: 10, backgroundColor: 'var(--bg-grey)' }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>My Restaurants</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy)' }}>{sellerStats.my_restaurants_count}</div>
              </Link>
              <Link to="/seller/restaurants" style={{ padding: 14, borderRadius: 10, backgroundColor: 'var(--bg-grey)' }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>My Menu Dishes</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy)' }}>{sellerStats.my_food_items_count}</div>
              </Link>
              <Link to="/seller/orders" style={{ padding: 14, borderRadius: 10, backgroundColor: 'var(--bg-grey)' }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Seller Revenue</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--orange)' }}>{formatCurrency(sellerStats.my_revenue)}</div>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
