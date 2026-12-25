import { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import api, { extractErrorMessage, formatCurrency } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';

const EMPTY_FORM = {
  restaurant: '',
  category: '',
  name: '',
  description: '',
  price: '',
  image_url: '',
  is_available: true,
  is_veg: true,
};

export default function AdminFoodItems() {
  const { notify } = useNotification();
  const [items, setItems] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [filterRestaurant, setFilterRestaurant] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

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
      if (filterRestaurant) params.append('restaurant', filterRestaurant);
      if (filterCategory) params.append('category', filterCategory);

      const [fRes, rRes, cRes] = await Promise.all([
        api.get(`/food-items/?${params.toString()}`),
        api.get('/restaurants/'),
        api.get('/food-categories/'),
      ]);
      setItems(fRes.data);
      setRestaurants(rRes.data);
      setCategories(cRes.data);
    } catch {
      notify('Failed to load food items.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, filterRestaurant, filterCategory]);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      restaurant: restaurants[0]?.id || '',
      category: categories[0]?.id || '',
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (f) => {
    setEditingId(f.id);
    setForm({
      restaurant: f.restaurant,
      category: f.category,
      name: f.name,
      description: f.description,
      price: f.price,
      image_url: f.image_url || '',
      is_available: f.is_available,
      is_veg: f.is_veg,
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
        await api.patch(`/food-items/${editingId}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Food item updated!', 'success');
      } else {
        await api.post('/food-items/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Food item added!', 'success');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not save food item.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this food item?')) return;
    try {
      await api.delete(`/food-items/${id}/`);
      notify('Food item deleted.', 'info');
      loadData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not delete food item.'), 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 4 }}>Food Menu Management</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Manage dishes across all partner restaurants</p>
        </div>
        <button onClick={openAdd} className="btn btn-primary">
          <Plus size={17} /> Add Food Item
        </button>
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search food items..." />
        <select className="form-control" value={filterRestaurant} onChange={(e) => setFilterRestaurant(e.target.value)} style={{ width: 210 }}>
          <option value="">All Restaurants</option>
          {restaurants.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
        <select className="form-control" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} style={{ width: 170 }}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading food items..." />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-grey)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: 12 }}>Food Item</th>
                <th style={{ padding: 12 }}>Restaurant</th>
                <th style={{ padding: 12 }}>Category</th>
                <th style={{ padding: 12 }}>Price</th>
                <th style={{ padding: 12 }}>Availability</th>
                <th style={{ padding: 12, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((f) => (
                <tr key={f.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={f.display_image} alt={f.name} style={{ width: 44, height: 40, borderRadius: 8, objectFit: 'cover' }} />
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{f.name}</div>
                      <span style={{ fontSize: '0.76rem', color: f.is_veg ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                        {f.is_veg ? '● Veg' : '● Non-Veg'}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: 12 }}>{f.restaurant_name}</td>
                  <td style={{ padding: 12 }}>{f.category_name}</td>
                  <td style={{ padding: 12, fontWeight: 700 }}>{formatCurrency(f.price)}</td>
                  <td style={{ padding: 12 }}>
                    <span className={`badge ${f.is_available ? 'badge-success' : 'badge-danger'}`}>
                      {f.is_available ? 'Available' : 'Unavailable'}
                    </span>
                  </td>
                  <td style={{ padding: 12, textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button onClick={() => openEdit(f)} className="btn btn-outline btn-sm" style={{ marginRight: 6 }}>
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(f.id)} className="btn btn-danger btn-sm">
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
              <h3 style={{ margin: 0 }}>{editingId ? 'Edit Food Item' : 'Add Food Item'}</h3>
              <button onClick={() => setModalOpen(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Restaurant *</label>
                  <select className="form-control" value={form.restaurant} onChange={(e) => setForm({ ...form, restaurant: e.target.value })} required>
                    <option value="">Select restaurant</option>
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Food Category *</label>
                  <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Dish Name *</label>
                  <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input type="number" step="0.01" className="form-control" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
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
                  <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} />
                  Available
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.is_veg} onChange={(e) => setForm({ ...form, is_veg: e.target.checked })} />
                  Vegetarian
                </label>
              </div>

              <button type="submit" disabled={saving} className="btn btn-primary" style={{ width: '100%' }}>
                {saving ? 'Saving...' : 'Save Food Item'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
