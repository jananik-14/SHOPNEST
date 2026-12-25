export const BRAND_CONFIG = {
  name: 'SHOPNEST',
  tagline: 'Products & Restaurants',
  contactPhone: '+91 80 4123 9000',
  whatsappNumber: '918041239000',
  supportEmail: 'support@shopnest.com',
  address: 'Erode, Tamil Nadu, India',
};

export default function Logo({ light = false, size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 34 : size === 'lg' ? 46 : 40;
  const textSize = size === 'sm' ? '1.15rem' : size === 'lg' ? '1.65rem' : '1.4rem';

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 11 }}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          flexShrink: 0,
          filter: 'drop-shadow(0 4px 10px rgba(57, 124, 120, 0.22))',
        }}
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill={light ? '#FFFFFF' : '#397C78'}
        />
        <path
          d="M22 25V20C22 14.4772 26.4772 10 32 10C37.5228 10 42 14.4772 42 20V25"
          stroke={light ? '#397C78' : '#F5F0E6'}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M16 24C16 22.8954 16.8954 22 18 22H46C47.1046 22 48 22.8954 48 24L50.5 48C50.7761 50.6508 48.6987 53 46.0332 53H17.9668C15.3013 53 13.2239 50.6508 13.5 48L16 24Z"
          fill={light ? '#397C78' : '#FFFFFF'}
        />
        <path
          d="M23 34C25.5 38.5 38.5 38.5 41 34"
          stroke={light ? '#FFFFFF' : '#397C78'}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="32" cy="43.5" r="3" fill="#E99A83" />
      </svg>

      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
        <span
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 800,
            fontSize: textSize,
            letterSpacing: '0.03em',
            color: light ? '#FFFFFF' : 'var(--primary)',
          }}
        >
          {BRAND_CONFIG.name}
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: light ? '#A9C9BE' : 'var(--text-muted)',
              marginTop: 2,
            }}
          >
            {BRAND_CONFIG.tagline}
          </span>
        )}
      </span>
    </span>
  );
}
