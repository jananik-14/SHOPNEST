import { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';

const EMPTY_FORM = {
  name: '',
  cuisine_type: '',
  location: '',
  description: '',
  rating: '4.5',
  delivery_time: '25-35 mins',
  image_url: '',
  is_popular: true,
  is_active: true,
};

export default function AdminRestaurants() {
  const { notify } = useNotification();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      const res = await api.get(`/restaurants/?${params.toString()}`);
      setRestaurants(res.data);
    } catch {
      notify('Failed to load restaurants.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditingId(r.id);
    setForm({
      name: r.name,
      cuisine_type: r.cuisine_type,
      location: r.location,
      description: r.description,
      rating: String(r.rating),
      delivery_time: r.delivery_time,
      image_url: r.image_url || '',
      is_popular: r.is_popular,
      is_active: r.is_active,
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);

      if (editingId) {
        await api.patch(`/restaurants/${editingId}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Restaurant updated!', 'success');
      } else {
        await api.post('/restaurants/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Restaurant added!', 'success');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not save restaurant.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this restaurant and its menu items?')) return;
    try {
      await api.delete(`/restaurants/${id}/`);
      notify('Restaurant deleted.', 'info');
      loadData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not delete restaurant.'), 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 4 }}>Restaurant Management</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Manage partner restaurants, locations, and cuisines</p>
        </div>
        <button onClick={openAdd} className="btn btn-primary">
          <Plus size={17} /> Add Restaurant
        </button>
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 20 }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search restaurants by name, cuisine, or location..." />
      </div>

      {loading ? (
        <LoadingSpinner text="Loading restaurants..." />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-grey)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: 12 }}>Restaurant</th>
                <th style={{ padding: 12 }}>Cuisine</th>
                <th style={{ padding: 12 }}>Location</th>
                <th style={{ padding: 12 }}>Rating</th>
                <th style={{ padding: 12 }}>Menu Items</th>
                <th style={{ padding: 12, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={r.display_image} alt={r.name} style={{ width: 48, height: 40, borderRadius: 8, objectFit: 'cover' }} />
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{r.name}</div>
                      {r.is_popular && <span className="badge badge-orange">Popular</span>}
                    </div>
                  </td>
                  <td style={{ padding: 12 }}>{r.cuisine_type}</td>
                  <td style={{ padding: 12 }}>{r.location}</td>
                  <td style={{ padding: 12, fontWeight: 700 }}>{r.rating} ★</td>
                  <td style={{ padding: 12 }}>{r.menu_count}</td>
                  <td style={{ padding: 12, textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button onClick={() => openEdit(r)} className="btn btn-outline btn-sm" style={{ marginRight: 6 }}>
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(r.id)} className="btn btn-danger btn-sm">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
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
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 540, width: '100%', padding: 24, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>{editingId ? 'Edit Restaurant' : 'Add Restaurant'}</h3>
              <button onClick={() => setModalOpen(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Restaurant Name *</label>
                <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Cuisine Type *</label>
                  <input className="form-control" value={form.cuisine_type} onChange={(e) => setForm({ ...form, cuisine_type: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Rating (0-5)</label>
                  <input type="number" step="0.1" min="0" max="5" className="form-control" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Delivery Time</label>
                  <input className="form-control" value={form.delivery_time} onChange={(e) => setForm({ ...form, delivery_time: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              </div>

              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input type="url" className="form-control" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
              </div>

              <div className="form-group">
                <label className="form-label">Or Upload Image File</label>
                <input type="file" accept="image/*" className="form-control" onChange={(e) => setImageFile(e.target.files[0])} />
              </div>

              <div style={{ display: 'flex', gap: 20, marginBottom: 18 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.is_popular} onChange={(e) => setForm({ ...form, is_popular: e.target.checked })} />
                  Popular Restaurant
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                  Active
                </label>
              </div>

              <button type="submit" disabled={saving} className="btn btn-primary" style={{ width: '100%' }}>
                {saving ? 'Saving...' : 'Save Restaurant'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
