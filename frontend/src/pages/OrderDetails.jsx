import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Edit2, MapPin, Phone, RefreshCw, Star, Truck, User } from 'lucide-react';
import api, { extractErrorMessage, formatCurrency } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ReviewModal from '../components/ReviewModal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function OrderDetails() {
  const { orderId } = useParams();
  const { authReady, isAuthenticated } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewingItem, setReviewingItem] = useState(null);

  const fetchOrder = useCallback(async () => {
    if (!authReady || !isAuthenticated || !orderId) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/orders/${orderId}/`);
      setOrder(res.data);
    } catch (err) {
      if (err?.response?.status === 404 || err?.response?.status === 403) {
        setOrder(null);
      } else {
        setError(extractErrorMessage(err, 'Could not load order details.'));
      }
    } finally {
      setLoading(false);
    }
  }, [authReady, isAuthenticated, orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleReviewSaved = (orderItemId, savedReview) => {
    setOrder((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.map((it) =>
              it.id === orderItemId ? { ...it, review: savedReview } : it
            ),
          }
        : prev
    );
  };

  if (!authReady || loading) return <LoadingSpinner text="Loading order details..." />;

  if (error && !order) {
    return (
      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>Unable to load order</h2>
          <p style={{ color: 'var(--text-muted)' }}>{error}</p>
          <button type="button" onClick={fetchOrder} className="btn btn-primary">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>Order not found</h2>
          <Link to="/orders" className="btn btn-primary">Back to My Orders</Link>
        </div>
      </section>
    );
  }

  const statusClass = `status-${order.status.split(' ')[0]}`;

  return (
    <section className="section section-grey" style={{ minHeight: '75vh' }}>
      <div className="container" style={{ maxWidth: 920 }}>
        <Link to="/orders" className="btn btn-outline btn-sm" style={{ marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back to My Orders
        </Link>

        <div className="card" style={{ padding: 28, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 4 }}>{order.order_id}</h1>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Placed on {new Date(order.created_at).toLocaleString()}
              </div>
            </div>
            <span className={`badge ${statusClass}`} style={{ fontSize: '0.9rem', padding: '7px 14px' }}>
              {order.status}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
              backgroundColor: 'var(--bg-champagne)',
              padding: 18,
              borderRadius: 10,
              marginBottom: 24,
            }}
          >
            <div>
              <div style={{ fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <User size={15} color="var(--primary)" /> Customer
              </div>
              <div style={{ fontSize: '0.92rem' }}>{order.customer_name}</div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
                <Phone size={13} /> {order.phone}
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={15} color="var(--primary)" /> Delivery Address
              </div>
              <div style={{ fontSize: '0.92rem' }}>{order.delivery_address}</div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                {order.city}, {order.postal_code}
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Truck size={15} color="var(--primary)" /> Payment
              </div>
              <div style={{ fontSize: '0.92rem' }}>{order.payment_method}</div>
              {order.order_notes && (
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Note: {order.order_notes}
                </div>
              )}
            </div>
          </div>

          <h3 style={{ fontSize: '1.12rem', marginBottom: 14 }}>Ordered Items</h3>
          <div style={{ display: 'grid', gap: 14, marginBottom: 20 }}>
            {order.items.map((item) => {
              const itemDelivered = (item.item_status || order.status) === 'Delivered';
              return (
                <div
                  key={item.id}
                  style={{
                    paddingBottom: 14,
                    borderBottom: '1px solid var(--border-color)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 14,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {item.item_image && (
                        <img
                          src={item.item_image}
                          alt={item.item_name}
                          style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover' }}
                        />
                      )}
                      <div>
                        <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span>{item.item_name}</span>
                          <span className={`badge status-${(item.item_status || order.status).split(' ')[0]}`}>
                            {item.item_status || order.status}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          {item.item_type === 'food'
                            ? `Restaurant Food (${item.restaurant_name})`
                            : `Product • Seller: ${item.seller_name || 'SHOPNEST Official'}`}{' '}
                          • Qty: {item.quantity} × {formatCurrency(item.unit_price)}
                        </div>
                      </div>
                    </div>

                    <div style={{ fontWeight: 800, color: 'var(--primary)' }}>{formatCurrency(item.total_price)}</div>
                  </div>

                  {itemDelivered && (
                    <div style={{ marginTop: 10, paddingLeft: item.item_image ? 68 : 0, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      {item.review ? (
                        <>
                          <span className="badge badge-success">
                            <CheckCircle2 size={12} /> Already Reviewed ({item.review.rating}★)
                          </span>
                          <button
                            type="button"
                            onClick={() => setReviewingItem(item)}
                            className="btn btn-outline btn-sm"
                          >
                            <Edit2 size={13} /> Edit Review
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setReviewingItem(item)}
                          className="btn btn-primary btn-sm"
                        >
                          <Star size={14} /> Rate &amp; Review
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ maxWidth: 320, marginLeft: 'auto', display: 'grid', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.94rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <strong>{formatCurrency(order.subtotal)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.94rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Delivery Charge</span>
              <strong>{formatCurrency(order.delivery_charge)}</strong>
            </div>
            <div
              style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: 10,
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.15rem',
                fontWeight: 800,
                color: 'var(--primary)',
              }}
            >
              <span>Total Paid on Delivery</span>
              <span>{formatCurrency(order.total_amount)}</span>
            </div>
          </div>
        </div>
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
