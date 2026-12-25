import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function SellerAddRestaurant() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [form, setForm] = useState({
    name: '',
    cuisine_type: '',
    location: '',
    contact_number: '',
    description: '',
    delivery_time: '25-35 mins',
    image_url: '',
    is_active: true,
  });

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/restaurants/${id}/`)
      .then((res) => {
        const r = res.data;
        setForm({
          name: r.name,
          cuisine_type: r.cuisine_type,
          location: r.location,
          contact_number: r.contact_number || '',
          description: r.description,
          delivery_time: r.delivery_time || '25-35 mins',
          image_url: r.image_url || '',
          is_active: r.is_active,
        });
      })
      .catch((err) => notify(extractErrorMessage(err, 'Could not load restaurant.'), 'error'))
      .finally(() => setLoading(false));
  }, [id, isEdit, notify]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);

      if (isEdit) {
        await api.patch(`/restaurants/${id}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Restaurant updated successfully!', 'success');
      } else {
        await api.post('/restaurants/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Restaurant registered successfully!', 'success');
      }
      navigate('/seller/restaurants');
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not save restaurant.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading restaurant details..." />;

  return (
    <section className="section section-grey" style={{ minHeight: '78vh' }}>
      <div className="container" style={{ maxWidth: 680 }}>
        <Link to="/seller/restaurants" className="btn btn-outline btn-sm" style={{ marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back to My Restaurants
        </Link>

        <div className="card" style={{ padding: 28 }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 6 }}>
            {isEdit ? 'Edit Restaurant' : 'Register New Restaurant'}
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
            Provide your restaurant details so customers can browse your menu and place food orders.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Restaurant Name *</label>
              <input
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Spice Garden Kitchen"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Cuisine Category *</label>
                <input
                  className="form-control"
                  value={form.cuisine_type}
                  onChange={(e) => setForm({ ...form, cuisine_type: e.target.value })}
                  placeholder="e.g. North Indian, Italian, Fast Food"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Number *</label>
                <input
                  type="tel"
                  className="form-control"
                  value={form.contact_number}
                  onChange={(e) => setForm({ ...form, contact_number: e.target.value })}
                  placeholder="+91 9876543210"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Location *</label>
                <input
                  className="form-control"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Indiranagar, Bengaluru"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Delivery Time</label>
                <input
                  className="form-control"
                  value={form.delivery_time}
                  onChange={(e) => setForm({ ...form, delivery_time: e.target.value })}
                  placeholder="25-35 mins"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Restaurant Description *</label>
              <textarea
                rows={4}
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Tell customers about your specialties, ambiance, and ingredients..."
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Upload Restaurant Image</label>
              <input type="file" accept="image/*" className="form-control" onChange={(e) => setImageFile(e.target.files[0])} />
            </div>

            <div className="form-group">
              <label className="form-label">Or Image URL</label>
              <input
                type="url"
                className="form-control"
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                placeholder="https://images.unsplash.com/..."
              />
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                Accepting Orders (Active)
              </label>
            </div>

            <button type="submit" disabled={saving} className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              <Save size={18} />
              {saving ? 'Saving...' : isEdit ? 'Update Restaurant' : 'Register Restaurant'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
