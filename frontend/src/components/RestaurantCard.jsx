import { Link } from 'react-router-dom';
import { Clock, MapPin, Star, UtensilsCrossed } from 'lucide-react';
import { getFallbackImage, handleImageError } from '../utils/fallbackData';

export default function RestaurantCard({ restaurant }) {
  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="card-media" style={{ position: 'relative', aspectRatio: '16 / 10' }}>
        <Link to={`/restaurants/${restaurant.id}/menu`} style={{ display: 'block', width: '100%', height: '100%' }}>
          <img
            src={restaurant.display_image || getFallbackImage('restaurant')}
            alt={restaurant.name}
            onError={handleImageError('restaurant')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            loading="lazy"
          />
        </Link>
        <span
          className="badge"
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            color: 'var(--text-dark)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <Star size={13} fill="#EAB308" color="#EAB308" />
          {Number(restaurant.rating).toFixed(1)}
        </span>
        {restaurant.is_popular && (
          <span
            className="badge badge-coral"
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              color: '#9A4834',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            Popular
          </span>
        )}
      </div>

      <div style={{ padding: '18px 20px 20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span className="badge badge-navy">{restaurant.cuisine_type}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            <Clock size={14} color="var(--primary)" />
            {restaurant.delivery_time}
          </span>
        </div>

        <h3 style={{ fontSize: '1.18rem', fontWeight: 800, marginBottom: 6, color: 'var(--text-dark)' }}>{restaurant.name}</h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.86rem', marginBottom: 10 }}>
          <MapPin size={14} color="var(--primary)" />
          <span>{restaurant.location}</span>
        </div>

        <p
          style={{
            color: 'var(--text-muted)',
            fontSize: '0.89rem',
            margin: '0 0 18px',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {restaurant.description}
        </p>

        <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--border-color)', display: 'flex', gap: 8 }}>
          <Link to={`/restaurants/${restaurant.id}/menu`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
            <UtensilsCrossed size={15} />
            View Menu
          </Link>
          <Link to={`/restaurants/${restaurant.id}`} className="btn btn-outline btn-sm">
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
