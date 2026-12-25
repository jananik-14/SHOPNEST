import { useState } from 'react';
import { Star, X } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useNotification } from '../context/NotificationContext';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export default function ReviewModal({ item, onClose, onSaved }) {
  const { notify } = useNotification();
  const existingReview = item?.review || null;
  const isEdit = Boolean(existingReview);

  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState(existingReview?.comment || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (rating < 1 || rating > 5) {
      setError('Please select a star rating from 1 to 5.');
      return;
    }

    setSubmitting(true);
    try {
      let res;
      if (isEdit) {
        res = await api.patch(`/reviews/${existingReview.id}/`, {
          rating,
          comment: comment.trim(),
        });
        notify('Review updated successfully!', 'success');
      } else {
        res = await api.post('/reviews/', {
          order_item_id: item.id,
          rating,
          comment: comment.trim(),
        });
        notify('Thank you! Your review has been submitted.', 'success');
      }
      onSaved(item.id, res.data);
      onClose();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Could not submit review.');
      setError(msg);
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const activeStar = hoverRating || rating;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(36, 40, 32, 0.55)',
        zIndex: 1600,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        className="card"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: 480,
          width: '100%',
          padding: 26,
          animation: 'modalIn 0.2s ease',
          borderTop: '4px solid var(--primary)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: '1.25rem' }}>
            {isEdit ? 'Edit Your Review' : 'Rate & Review'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        <div
          style={{
            backgroundColor: 'var(--bg-champagne)',
            padding: '10px 14px',
            borderRadius: 10,
            marginBottom: 18,
            fontSize: '0.92rem',
          }}
        >
          <div style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{item.item_name}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {item.item_type === 'food' ? `Restaurant: ${item.restaurant_name}` : 'Retail Product'}
          </div>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: 'var(--danger-soft)',
              color: 'var(--danger)',
              padding: '10px 12px',
              borderRadius: 8,
              fontSize: '0.88rem',
              marginBottom: 14,
              fontWeight: 500,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Select Rating (1 to 5 Stars) *</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    padding: 4,
                    display: 'inline-flex',
                    transition: 'transform 0.15s ease',
                    transform: activeStar >= star ? 'scale(1.1)' : 'scale(1)',
                  }}
                >
                  <Star
                    size={28}
                    fill={activeStar >= star ? '#EAB308' : 'none'}
                    color={activeStar >= star ? '#EAB308' : '#CBD5E1'}
                  />
                </button>
              ))}
              {activeStar > 0 && (
                <span className="badge badge-navy" style={{ marginLeft: 8 }}>
                  {RATING_LABELS[activeStar]}
                </span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="review-comment">Your Review</label>
            <textarea
              id="review-comment"
              rows={4}
              className="form-control"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with quality, taste, or delivery..."
            />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} className="btn btn-outline">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? 'Submitting...' : isEdit ? 'Update Review' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
