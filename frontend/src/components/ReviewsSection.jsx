import { MessageSquare, Star } from 'lucide-react';

export default function ReviewsSection({ reviews = [], averageRating = null, reviewCount = 0, title = 'Customer Reviews' }) {
  return (
    <div className="card" style={{ padding: 28, marginTop: 28 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: 16,
          marginBottom: 20,
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageSquare size={20} color="var(--primary)" />
            {title}
          </h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            {reviewCount > 0
              ? `${reviewCount} verified customer review${reviewCount === 1 ? '' : 's'}`
              : 'No customer reviews yet'}
          </p>
        </div>

        {reviewCount > 0 && averageRating !== null && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              backgroundColor: 'var(--bg-champagne)',
              padding: '8px 16px',
              borderRadius: 12,
              border: '1px solid var(--border-color)',
            }}
          >
            <Star size={20} fill="#EAB308" color="#EAB308" />
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>
              {Number(averageRating).toFixed(1)}
            </span>
            <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>/ 5.0</span>
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text-muted)' }}>
          Be the first to review this after your order is delivered!
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {reviews.map((rev) => (
            <div
              key={rev.id}
              style={{
                padding: 16,
                borderRadius: 12,
                backgroundColor: 'var(--bg-champagne-soft)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      backgroundColor: 'var(--teal-tint)',
                      color: 'var(--primary)',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {(rev.user_name || 'C')[0].toUpperCase()}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-dark)' }}>
                      {rev.user_name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {new Date(rev.created_at).toLocaleDateString()}
                      {rev.item_name && rev.item_type === 'food' ? ` • Ordered: ${rev.item_name}` : ''}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={15}
                      fill={s <= rev.rating ? '#EAB308' : 'none'}
                      color={s <= rev.rating ? '#EAB308' : '#CBD5E1'}
                    />
                  ))}
                </div>
              </div>

              {rev.comment && (
                <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-dark)', lineHeight: 1.55 }}>
                  {rev.comment}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
