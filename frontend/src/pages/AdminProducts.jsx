import { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import api, { extractErrorMessage, formatCurrency } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';

const EMPTY_FORM = {
  name: '',
  category: '',
  description: '',
  price: '',
  stock: '10',
  rating: '4.5',
  image_url: '',
  is_featured: false,
  is_active: true,
};

export default function AdminProducts() {
  const { notify } = useNotification();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [catName, setCatName] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (filterCategory) params.append('category', filterCategory);
      const [pRes, cRes] = await Promise.all([
        api.get(`/products/?${params.toString()}`),
        api.get('/product-categories/'),
      ]);
      setProducts(pRes.data);
      setCategories(cRes.data);
    } catch {
      notify('Failed to load products.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, filterCategory]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?.id || '' });
    setImageFile(null);
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      category: p.category,
      description: p.description,
      price: p.price,
      stock: String(p.stock),
      rating: String(p.rating),
      image_url: p.image_url || '',
      is_featured: p.is_featured,
      is_active: p.is_active,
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
        await api.patch(`/products/${editingId}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Product updated!', 'success');
      } else {
        await api.post('/products/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Product created!', 'success');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not save product.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}/`);
      notify('Product deleted.', 'info');
      loadData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not delete product.'), 'error');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await api.post('/product-categories/', { name: catName.trim() });
      setCatName('');
      notify('Category added!', 'success');
      loadData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not add category.'), 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 4 }}>Product Management</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Add, edit, or delete retail products and categories</p>
        </div>
        <button onClick={openAddModal} className="btn btn-primary">
          <Plus size={17} /> Add New Product
        </button>
      </div>

      {/* Quick Category Creator + Search */}
      <div className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search products..." />
        <select
          className="form-control"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          style={{ width: 180 }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="form-control"
            placeholder="New category name..."
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            style={{ width: 180 }}
          />
          <button type="submit" className="btn btn-navy btn-sm">Add Category</button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading products..." />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-grey)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: 12 }}>Product</th>
                <th style={{ padding: 12 }}>Category</th>
                <th style={{ padding: 12 }}>Price</th>
                <th style={{ padding: 12 }}>Stock</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src={p.display_image} alt={p.name} style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }} />
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{p.name}</div>
                      {p.is_featured && <span className="badge badge-orange">Featured</span>}
                    </div>
                  </td>
                  <td style={{ padding: 12 }}>{p.category_name}</td>
                  <td style={{ padding: 12, fontWeight: 700 }}>{formatCurrency(p.price)}</td>
                  <td style={{ padding: 12 }}>
                    <span className={`badge ${p.stock > 0 ? 'badge-success' : 'badge-danger'}`}>{p.stock}</span>
                  </td>
                  <td style={{ padding: 12 }}>
                    <span className={`badge ${p.is_active ? 'badge-navy' : 'badge-danger'}`}>
                      {p.is_active ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td style={{ padding: 12, textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button onClick={() => openEditModal(p)} className="btn btn-outline btn-sm" style={{ marginRight: 6 }}>
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="btn btn-danger btn-sm">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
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
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560, width: '100%', padding: 24, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>{editingId ? 'Edit Product' : 'Add Product'}</h3>
              <button onClick={() => setModalOpen(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input type="number" step="0.01" className="form-control" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Stock Quantity *</label>
                  <input type="number" min="0" className="form-control" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Rating (0-5)</label>
                  <input type="number" step="0.1" min="0" max="5" className="form-control" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              </div>

              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input type="url" className="form-control" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
              </div>

              <div className="form-group">
                <label className="form-label">Or Upload Image File</label>
                <input type="file" accept="image/*" className="form-control" onChange={(e) => setImageFile(e.target.files[0])} />
              </div>

              <div style={{ display: 'flex', gap: 20, marginBottom: 18 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
                  Featured Product
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                  Active
                </label>
              </div>

              <button type="submit" disabled={saving} className="btn btn-primary" style={{ width: '100%' }}>
                {saving ? 'Saving...' : 'Save Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
