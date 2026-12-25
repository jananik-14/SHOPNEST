import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Package, RefreshCw } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import OrderCard from '../components/OrderCard';
import ReviewModal from '../components/ReviewModal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function MyOrders() {
  const { user, authReady, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);
  const [error, setError] = useState('');
  const [reviewingItem, setReviewingItem] = useState(null);

  const fetchOrders = useCallback(async () => {
    if (!authReady || !isAuthenticated) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/orders/my-orders/');
      setOrders(Array.isArray(res.data) ? res.data : []);
      setHasFetched(true);
    } catch (err) {
      // Do not clear existing order data on temporary API failures
      setError(extractErrorMessage(err, 'Could not load your orders. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [authReady, isAuthenticated]);

  useEffect(() => {
    setOrders([]);
    setHasFetched(false);
    if (authReady && isAuthenticated) {
      fetchOrders();
    }
  }, [authReady, isAuthenticated, user?.id, fetchOrders]);

  const handleReviewSaved = (orderItemId, savedReview) => {
    setOrders((prev) =>
      prev.map((order) => ({
        ...order,
        items: order.items.map((it) =>
          it.id === orderItemId ? { ...it, review: savedReview } : it
        ),
      }))
    );
  };

  return (
    <section className="section section-grey" style={{ minHeight: '75vh' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">My Orders</h1>
            <p className="section-subtitle">Track all your placed orders and rate delivered items</p>
          </div>
          {!loading && (
            <button type="button" onClick={fetchOrders} className="btn btn-outline btn-sm">
              <RefreshCw size={15} /> Refresh
            </button>
          )}
        </div>

        {!authReady || loading ? (
          <LoadingSpinner text="Loading your orders..." />
        ) : error && orders.length === 0 ? (
          <div className="card" style={{ padding: 44, textAlign: 'center' }}>
            <AlertCircle size={44} color="var(--danger)" style={{ margin: '0 auto 14px' }} />
            <h3 style={{ marginBottom: 8 }}>Unable to load orders</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>{error}</p>
            <button type="button" onClick={fetchOrders} className="btn btn-primary">
              <RefreshCw size={16} /> Retry
            </button>
          </div>
        ) : hasFetched && orders.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <Package size={48} color="var(--primary)" style={{ margin: '0 auto 14px' }} />
            <h3 style={{ marginBottom: 8 }}>No Orders Yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              Once you place an order, you can track its status here.
            </p>
            <Link to="/products" className="btn btn-primary">Explore Products</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {error && (
              <div
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  color: 'var(--danger)',
                  padding: '10px 14px',
                  borderRadius: 8,
                  fontSize: '0.9rem',
                  fontWeight: 500,
                }}
              >
                {error}
              </div>
            )}
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} onReviewItem={setReviewingItem} />
            ))}
          </div>
        )}
      </div>

      {reviewingItem && (
        <ReviewModal
          item={reviewingItem}
          onClose={() => setReviewingItem(null)}
          onSaved={handleReviewSaved}
        />
      )}
    </section>
  );
}
