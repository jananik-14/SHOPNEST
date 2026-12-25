import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Edit2, MapPin, Phone, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function SellerRestaurants() {
  const { notify } = useNotification();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRestaurants = async () => {
    setLoading(true);
    try {
      const res = await api.get('/restaurants/?mine=true');
      setRestaurants(res.data);
    } catch {
      notify('Failed to load your restaurants.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRestaurants();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this restaurant and all its food menu items?')) return;
    try {
      await api.delete(`/restaurants/${id}/`);
      notify('Restaurant deleted.', 'info');
      loadRestaurants();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not delete restaurant.'), 'error');
    }
  };

  return (
    <section className="section section-grey" style={{ minHeight: '78vh' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge badge-orange" style={{ marginBottom: 6 }}>Seller Mode</span>
            <h1 className="section-title">My Restaurants</h1>
            <p className="section-subtitle">Manage your restaurant listings and food menus</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/seller/orders" className="btn btn-outline">
              <ClipboardList size={16} /> Seller Orders
            </Link>
            <Link to="/seller/restaurants/new" className="btn btn-primary">
              <Plus size={16} /> Add Restaurant
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading your restaurants..." />
        ) : restaurants.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <UtensilsCrossed size={48} color="var(--orange)" style={{ margin: '0 auto 14px' }} />
            <h3 style={{ marginBottom: 8 }}>No restaurants registered yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              Register your restaurant to publish a menu and receive food orders.
            </p>
            <Link to="/seller/restaurants/new" className="btn btn-primary">
              <Plus size={16} /> Register Restaurant
            </Link>
          </div>
        ) : (
          <div className="grid-restaurants">
            {restaurants.map((r) => (
              <div key={r.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ aspectRatio: '16 / 10', backgroundColor: 'var(--bg-grey)', overflow: 'hidden' }}>
                  <img
                    src={r.display_image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80'}
                    alt={r.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ padding: 18, display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span className="badge badge-orange">{r.cuisine_type}</span>
                    <span className="badge badge-navy">{r.menu_count} Dish(es)</span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: 6 }}>{r.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 4 }}>
                    <MapPin size={14} color="var(--orange)" /> {r.location}
                  </div>
                  {r.contact_number && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 10 }}>
                      <Phone size={14} color="var(--orange)" /> {r.contact_number}
                    </div>
                  )}
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 16 }}>{r.description}</p>

                  <div style={{ marginTop: 'auto', display: 'grid', gap: 8 }}>
                    <Link to={`/seller/restaurants/${r.id}/menu`} className="btn btn-primary btn-sm">
                      <UtensilsCrossed size={14} /> Manage Food Menu
                    </Link>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link to={`/seller/restaurants/${r.id}/edit`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                        <Edit2 size={14} /> Edit
                      </Link>
                      <button onClick={() => handleDelete(r.id)} className="btn btn-danger btn-sm">
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
