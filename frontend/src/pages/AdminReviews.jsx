import { useEffect, useState } from 'react';
import { MessageSquare, Star, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminReviews() {
  const { notify } = useNotification();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const loadReviews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (typeFilter) params.append('item_type', typeFilter);
      const res = await api.get(`/admin/reviews/?${params.toString()}`);
      setReviews(res.data);
    } catch {
      notify('Failed to load customer reviews.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [search, typeFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer review?')) return;
    try {
      await api.delete(`/reviews/${id}/`);
      notify('Review deleted.', 'info');
      loadReviews();
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not delete review.'), 'error');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 4 }}>Customer Reviews</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Monitor and manage verified product and restaurant ratings</p>
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search by customer, item, or review text..." />
        <select
          className="form-control"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          style={{ width: 180 }}
        >
          <option value="">All Types</option>
          <option value="product">Products</option>
          <option value="food">Restaurant Food</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading customer reviews..." />
      ) : reviews.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <MessageSquare size={44} color="var(--primary)" style={{ margin: '0 auto 12px' }} />
          <h3>No customer reviews found</h3>
          <p style={{ color: 'var(--text-muted)' }}>Reviews submitted by customers on delivered orders will appear here.</p>
        </div>
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-champagne)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: 12 }}>Customer</th>
                <th style={{ padding: 12 }}>Item</th>
                <th style={{ padding: 12 }}>Rating</th>
                <th style={{ padding: 12 }}>Review</th>
                <th style={{ padding: 12 }}>Date</th>
                <th style={{ padding: 12, textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: 12 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{r.user_name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{r.order_id}</div>
                  </td>
                  <td style={{ padding: 12 }}>
                    <div style={{ fontWeight: 600 }}>{r.item_name}</div>
                    <span className={`badge ${r.item_type === 'food' ? 'badge-coral' : 'badge-navy'}`}>
                      {r.item_type === 'food' ? r.restaurant_name || 'Food' : 'Product'}
                    </span>
                  </td>
                  <td style={{ padding: 12, whiteSpace: 'nowrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
                      <Star size={14} fill="#EAB308" color="#EAB308" /> {r.rating} / 5
                    </span>
                  </td>
                  <td style={{ padding: 12, maxWidth: 320 }}>{r.comment || <span style={{ color: 'var(--text-muted)' }}>No comment</span>}</td>
                  <td style={{ padding: 12, whiteSpace: 'nowrap' }}>{new Date(r.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: 12, textAlign: 'right' }}>
                    <button onClick={() => handleDelete(r.id)} className="btn btn-danger btn-sm" aria-label="Delete review">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
