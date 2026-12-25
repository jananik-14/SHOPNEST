import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Edit2, Package, Plus, Trash2 } from 'lucide-react';
import api, { extractErrorMessage, formatCurrency } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';

export default function SellerProducts() {
  const { notify } = useNotification();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ mine: 'true' });
      if (search.trim()) params.append('search', search.trim());
      const res = await api.get(`/products/?${params.toString()}`);
      setProducts(res.data);
    } catch {
      notify('Failed to load your products.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${id}/`);
      notify('Product deleted.', 'info');
      loadProducts();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not delete product.'), 'error');
    }
  };

  return (
    <section className="section section-grey" style={{ minHeight: '78vh' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge badge-orange" style={{ marginBottom: 6 }}>Seller Mode</span>
            <h1 className="section-title">My Products</h1>
            <p className="section-subtitle">Manage your retail product listings, pricing, and stock</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/seller/orders" className="btn btn-outline">
              <ClipboardList size={16} /> Seller Orders
            </Link>
            <Link to="/seller/products/new" className="btn btn-primary">
              <Plus size={16} /> Add Product
            </Link>
          </div>
        </div>

        <div className="card" style={{ padding: 16, marginBottom: 20 }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search your products..." />
        </div>

        {loading ? (
          <LoadingSpinner text="Loading your products..." />
        ) : products.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <Package size={48} color="var(--orange)" style={{ margin: '0 auto 14px' }} />
            <h3 style={{ marginBottom: 8 }}>You haven't listed any products yet</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              Start selling by adding your first product to SHOPNEST.
            </p>
            <Link to="/seller/products/new" className="btn btn-primary">
              <Plus size={16} /> Add Your First Product
            </Link>
          </div>
        ) : (
          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-grey)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                  <th style={{ padding: 14 }}>Product</th>
                  <th style={{ padding: 14 }}>Category</th>
                  <th style={{ padding: 14 }}>Price</th>
                  <th style={{ padding: 14 }}>Stock</th>
                  <th style={{ padding: 14 }}>Status</th>
                  <th style={{ padding: 14, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img
                        src={p.display_image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80'}
                        alt={p.name}
                        style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }}
                      />
                      <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{p.name}</div>
                    </td>
                    <td style={{ padding: 14 }}>{p.category_name}</td>
                    <td style={{ padding: 14, fontWeight: 700 }}>{formatCurrency(p.price)}</td>
                    <td style={{ padding: 14 }}>
                      <span className={`badge ${p.stock > 0 ? 'badge-success' : 'badge-danger'}`}>{p.stock}</span>
                    </td>
                    <td style={{ padding: 14 }}>
                      <span className={`badge ${p.is_active ? 'badge-navy' : 'badge-danger'}`}>
                        {p.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td style={{ padding: 14, textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <Link to={`/seller/products/${p.id}/edit`} className="btn btn-outline btn-sm" style={{ marginRight: 8 }}>
                        <Edit2 size={14} /> Edit
                      </Link>
                      <button onClick={() => handleDelete(p.id)} className="btn btn-danger btn-sm">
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
    </section>
  );
}
