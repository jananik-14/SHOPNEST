import { useEffect, useState } from 'react';
import { Check, ClipboardList, MapPin, Phone, User, XCircle } from 'lucide-react';
import api, { extractErrorMessage, formatCurrency } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import LoadingSpinner from '../components/LoadingSpinner';

const SELLER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export default function SellerOrders() {
  const { notify } = useNotification();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (typeFilter) params.append('type', typeFilter);
      if (statusFilter) params.append('status', statusFilter);
      const res = await api.get(`/seller/orders/?${params.toString()}`);
      setOrders(res.data);
    } catch {
      notify('Failed to load seller orders.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [typeFilter, statusFilter]);

  const handleStatusUpdate = async (orderPk, newStatus) => {
    try {
      await api.patch(`/seller/orders/${orderPk}/status/`, {
        status: newStatus,
        item_type: typeFilter || undefined,
      });
      notify(`Order items updated to ${newStatus}.`, 'success');
      loadOrders();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not update order status.'), 'error');
    }
  };

  return (
    <section className="section section-grey" style={{ minHeight: '78vh' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge badge-orange" style={{ marginBottom: 6 }}>Seller Mode</span>
            <h1 className="section-title">Seller &amp; Restaurant Orders</h1>
            <p className="section-subtitle">
              View incoming orders for your products and restaurants, accept/reject orders, and update fulfillment status
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              onClick={() => setTypeFilter('')}
              className={`btn btn-sm ${typeFilter === '' ? 'btn-navy' : 'btn-outline'}`}
            >
              All Sales
            </button>
            <button
              onClick={() => setTypeFilter('product')}
              className={`btn btn-sm ${typeFilter === 'product' ? 'btn-navy' : 'btn-outline'}`}
            >
              Product Orders
            </button>
            <button
              onClick={() => setTypeFilter('food')}
              className={`btn btn-sm ${typeFilter === 'food' ? 'btn-navy' : 'btn-outline'}`}
            >
              Restaurant Food Orders
            </button>
          </div>

          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: 190 }}
          >
            <option value="">All Statuses</option>
            {SELLER_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading incoming orders..." />
        ) : orders.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <ClipboardList size={48} color="var(--orange)" style={{ margin: '0 auto 14px' }} />
            <h3 style={{ marginBottom: 8 }}>No incoming orders yet</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              Orders containing your products or restaurant dishes will appear here automatically.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {orders.map((order) => (
              <div key={order.id} className="card" style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, borderBottom: '1px solid var(--border-color)', paddingBottom: 14, marginBottom: 14 }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.08rem', color: 'var(--navy)' }}>{order.order_id}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {new Date(order.created_at).toLocaleString()} • {order.payment_method}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    {order.seller_status === 'Pending' && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(order.id, 'Confirmed')}
                          className="btn btn-sm"
                          style={{ backgroundColor: 'var(--success)', color: '#FFFFFF' }}
                        >
                          <Check size={14} /> Accept
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(order.id, 'Cancelled')}
                          className="btn btn-danger btn-sm"
                        >
                          <XCircle size={14} /> Reject
                        </button>
                      </>
                    )}
                    <select
                      className="form-control"
                      value={order.seller_status}
                      onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                      style={{ width: 170, padding: '6px 10px', fontSize: '0.86rem' }}
                    >
                      {SELLER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Customer Delivery Info */}
                <div style={{ backgroundColor: 'var(--bg-grey)', borderRadius: 10, padding: 14, marginBottom: 14, display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: '0.88rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <User size={15} color="var(--orange)" /> <strong>{order.customer_name}</strong>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Phone size={15} color="var(--orange)" /> {order.phone}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={15} color="var(--orange)" /> {order.delivery_address}, {order.city} - {order.postal_code}
                  </span>
                </div>

                {/* Seller's Items Only */}
                <div style={{ display: 'grid', gap: 8, marginBottom: 14 }}>
                  {order.items.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.92rem' }}>
                      <div>
                        <span className={`badge ${item.item_type === 'food' ? 'badge-orange' : 'badge-navy'}`} style={{ marginRight: 8 }}>
                          {item.item_type === 'food' ? item.restaurant_name : 'Product'}
                        </span>
                        <strong>{item.item_name}</strong> × {item.quantity}
                      </div>
                      <span style={{ fontWeight: 700 }}>{formatCurrency(item.total_price)}</span>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    Your Earnings for this Order
                  </span>
                  <span style={{ fontWeight: 800, fontSize: '1.12rem', color: 'var(--orange)' }}>
                    {formatCurrency(order.seller_subtotal)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
