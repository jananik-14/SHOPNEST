import { useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import api, { extractErrorMessage, formatCurrency } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminUsers() {
  const { notify } = useNotification();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userOrders, setUserOrders] = useState([]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      const res = await api.get(`/admin/users/?${params.toString()}`);
      setUsers(res.data);
    } catch {
      notify('Failed to load users.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [search]);

  const viewUserDetails = async (u) => {
    setSelectedUser(u);
    try {
      const res = await api.get(`/admin/users/${u.id}/orders/`);
      setUserOrders(res.data);
    } catch {
      setUserOrders([]);
    }
  };

  const toggleActive = async (u) => {
    try {
      const res = await api.patch(`/admin/users/${u.id}/`, { is_active: !u.is_active });
      setUsers((prev) => prev.map((item) => (item.id === u.id ? res.data : item)));
      notify(`User ${res.data.is_active ? 'activated' : 'deactivated'}.`, 'info');
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not update user.'), 'error');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 4 }}>User Management</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>View registered customers, order history, and account status</p>
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 20 }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search users by name, email, or phone..." />
      </div>

      {loading ? (
        <LoadingSpinner text="Loading users..." />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-grey)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: 12 }}>Name</th>
                <th style={{ padding: 12 }}>Email</th>
                <th style={{ padding: 12 }}>Phone</th>
                <th style={{ padding: 12 }}>Role</th>
                <th style={{ padding: 12 }}>Listings</th>
                <th style={{ padding: 12 }}>Orders</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: 12, fontWeight: 700, color: 'var(--navy)' }}>{u.full_name}</td>
                  <td style={{ padding: 12 }}>{u.email}</td>
                  <td style={{ padding: 12 }}>{u.phone || '—'}</td>
                  <td style={{ padding: 12 }}>
                    <span className={`badge ${u.is_staff ? 'badge-orange' : 'badge-navy'}`}>
                      {u.is_staff ? 'Admin' : 'Buyer / Seller'}
                    </span>
                  </td>
                  <td style={{ padding: 12, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {u.products_count || 0} prod • {u.restaurants_count || 0} rest
                  </td>
                  <td style={{ padding: 12, fontWeight: 700 }}>{u.orders_count}</td>
                  <td style={{ padding: 12 }}>
                    <span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ padding: 12, textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button onClick={() => viewUserDetails(u)} className="btn btn-outline btn-sm" style={{ marginRight: 6 }}>
                      <Eye size={14} /> Details
                    </button>
                    {!u.is_superuser && (
                      <button onClick={() => toggleActive(u)} className="btn btn-outline-orange btn-sm">
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedUser && (
        <div
          onClick={() => setSelectedUser(null)}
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
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 600, width: '100%', padding: 24, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0 }}>{selectedUser.full_name}</h3>
              <button onClick={() => setSelectedUser(null)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ backgroundColor: 'var(--bg-grey)', padding: 14, borderRadius: 10, marginBottom: 16, fontSize: '0.9rem' }}>
              <div><strong>Email:</strong> {selectedUser.email}</div>
              <div><strong>Phone:</strong> {selectedUser.phone || 'Not provided'}</div>
              <div><strong>Address:</strong> {selectedUser.saved_address || 'Not saved'}</div>
              <div><strong>Joined:</strong> {new Date(selectedUser.created_at).toLocaleDateString()}</div>
            </div>

            <h4 style={{ marginBottom: 10 }}>Order History ({userOrders.length})</h4>
            {userOrders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No orders placed by this user yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {userOrders.map((o) => (
                  <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', border: '1px solid var(--border-color)', borderRadius: 8, padding: 12 }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{o.order_id}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{new Date(o.created_at).toLocaleDateString()} • {o.status}</div>
                    </div>
                    <div style={{ fontWeight: 800, color: 'var(--navy)' }}>{formatCurrency(o.total_amount)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
