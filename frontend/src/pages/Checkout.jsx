import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Truck } from 'lucide-react';
import api, { extractErrorMessage, formatCurrency } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';

export default function Checkout() {
  const { user } = useAuth();
  const { cart, fetchCart } = useCart();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customer_name: user?.full_name || '',
    phone: user?.phone || '',
    delivery_address: user?.saved_address || '',
    city: user?.city || '',
    postal_code: user?.postal_code || '',
    order_notes: '',
    payment_method: 'Cash on Delivery',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customer_name: prev.customer_name || user.full_name || '',
        phone: prev.phone || user.phone || '',
        delivery_address: prev.delivery_address || user.saved_address || '',
        city: prev.city || user.city || '',
        postal_code: prev.postal_code || user.postal_code || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.customer_name.trim() || !form.phone.trim() || !form.delivery_address.trim() || !form.city.trim() || !form.postal_code.trim()) {
      setError('Please complete all required delivery fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/orders/place/', form);
      await fetchCart();
      notify('Order placed successfully!', 'success');
      navigate(`/order-confirmation/${res.data.order.order_id}`, {
        state: { order: res.data.order },
        replace: true,
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not place order. Please review your cart.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (!cart.items || cart.items.length === 0) {
    return (
      <section className="section section-grey" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center' }}>
        <div className="container" style={{ maxWidth: 520 }}>
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <h2 style={{ marginBottom: 10 }}>No items to checkout</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Add products or food items to your cart first.</p>
            <Link to="/products" className="btn btn-primary">Explore Products</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section section-grey">
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">Checkout</h1>
            <p className="section-subtitle">Complete your delivery details and place your order</p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 400px',
            gap: 24,
            alignItems: 'start',
          }}
          className="checkout-layout"
        >
          <form onSubmit={handleSubmit} className="card" style={{ padding: 28 }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: 18 }}>Delivery Information</h3>

            {error && (
              <div
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  color: 'var(--danger)',
                  padding: '10px 14px',
                  borderRadius: 8,
                  marginBottom: 16,
                  fontSize: '0.9rem',
                  fontWeight: 500,
                }}
              >
                {error}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="chk-name">Customer Name *</label>
                <input
                  id="chk-name"
                  name="customer_name"
                  type="text"
                  className="form-control"
                  value={form.customer_name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="chk-phone">Phone Number *</label>
                <input
                  id="chk-phone"
                  name="phone"
                  type="tel"
                  className="form-control"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="chk-address">Delivery Address *</label>
              <textarea
                id="chk-address"
                name="delivery_address"
                rows={3}
                className="form-control"
                value={form.delivery_address}
                onChange={handleChange}
                placeholder="House/Flat No., Street, Landmark"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="chk-city">City *</label>
                <input
                  id="chk-city"
                  name="city"
                  type="text"
                  className="form-control"
                  value={form.city}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="chk-postal">Postal Code *</label>
                <input
                  id="chk-postal"
                  name="postal_code"
                  type="text"
                  className="form-control"
                  value={form.postal_code}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="chk-notes">Order Notes (Optional)</label>
              <textarea
                id="chk-notes"
                name="order_notes"
                rows={2}
                className="form-control"
                value={form.order_notes}
                onChange={handleChange}
                placeholder="Any delivery instructions or food preferences..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <div
                style={{
                  border: '1.5px solid var(--navy)',
                  borderRadius: 10,
                  padding: 14,
                  backgroundColor: 'var(--bg-grey)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Truck size={20} color="var(--orange)" />
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--navy)' }}>Cash on Delivery / Payment on Delivery</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Pay directly when your order arrives. No online payment required.
                    </div>
                  </div>
                </div>
                <CheckCircle2 size={20} color="var(--success)" />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }}>
              <ShieldCheck size={18} />
              {submitting ? 'Placing Order...' : `Place Order (${formatCurrency(cart.total_amount)})`}
            </button>
          </form>

          {/* Order Summary Sidebar */}
          <div className="card" style={{ padding: 24, position: 'sticky', top: 90 }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: 16 }}>Order Summary ({cart.item_count} items)</h3>
            <div style={{ display: 'grid', gap: 12, maxHeight: 320, overflowY: 'auto', marginBottom: 18 }}>
              {cart.items.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: '0.9rem' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--navy)' }}>{item.item_name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {item.item_type === 'food' ? 'Restaurant Food' : 'Product'} • Qty: {item.quantity} × {formatCurrency(item.unit_price)}
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{formatCurrency(item.line_total)}</div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 14, display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.94rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
                <strong>{formatCurrency(cart.subtotal)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.94rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Delivery Charge</span>
                <strong>{Number(cart.delivery_charge) === 0 ? 'FREE' : formatCurrency(cart.delivery_charge)}</strong>
              </div>
              <div
                style={{
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.18rem',
                  fontWeight: 800,
                  color: 'var(--navy)',
                }}
              >
                <span>Final Total</span>
                <span>{formatCurrency(cart.total_amount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 920px) {
          .checkout-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
