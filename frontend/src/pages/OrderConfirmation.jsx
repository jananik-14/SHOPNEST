import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Package, ShoppingBag } from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function OrderConfirmation() {
  const { orderId } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (!order && orderId) {
      api
        .get(`/orders/${orderId}/`)
        .then((res) => setOrder(res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [order, orderId]);

  if (loading) return <LoadingSpinner text="Loading order confirmation..." />;

  if (!order) {
    return (
      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>Order not found</h2>
          <Link to="/orders" className="btn btn-primary">Go to My Orders</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section section-grey">
      <div className="container" style={{ maxWidth: 740 }}>
        <div className="card" style={{ padding: 36 }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                backgroundColor: 'var(--success-soft)',
                color: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 14px',
              }}
            >
              <CheckCircle2 size={38} />
            </div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, marginBottom: 6 }}>Order Placed Successfully!</h1>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
              Thank you for shopping with SHOPNEST. Your order has been confirmed for {order.payment_method}.
            </p>
          </div>

          <div
            style={{
              backgroundColor: 'var(--bg-grey)',
              borderRadius: 10,
              padding: 16,
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 24,
            }}
          >
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Order ID</div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--navy)' }}>{order.order_id}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Status</div>
              <span className="badge badge-warning">{order.status}</span>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Amount</div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--orange)' }}>{formatCurrency(order.total_amount)}</div>
            </div>
          </div>

          <h3 style={{ fontSize: '1.1rem', marginBottom: 12 }}>Order Items</h3>
          <div style={{ display: 'grid', gap: 10, marginBottom: 24 }}>
            {order.items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: 10,
                  borderBottom: '1px solid var(--border-color)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{item.item_name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Qty: {item.quantity} × {formatCurrency(item.unit_price)}
                  </div>
                </div>
                <div style={{ fontWeight: 700 }}>{formatCurrency(item.total_price)}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/orders" className="btn btn-navy">
              <Package size={17} /> View My Orders
            </Link>
            <Link to="/products" className="btn btn-primary">
              <ShoppingBag size={17} /> Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
