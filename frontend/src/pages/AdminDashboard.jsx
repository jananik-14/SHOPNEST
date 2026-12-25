import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, IndianRupee, Package, Pizza, Users, UtensilsCrossed } from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard/')
      .then((res) => setStats(res.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading dashboard analytics..." />;
  if (!stats) return <div className="card" style={{ padding: 24 }}>Failed to load dashboard data.</div>;

  const statCards = [
    { label: 'Total Users', value: stats.total_users, icon: Users, color: '#397C78', link: '/admin/users' },
    { label: 'Total Products', value: stats.total_products, icon: Package, color: '#2D6460', link: '/admin/products' },
    { label: 'Restaurants', value: stats.total_restaurants, icon: UtensilsCrossed, color: '#E99A83', link: '/admin/restaurants' },
    { label: 'Food Items', value: stats.total_food_items, icon: Pizza, color: '#16A34A', link: '/admin/food-items' },
    { label: 'Total Orders', value: stats.total_orders, icon: ClipboardList, color: '#23504D', link: '/admin/orders' },
    { label: 'Total Revenue', value: formatCurrency(stats.total_revenue), icon: IndianRupee, color: '#397C78', link: '/admin/orders' },
  ];

  const allStatuses = ['Pending', 'Confirmed', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'];
  const maxCount = Math.max(1, ...allStatuses.map((s) => stats.orders_by_status?.[s] || 0));

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: 4 }}>Dashboard Overview</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Real-time statistics from MySQL database</p>
      </div>

      {/* Stat Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: 16,
          marginBottom: 28,
        }}
      >
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} to={card.link} className="card card-hover" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-muted)' }}>{card.label}</span>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    backgroundColor: `${card.color}15`,
                    color: card.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={20} />
                </div>
              </div>
              <div style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--navy)' }}>{card.value}</div>
            </Link>
          );
        })}
      </div>

      {/* Charts & Recent Orders */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 24,
        }}
      >
        {/* Order Status Breakdown Chart */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.12rem', marginBottom: 18 }}>Orders by Status</h3>
          <div style={{ display: 'grid', gap: 14 }}>
            {allStatuses.map((statusName) => {
              const count = stats.orders_by_status?.[statusName] || 0;
              const pct = Math.round((count / maxCount) * 100);
              return (
                <div key={statusName}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 5 }}>
                    <span style={{ fontWeight: 600, color: 'var(--navy)' }}>{statusName}</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-muted)' }}>{count}</span>
                  </div>
                  <div style={{ height: 10, borderRadius: 999, backgroundColor: 'var(--bg-grey)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        borderRadius: 999,
                        backgroundColor:
                          statusName === 'Cancelled'
                            ? 'var(--danger)'
                            : statusName === 'Pending'
                            ? 'var(--coral)'
                            : 'var(--primary)',
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '1.12rem', margin: 0 }}>Recent Orders</h3>
            <Link to="/admin/orders" className="btn btn-outline btn-sm">View All</Link>
          </div>

          {stats.recent_orders.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No orders placed yet.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '8px 6px' }}>Order ID</th>
                    <th style={{ padding: '8px 6px' }}>Customer</th>
                    <th style={{ padding: '8px 6px' }}>Total</th>
                    <th style={{ padding: '8px 6px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_orders.map((order) => (
                    <tr key={order.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '10px 6px', fontWeight: 700, color: 'var(--navy)' }}>{order.order_id}</td>
                      <td style={{ padding: '10px 6px' }}>{order.customer_name}</td>
                      <td style={{ padding: '10px 6px', fontWeight: 600 }}>{formatCurrency(order.total_amount)}</td>
                      <td style={{ padding: '10px 6px' }}>
                        <span className={`badge status-${order.status.split(' ')[0]}`}>{order.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
