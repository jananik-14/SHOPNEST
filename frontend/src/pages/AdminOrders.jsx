import { useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import api, { extractErrorMessage, formatCurrency } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export default function AdminOrders() {
  const { notify } = useNotification();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [activeOrder, setActiveOrder] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (statusFilter) params.append('status', statusFilter);
      const res = await api.get(`/admin/orders/?${params.toString()}`);
      setOrders(res.data);
    } catch {
      notify('Failed to load orders.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [search, statusFilter]);

  const handleStatusChange = async (orderPk, newStatus) => {
    try {
      const res = await api.patch(`/admin/orders/${orderPk}/status/`, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o.id === orderPk ? res.data : o)));
      if (activeOrder?.id === orderPk) setActiveOrder(res.data);
      notify(`Order status updated to ${newStatus}`, 'success');
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not update order status.'), 'error');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 4 }}>Order Management</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Track customer orders and update fulfillment status</p>
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search by Order ID, customer name, or email..." />
        <select
          className="form-control"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ width: 190 }}
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading orders..." />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-grey)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: 12 }}>Order ID</th>
                <th style={{ padding: 12 }}>Customer</th>
                <th style={{ padding: 12 }}>Date</th>
                <th style={{ padding: 12 }}>Total</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12, textAlign: 'right' }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: 12, fontWeight: 700, color: 'var(--navy)' }}>{order.order_id}</td>
                  <td style={{ padding: 12 }}>
                    <div style={{ fontWeight: 600 }}>{order.customer_name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{order.user_email}</div>
                  </td>
                  <td style={{ padding: 12 }}>{new Date(order.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: 12, fontWeight: 700 }}>{formatCurrency(order.total_amount)}</td>
                  <td style={{ padding: 12 }}>
                    <select
                      className="form-control"
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      style={{ padding: '6px 10px', fontSize: '0.85rem', width: 165 }}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td style={{ padding: 12, textAlign: 'right' }}>
                    <button onClick={() => setActiveOrder(order)} className="btn btn-outline btn-sm">
                      <Eye size={14} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeOrder && (
        <div
          onClick={() => setActiveOrder(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(36, 40, 32, 0.55)',
            zIndex: 1500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 620, width: '100%', padding: 24, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>{activeOrder.order_id}</h3>
              <button onClick={() => setActiveOrder(null)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ backgroundColor: 'var(--bg-grey)', padding: 14, borderRadius: 10, marginBottom: 16, fontSize: '0.9rem' }}>
              <div><strong>Customer:</strong> {activeOrder.customer_name} ({activeOrder.phone})</div>
              <div><strong>Email:</strong> {activeOrder.user_email}</div>
              <div><strong>Address:</strong> {activeOrder.delivery_address}, {activeOrder.city} - {activeOrder.postal_code}</div>
              <div><strong>Payment:</strong> {activeOrder.payment_method}</div>
              {activeOrder.order_notes && <div><strong>Notes:</strong> {activeOrder.order_notes}</div>}
            </div>

            <h4 style={{ marginBottom: 10 }}>Items</h4>
            <div style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
              {activeOrder.items.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.item_name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {item.item_type === 'food' ? `Food (${item.restaurant_name})` : 'Product'} • {item.quantity} × {formatCurrency(item.unit_price)}
                    </div>
                  </div>
                  <div style={{ fontWeight: 700 }}>{formatCurrency(item.total_price)}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.1rem', color: 'var(--navy)' }}>
              <span>Total Amount</span>
              <span>{formatCurrency(activeOrder.total_amount)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
