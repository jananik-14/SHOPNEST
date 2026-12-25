import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Star, UtensilsCrossed } from 'lucide-react';
import api from '../services/api';
import { getFallbackImage, handleImageError } from '../utils/fallbackData';
import ReviewsSection from '../components/ReviewsSection';
import LoadingSpinner from '../components/LoadingSpinner';

export default function RestaurantDetails() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/restaurants/${id}/`),
      api.get(`/reviews/?restaurant=${id}`),
    ])
      .then(([restRes, revRes]) => {
        setRestaurant(restRes.data);
        setReviews(revRes.data);
      })
      .catch(() => setRestaurant(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner text="Loading restaurant details..." />;

  if (!restaurant) {
    return (
      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>Restaurant not found</h2>
          <Link to="/restaurants" className="btn btn-primary">Back to Restaurants</Link>
        </div>
      </section>
    );
  }

  const displayRating = restaurant.average_rating ?? restaurant.rating;

  return (
    <section className="section">
      <div className="container">
        <Link to="/restaurants" className="btn btn-outline btn-sm" style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} /> Back to Restaurants
        </Link>

        <div
          className="card"
          style={{
            padding: 28,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 32,
            alignItems: 'center',
          }}
        >
          <div style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '16 / 10' }}>
            <img
              src={restaurant.display_image || getFallbackImage('restaurant')}
              alt={restaurant.name}
              onError={handleImageError('restaurant')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
              <span className="badge badge-coral">{restaurant.cuisine_type}</span>
              <span className="badge badge-navy">
                <Star size={13} fill="#EAB308" color="#EAB308" /> {Number(displayRating).toFixed(1)} ({restaurant.review_count || 0} reviews)
              </span>
              <span className="badge badge-success">
                <Clock size={13} /> {restaurant.delivery_time}
              </span>
            </div>

            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 10 }}>{restaurant.name}</h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', marginBottom: 16 }}>
              <MapPin size={17} color="var(--primary)" />
              <span>{restaurant.location}</span>
            </div>

            <p style={{ color: 'var(--text-muted)', lineHeight: 1.65, marginBottom: 24 }}>{restaurant.description}</p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to={`/restaurants/${restaurant.id}/menu`} className="btn btn-primary btn-lg">
                <UtensilsCrossed size={18} />
                View Full Food Menu ({restaurant.menu_count} items)
              </Link>
            </div>
          </div>
        </div>

        <ReviewsSection
          reviews={reviews}
          averageRating={restaurant.average_rating}
          reviewCount={restaurant.review_count || 0}
          title="Restaurant & Food Reviews"
        />
      </div>
    </section>
  );
}
