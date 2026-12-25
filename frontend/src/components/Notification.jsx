import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

export default function Notification() {
  const { notifications, removeNotification } = useNotification();

  if (!notifications.length) return null;

  const getIcon = (type) => {
    if (type === 'error') return <AlertCircle size={18} color="#DC2626" />;
    if (type === 'warning') return <AlertCircle size={18} color="#D97706" />;
    if (type === 'info') return <Info size={18} color="#2563EB" />;
    return <CheckCircle2 size={18} color="#16A34A" />;
  };

  const getBorder = (type) => {
    if (type === 'error') return '#FCA5A5';
    if (type === 'warning') return '#FCD34D';
    if (type === 'info') return '#93C5FD';
    return '#86EFAC';
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 84,
        right: 20,
        zIndex: 2000,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        maxWidth: 'calc(100vw - 40px)',
        width: 340,
      }}
    >
      {notifications.map((n) => (
        <div
          key={n.id}
          style={{
            background: '#FFFFFF',
            border: `1.5px solid ${getBorder(n.type)}`,
            borderRadius: 10,
            padding: '12px 14px',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem', fontWeight: 500 }}>
            {getIcon(n.type)}
            <span>{n.message}</span>
          </div>
          <button
            onClick={() => removeNotification(n.id)}
            aria-label="Close notification"
            style={{
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              padding: 2,
              display: 'flex',
            }}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
