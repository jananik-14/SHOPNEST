import { Minus, Plus, Trash2, Utensils, Package } from 'lucide-react';
import { formatCurrency } from '../services/api';

export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  const isFood = item.item_type === 'food';

  return (
    <div
      className="card"
      style={{
        padding: 16,
        display: 'flex',
        gap: 16,
        alignItems: 'center',
        flexWrap: 'wrap',
      }}
    >
      <img
        src={item.item_image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80'}
        alt={item.item_name}
        style={{
          width: 88,
          height: 88,
          borderRadius: 10,
          objectFit: 'cover',
          flexShrink: 0,
          backgroundColor: 'var(--bg-grey)',
        }}
      />

      <div style={{ flex: 1, minWidth: 180 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
          <span className={`badge ${isFood ? 'badge-orange' : 'badge-navy'}`}>
            {isFood ? <Utensils size={12} /> : <Package size={12} />}
            {isFood ? 'Restaurant Food' : 'Product'}
          </span>
          {item.restaurant_name && (
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              from {item.restaurant_name}
            </span>
          )}
        </div>

        <h4 style={{ fontSize: '1rem', marginBottom: 4 }}>{item.item_name}</h4>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Unit Price: <strong style={{ color: 'var(--navy)' }}>{formatCurrency(item.unit_price)}</strong>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            border: '1.5px solid var(--border-color)',
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            aria-label="Decrease quantity"
            style={{
              border: 'none',
              background: 'var(--bg-grey)',
              padding: '7px 10px',
              cursor: 'pointer',
              color: 'var(--navy)',
              display: 'flex',
            }}
          >
            <Minus size={15} />
          </button>
          <span style={{ padding: '0 14px', fontWeight: 700, fontSize: '0.95rem' }}>{item.quantity}</span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            disabled={item.item_type === 'product' && item.quantity >= item.max_stock}
            aria-label="Increase quantity"
            style={{
              border: 'none',
              background: 'var(--bg-grey)',
              padding: '7px 10px',
              cursor: 'pointer',
              color: 'var(--navy)',
              display: 'flex',
            }}
          >
            <Plus size={15} />
          </button>
        </div>

        <div style={{ minWidth: 96, textAlign: 'right', fontWeight: 800, color: 'var(--navy)', fontSize: '1.05rem' }}>
          {formatCurrency(item.line_total)}
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.id)}
          aria-label="Remove item"
          style={{
            border: 'none',
            background: 'var(--danger-soft)',
            color: 'var(--danger)',
            borderRadius: 8,
            padding: 8,
            cursor: 'pointer',
            display: 'flex',
          }}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
