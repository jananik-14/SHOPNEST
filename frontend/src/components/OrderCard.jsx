import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, ChevronRight, Edit2, MapPin, Star } from 'lucide-react';
import { formatCurrency } from '../services/api';

export default function OrderCard({ order, onReviewItem }) {
  const statusClass = `status-${order.status.split(' ')[0]}`;

  return (
    <div className="card" style={{ padding: 20 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: 14,
          marginBottom: 14,
        }}
      >
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--primary)' }}>{order.order_id}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 3 }}>
            <Calendar size={14} />
            {new Date(order.created_at).toLocaleString()}
          </div>
        </div>

        <span className={`badge ${statusClass}`} style={{ fontSize: '0.82rem', padding: '6px 12px' }}>
          {order.status}
        </span>
      </div>

      <div style={{ display: 'grid', gap: 10, marginBottom: 14 }}>
        {order.items.map((item) => {
          const itemDelivered = (item.item_status || order.status) === 'Delivered';
          return (
            <div
              key={item.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
                fontSize: '0.9rem',
              }}
            >
              <div>
                <span>
                  {item.item_name} <strong style={{ color: 'var(--text-muted)' }}>× {item.quantity}</strong>
                </span>
                <span style={{ marginLeft: 10, fontWeight: 600, color: 'var(--primary)' }}>
                  {formatCurrency(item.total_price)}
                </span>
              </div>

              {itemDelivered && onReviewItem && (
                item.review ? (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span className="badge badge-success">
                      <CheckCircle2 size={12} /> Already Reviewed ({item.review.rating}★)
                    </span>
                    <button
                      type="button"
                      onClick={() => onReviewItem(item)}
                      className="btn btn-outline btn-sm"
                      style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                    >
                      <Edit2 size={12} /> Edit
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onReviewItem(item)}
                    className="btn btn-primary btn-sm"
                    style={{ padding: '5px 12px', fontSize: '0.8rem' }}
                  >
                    <Star size={13} /> Rate &amp; Review
                  </button>
                )
              )}
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          paddingTop: 12,
          borderTop: '1px solid var(--border-color)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          <MapPin size={14} color="var(--primary)" />
          <span>{order.city}, {order.postal_code}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ fontWeight: 800, fontSize: '1.08rem', color: 'var(--primary)' }}>
            Total: {formatCurrency(order.total_amount)}
          </div>
          <Link to={`/orders/${order.order_id}`} className="btn btn-outline btn-sm">
            View Details
            <ChevronRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
