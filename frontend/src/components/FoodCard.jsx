import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../services/api';
import { getFallbackImage, handleImageError } from '../utils/fallbackData';

export default function FoodCard({ food, onViewDetails }) {
  const { addToCart } = useCart();

  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        className="card-media"
        onClick={() => onViewDetails && onViewDetails(food)}
        style={{
          position: 'relative',
          aspectRatio: '16 / 10',
          cursor: onViewDetails ? 'pointer' : 'default',
        }}
      >
        <img
          src={food.display_image || getFallbackImage('food')}
          alt={food.name}
          onError={handleImageError('food')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          loading="lazy"
        />
        <span
          className={`badge ${food.is_available ? 'badge-success' : 'badge-danger'}`}
          style={{ position: 'absolute', bottom: 10, left: 10, boxShadow: 'var(--shadow-sm)' }}
        >
          {food.is_available ? 'Available' : 'Unavailable'}
        </span>
        <span
          className="badge"
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            color: food.is_veg ? '#16A34A' : '#DC2626',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          {food.is_veg ? '● Veg' : '● Non-Veg'}
        </span>
      </div>

      <div style={{ padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <span className="badge badge-navy" style={{ alignSelf: 'flex-start', marginBottom: 8 }}>
          {food.category_name}
        </span>

        <h4 style={{ fontSize: '1.06rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-dark)' }}>{food.name}</h4>

        <p
          style={{
            color: 'var(--text-muted)',
            fontSize: '0.87rem',
            margin: '0 0 16px',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {food.description}
        </p>

        <div
          style={{
            marginTop: 'auto',
            paddingTop: 12,
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)' }}>
            {formatCurrency(food.price)}
          </span>
          <button
            onClick={() => addToCart({ itemType: 'food', itemId: food.id, quantity: 1 })}
            disabled={!food.is_available}
            className="btn btn-primary btn-sm"
          >
            <ShoppingCart size={15} />
            {food.is_available ? 'Add to Cart' : 'Unavailable'}
          </button>
        </div>
      </div>
    </div>
  );
}
