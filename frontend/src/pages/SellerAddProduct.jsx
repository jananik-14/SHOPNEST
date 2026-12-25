import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function SellerAddProduct() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category: '',
    description: '',
    price: '',
    stock: '10',
    image_url: '',
    is_active: true,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const catRes = await api.get('/product-categories/');
        setCategories(catRes.data);
        if (isEdit) {
          const pRes = await api.get(`/products/${id}/`);
          const p = pRes.data;
          setForm({
            name: p.name,
            category: p.category,
            description: p.description,
            price: p.price,
            stock: String(p.stock),
            image_url: p.image_url || '',
            is_active: p.is_active,
          });
        } else if (catRes.data.length > 0) {
          setForm((prev) => ({ ...prev, category: catRes.data[0].id }));
        }
      } catch (err) {
        notify(extractErrorMessage(err, 'Failed to load product form.'), 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEdit, notify]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);

      if (isEdit) {
        await api.patch(`/products/${id}/`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Product updated successfully!', 'success');
      } else {
        await api.post('/products/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        notify('Product listed successfully!', 'success');
      }
      navigate('/seller/products');
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not save product.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading product form..." />;

  return (
    <section className="section section-grey" style={{ minHeight: '78vh' }}>
      <div className="container" style={{ maxWidth: 680 }}>
        <Link to="/seller/products" className="btn btn-outline btn-sm" style={{ marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back to My Products
        </Link>

        <div className="card" style={{ padding: 28 }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 6 }}>
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: 22 }}>
            Fill in your product details to list it on the SHOPNEST marketplace.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Product Name *</label>
              <input
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Wireless Noise-Canceling Headphones"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  className="form-control"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  className="form-control"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Available Stock *</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Product Description *</label>
              <textarea
                rows={4}
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe key features, specifications, and materials..."
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Upload Product Image</label>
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
                Visible on Storefront (Active)
              </label>
            </div>

            <button type="submit" disabled={saving} className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              <Save size={18} />
              {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Publish Product'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
