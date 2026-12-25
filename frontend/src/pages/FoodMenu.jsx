import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, ShoppingCart, Star, X } from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import { useCart } from '../context/CartContext';
import { getFallbackImage, handleImageError } from '../utils/fallbackData';
import FoodCard from '../components/FoodCard';
import ReviewsSection from '../components/ReviewsSection';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import LoadingSpinner from '../components/LoadingSpinner';

export default function FoodMenu() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [foodCategories, setFoodCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [activeFood, setActiveFood] = useState(null);

  useEffect(() => {
    api.get('/food-categories/').then((res) => setFoodCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.append('search', search.trim());
    if (selectedCategory) params.append('category', selectedCategory);

    Promise.all([
      api.get(`/restaurants/${id}/menu/?${params.toString()}`),
      api.get(`/reviews/?restaurant=${id}`),
    ])
      .then(([res, revRes]) => {
        if (!active) return;
        setRestaurant(res.data.restaurant);
        setMenuItems(res.data.menu_items);
        setReviews(revRes.data);
      })
      .catch(() => {
        if (active) setRestaurant(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, search, selectedCategory]);

  if (loading && !restaurant) return <LoadingSpinner text="Loading restaurant menu..." />;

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

  return (
    <div>
      {/* Restaurant Banner */}
      <section style={{ backgroundColor: 'var(--bg-grey)', borderBottom: '1px solid var(--border-color)', padding: '28px 0' }}>
        <div className="container">
          <Link to="/restaurants" className="btn btn-outline btn-sm" style={{ marginBottom: 18 }}>
            <ArrowLeft size={16} /> Back to Restaurants
          </Link>

          <div
            className="card"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              overflow: 'hidden',
            }}
          >
            <div style={{ minHeight: 220, maxHeight: 280 }}>
              <img
                src={restaurant.display_image || getFallbackImage('restaurant')}
                alt={restaurant.name}
                onError={handleImageError('restaurant')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div style={{ padding: 26, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
                <span className="badge badge-orange">{restaurant.cuisine_type}</span>
                <span className="badge badge-navy">
                  <Star size={13} fill="#F59E0B" color="#F59E0B" /> {Number(restaurant.rating).toFixed(1)}
                </span>
                <span className="badge badge-success">
                  <Clock size={13} /> {restaurant.delivery_time}
                </span>
              </div>

              <h1 style={{ fontSize: '1.85rem', fontWeight: 800, marginBottom: 8 }}>{restaurant.name}</h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: 10 }}>
                <MapPin size={15} color="var(--orange)" />
                <span>{restaurant.location}</span>
              </div>

              <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.95rem' }}>{restaurant.description}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Menu Filters & Grid */}
      <section className="section">
        <div className="container">
          <div className="card" style={{ padding: 18, marginBottom: 24 }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
              <SearchBar value={search} onChange={setSearch} placeholder="Search dishes in this menu..." />
            </div>
            <CategoryFilter
              categories={foodCategories}
              selected={selectedCategory}
              onSelect={setSelectedCategory}
              allLabel="All Menu Items"
            />
          </div>

          {loading ? (
            <LoadingSpinner text="Updating menu..." />
          ) : menuItems.length === 0 ? (
            <div className="card" style={{ padding: 48, textAlign: 'center' }}>
              <h3>No dishes match your filter</h3>
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('');
                }}
                className="btn btn-primary"
              >
                Show Full Menu
              </button>
            </div>
          ) : (
            <div className="grid-restaurants">
              {menuItems.map((food) => (
                <FoodCard key={food.id} food={food} onViewDetails={setActiveFood} />
              ))}
            </div>
          )}

          <ReviewsSection
            reviews={reviews}
            averageRating={restaurant.average_rating}
            reviewCount={restaurant.review_count || 0}
            title="Customer Reviews for This Restaurant"
          />
        </div>
      </section>

      {/* Food Details Modal */}
      {activeFood && (
        <div
          onClick={() => setActiveFood(null)}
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
          <div
            className="card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 520, width: '100%', overflow: 'hidden', position: 'relative' }}
          >
            <button
              onClick={() => setActiveFood(null)}
              aria-label="Close food details"
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                zIndex: 2,
                border: 'none',
                borderRadius: '50%',
                width: 34,
                height: 34,
                background: '#FFFFFF',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <X size={18} />
            </button>
            <div style={{ aspectRatio: '16 / 10', backgroundColor: 'var(--bg-grey)' }}>
              <img
                src={activeFood.display_image || getFallbackImage('food')}
                alt={activeFood.name}
                onError={handleImageError('food')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div style={{ padding: 22 }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <span className="badge badge-navy">{activeFood.category_name}</span>
                <span className={`badge ${activeFood.is_available ? 'badge-success' : 'badge-danger'}`}>
                  {activeFood.is_available ? 'Available' : 'Unavailable'}
                </span>
              </div>
              <h3 style={{ fontSize: '1.35rem', marginBottom: 8 }}>{activeFood.name}</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>{activeFood.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy)' }}>
                  {formatCurrency(activeFood.price)}
                </span>
                <button
                  onClick={() => {
                    addToCart({ itemType: 'food', itemId: activeFood.id, quantity: 1 });
                    setActiveFood(null);
                  }}
                  disabled={!activeFood.is_available}
                  className="btn btn-primary"
                >
                  <ShoppingCart size={16} />
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
