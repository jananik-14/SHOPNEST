import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Package, Save, User } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import OrderCard from '../components/OrderCard';

export default function Profile() {
  const { user, refreshProfile } = useAuth();
  const { notify } = useNotification();

  const [profileForm, setProfileForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    saved_address: user?.saved_address || '',
    city: user?.city || '',
    postal_code: user?.postal_code || '',
  });
  const [pwForm, setPwForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [orders, setOrders] = useState([]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        full_name: user.full_name || '',
        phone: user.phone || '',
        saved_address: user.saved_address || '',
        city: user.city || '',
        postal_code: user.postal_code || '',
      });
    }
    api.get('/orders/my-orders/').then((res) => setOrders(res.data.slice(0, 3))).catch(() => {});
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.patch('/auth/profile/', profileForm);
      await refreshProfile();
      notify('Profile updated successfully!', 'success');
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not update profile.'), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) {
      notify('New passwords do not match.', 'error');
      return;
    }
    setSavingPw(true);
    try {
      await api.post('/auth/change-password/', pwForm);
      setPwForm({ old_password: '', new_password: '', confirm_password: '' });
      notify('Password changed successfully!', 'success');
    } catch (err) {
      notify(extractErrorMessage(err, 'Could not change password.'), 'error');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <section className="section section-grey">
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">User Profile</h1>
            <p className="section-subtitle">Manage your personal details, saved address, and security</p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: 24,
            marginBottom: 32,
          }}
        >
          {/* Profile Form */}
          <form onSubmit={handleProfileSave} className="card" style={{ padding: 24 }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
              <User size={19} color="var(--orange)" /> Personal &amp; Address Details
            </h3>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-control" value={user?.email || ''} disabled style={{ backgroundColor: 'var(--bg-grey)' }} />
            </div>

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                value={profileForm.full_name}
                onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                className="form-control"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Saved Delivery Address</label>
              <textarea
                rows={2}
                className="form-control"
                value={profileForm.saved_address}
                onChange={(e) => setProfileForm({ ...profileForm, saved_address: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  className="form-control"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Postal Code</label>
                <input
                  type="text"
                  className="form-control"
                  value={profileForm.postal_code}
                  onChange={(e) => setProfileForm({ ...profileForm, postal_code: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" disabled={savingProfile} className="btn btn-primary">
              <Save size={16} />
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>

          {/* Change Password Form */}
          <form onSubmit={handlePasswordChange} className="card" style={{ padding: 24, alignSelf: 'start' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
              <KeyRound size={19} color="var(--orange)" /> Change Password
            </h3>

            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-control"
                value={pwForm.old_password}
                onChange={(e) => setPwForm({ ...pwForm, old_password: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                value={pwForm.new_password}
                onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                minLength={6}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className="form-control"
                value={pwForm.confirm_password}
                onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
                minLength={6}
                required
              />
            </div>

            <button type="submit" disabled={savingPw} className="btn btn-navy">
              <KeyRound size={16} />
              {savingPw ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        {/* Recent Orders */}
        <div>
          <div className="section-header">
            <h2 style={{ fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Package size={20} color="var(--orange)" /> Recent Order History
            </h2>
            <Link to="/orders" className="btn btn-outline btn-sm">View All Orders</Link>
          </div>
          {orders.length === 0 ? (
            <div className="card" style={{ padding: 24, color: 'var(--text-muted)' }}>No orders placed yet.</div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
