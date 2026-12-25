import { useState } from 'react';
import AdminNavbar from '../components/AdminNavbar';
import AdminSidebar from '../components/AdminSidebar';

export default function AdminLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: 'var(--bg-grey)' }}>
      <AdminSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.45)',
            zIndex: 950,
          }}
        />
      )}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AdminNavbar onToggleSidebar={() => setMobileOpen(true)} />
        <main style={{ padding: '24px', flex: 1 }}>{children}</main>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .admin-menu-btn { display: inline-flex !important; }
          .admin-sidebar {
            position: fixed;
            top: 0;
            bottom: 0;
            left: -270px;
            z-index: 1000;
            transition: left 0.25s ease;
          }
          .admin-sidebar.open { left: 0; }
          .admin-sidebar-close { display: inline-flex !important; }
        }
      `}</style>
    </div>
  );
}
