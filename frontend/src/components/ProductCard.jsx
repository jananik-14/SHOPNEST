import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../services/api';
import { getFallbackImage, handleImageError } from '../utils/fallbackData';

export default function ProductCard({ product }) {
  const { addToCart, isInWishlist, toggleWishlist } = useCart();
  const wishlisted = isInWishlist(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="card-media" style={{ position: 'relative', aspectRatio: '4 / 3' }}>
        <Link to={`/products/${product.id}`} style={{ display: 'block', width: '100%', height: '100%' }}>
          <img
            src={product.display_image || getFallbackImage('product')}
            alt={product.name}
            onError={handleImageError('product')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            loading="lazy"
          />
        </Link>

        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            width: 36,
            height: 36,
            borderRadius: '50%',
            border: '1px solid rgba(48, 58, 58, 0.08)',
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            backdropFilter: 'blur(6px)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: wishlisted ? 'var(--coral)' : 'var(--text-muted)',
            transition: 'var(--transition)',
          }}
        >
          <Heart size={17} fill={wishlisted ? 'var(--coral)' : 'none'} />
        </button>

        {product.is_featured && (
          <span
            className="badge badge-coral"
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              backgroundColor: 'rgba(255, 255, 255, 0.94)',
              color: '#9A4834',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            Featured
          </span>
        )}

        <span
          className={`badge ${outOfStock ? 'badge-danger' : 'badge-success'}`}
          style={{ position: 'absolute', bottom: 10, left: 10, boxShadow: 'var(--shadow-sm)' }}
        >
          {outOfStock ? 'Out of Stock' : `In Stock (${product.stock})`}
        </span>
      </div>

      <div style={{ padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span className="badge badge-navy">{product.category_name}</span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.82rem',
              fontWeight: 700,
              color: 'var(--text-dark)',
              backgroundColor: 'var(--bg-champagne)',
              padding: '3px 8px',
              borderRadius: 999,
            }}
          >
            <Star size={13} fill="#EAB308" color="#EAB308" />
            {Number(product.rating).toFixed(1)}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          style={{
            fontWeight: 700,
            fontSize: '1.02rem',
            color: 'var(--text-dark)',
            marginBottom: 8,
            lineHeight: 1.35,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.name}
        </Link>

        <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '1.18rem', fontWeight: 800, color: 'var(--primary)', marginBottom: 12 }}>
            {formatCurrency(product.price)}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => addToCart({ itemType: 'product', itemId: product.id, quantity: 1 })}
              disabled={outOfStock}
              className="btn btn-primary btn-sm"
              style={{ flex: 1 }}
            >
              <ShoppingCart size={15} />
              {outOfStock ? 'Sold Out' : 'Add to Cart'}
            </button>
            <Link to={`/products/${product.id}`} className="btn btn-outline btn-sm" aria-label="View Details">
              <Eye size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
