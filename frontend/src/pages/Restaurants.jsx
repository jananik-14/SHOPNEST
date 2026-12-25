import { useEffect, useState } from 'react';
import api from '../services/api';
import { FALLBACK_RESTAURANTS } from '../utils/fallbackData';
import RestaurantCard from '../components/RestaurantCard';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [minRating, setMinRating] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.append('search', search.trim());
    if (cuisine) params.append('cuisine', cuisine);
    if (minRating) params.append('min_rating', minRating);

    api
      .get(`/restaurants/?${params.toString()}`)
      .then((res) => {
        if (active) setRestaurants(res.data);
      })
      .catch(() => {
        if (!active) return;
        let fallback = [...FALLBACK_RESTAURANTS];
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          fallback = fallback.filter(
            (r) =>
              r.name.toLowerCase().includes(q) ||
              r.cuisine_type.toLowerCase().includes(q) ||
              r.location.toLowerCase().includes(q)
          );
        }
        if (cuisine) {
          fallback = fallback.filter((r) => r.cuisine_type.toLowerCase().includes(cuisine.toLowerCase()));
        }
        if (minRating) {
          fallback = fallback.filter((r) => Number(r.rating) >= Number(minRating));
        }
        setRestaurants(fallback);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, cuisine, minRating]);

  const cuisineOptions = ['Italian', 'North Indian', 'American', 'Asian', 'Mediterranean', 'Bakery'];

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">Explore Restaurants</h1>
            <p className="section-subtitle">
              Discover top-rated kitchens and order fresh meals delivered to your door
            </p>
          </div>
        </div>

        <div className="card" style={{ padding: 18, marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <SearchBar value={search} onChange={setSearch} placeholder="Search restaurants, cuisines, or locations..." />

            <select
              className="form-control"
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              style={{ width: 190 }}
              aria-label="Filter by cuisine"
            >
              <option value="">All Cuisines</option>
              {cuisineOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              className="form-control"
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              style={{ width: 165 }}
              aria-label="Filter by rating"
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5★ &amp; above</option>
              <option value="4.7">4.7★ &amp; above</option>
              <option value="4.8">4.8★ &amp; above</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCuisine('');
                setMinRating('');
              }}
              className="btn btn-outline btn-sm"
            >
              Reset
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading restaurants..." />
        ) : restaurants.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <h3>No restaurants found</h3>
            <p style={{ color: 'var(--text-muted)' }}>Try clearing your search or rating filter.</p>
          </div>
        ) : (
          <div className="grid-restaurants">
            {restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
