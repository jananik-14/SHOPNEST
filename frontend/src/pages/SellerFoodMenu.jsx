import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, Plus, Trash2, X } from 'lucide-react';
import api, { extractErrorMessage, formatCurrency } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import LoadingSpinner from '../components/LoadingSpinner';

const EMPTY_FOOD = {
  category: '',
  name: '',
  description: '',
  price: '',
  image_url: '',
  is_available: true,
  is_veg: true,
};

export default function SellerFoodMenu() {
  const { id } = useParams();
  const { notify } = useNotification();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FOOD);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadMenu = async () => {
    setLoading(true);
    try {
      const [menuRes, catRes] = await Promise.all([
        api.get(`/restaurants/${id}/menu/`),
        api.get('/food-categories/'),
      ]);
      setRestaurant(menuRes.data.restaurant);
      setMenuItems(menuRes.data.menu_items);
      setCategories(catRes.data);
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not load restaurant menu.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, [id]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FOOD, category: categories[0]?.id || '' });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      category: item.category,
      name: item.name,
      description: item.description,
      price: item.price,
      image_url: item.image_url || '',
      is_available: item.is_available,
      is_veg: item.is_veg,
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('restaurant', id);
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);

      if (editingId) {
        await api.patch(`/food-items/${editingId}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Food item updated!', 'success');
      } else {
        await api.post('/food-items/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Food item added to menu!', 'success');
      }
      setModalOpen(false);
      loadMenu();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not save food item.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (item) => {
    try {
      await api.patch(`/food-items/${item.id}/`, { is_available: !item.is_available });
      notify(`${item.name} marked ${!item.is_available ? 'Available' : 'Unavailable'}.`, 'info');
      loadMenu();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not update availability.'), 'error');
    }
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('Delete this food item from the menu?')) return;
    try {
      await api.delete(`/food-items/${itemId}/`);
      notify('Food item deleted.', 'info');
      loadMenu();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not delete food item.'), 'error');
    }
  };

  if (loading) return <LoadingSpinner text="Loading food menu..." />;

  return (
    <section className="section section-grey" style={{ minHeight: '78vh' }}>
      <div className="container">
        <Link to="/seller/restaurants" className="btn btn-outline btn-sm" style={{ marginBottom: 18 }}>
          <ArrowLeft size={16} /> Back to My Restaurants
        </Link>

        <div className="section-header">
          <div>
            <span className="badge badge-orange" style={{ marginBottom: 6 }}>Manage Food Menu</span>
            <h1 className="section-title">{restaurant?.name}</h1>
            <p className="section-subtitle">{restaurant?.cuisine_type} • {restaurant?.location}</p>
          </div>
          <button onClick={openAdd} className="btn btn-primary">
            <Plus size={16} /> Add Food Item
          </button>
        </div>

        {menuItems.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <h3 style={{ marginBottom: 8 }}>No food items on this menu yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Add your first dish so customers can order from {restaurant?.name}.
            </p>
            <button onClick={openAdd} className="btn btn-primary">
              <Plus size={16} /> Add First Dish
            </button>
          </div>
        ) : (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-grey)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                  <th style={{ padding: 14 }}>Dish</th>
                  <th style={{ padding: 14 }}>Category</th>
                  <th style={{ padding: 14 }}>Price</th>
                  <th style={{ padding: 14 }}>Availability</th>
                  <th style={{ padding: 14, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {menuItems.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img
                        src={item.display_image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80'}
                        alt={item.name}
                        style={{ width: 48, height: 42, borderRadius: 8, objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{item.name}</div>
                        <span style={{ fontSize: '0.76rem', color: item.is_veg ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                          {item.is_veg ? '● Veg' : '● Non-Veg'}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: 14 }}>{item.category_name}</td>
                    <td style={{ padding: 14, fontWeight: 700 }}>{formatCurrency(item.price)}</td>
                    <td style={{ padding: 14 }}>
                      <button
                        onClick={() => handleToggleAvailability(item)}
                        className={`badge ${item.is_available ? 'badge-success' : 'badge-danger'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                      >
                        {item.is_available ? 'Available (Click to toggle)' : 'Unavailable'}
                      </button>
                    </td>
                    <td style={{ padding: 14, textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button onClick={() => openEdit(item)} className="btn btn-outline btn-sm" style={{ marginRight: 8 }}>
                        <Edit2 size={14} /> Edit
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="btn btn-danger btn-sm">
                        <Trash2 size={14} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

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
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520, width: '100%', padding: 24, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>{editingId ? 'Edit Food Item' : 'Add Food Item'}</h3>
              <button onClick={() => setModalOpen(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Food Name *</label>
                <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Food Category *</label>
                  <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input type="number" step="0.01" min="1" className="form-control" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Food Description *</label>
                <textarea rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              </div>

              <div className="form-group">
                <label className="form-label">Upload Food Image</label>
                <input type="file" accept="image/*" className="form-control" onChange={(e) => setImageFile(e.target.files[0])} />
              </div>

              <div className="form-group">
                <label className="form-label">Or Image URL</label>
                <input type="url" className="form-control" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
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
    </section>
  );
}
