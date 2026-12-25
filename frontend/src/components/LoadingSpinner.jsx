export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 16px',
        gap: 14,
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          border: '3.5px solid var(--border-color)',
          borderTopColor: 'var(--orange)',
          borderRadius: '50%',
          animation: 'spin 0.75s linear infinite',
        }}
      />
      <span style={{ color: 'var(--text-muted)', fontSize: '0.92rem', fontWeight: 500 }}>{text}</span>
    </div>
  );
}
