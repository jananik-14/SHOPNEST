import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Minus, Plus, ShoppingCart, Star, Truck } from 'lucide-react';
import api, { formatCurrency } from '../services/api';
import { useCart } from '../context/CartContext';
import { getFallbackImage, handleImageError } from '../utils/fallbackData';
import ReviewsSection from '../components/ReviewsSection';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart, isInWishlist, toggleWishlist } = useCart();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/products/${id}/`),
      api.get(`/reviews/?product=${id}`),
    ])
      .then(([prodRes, revRes]) => {
        setProduct(prodRes.data);
        setReviews(revRes.data);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner text="Loading product details..." />;

  if (!product) {
    return (
      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>Product not found</h2>
          <Link to="/products" className="btn btn-primary">Back to Products</Link>
        </div>
      </section>
    );
  }

  const wishlisted = isInWishlist(product.id);
  const outOfStock = product.stock <= 0;
  const displayRating = product.average_rating ?? product.rating;

  return (
    <section className="section">
      <div className="container">
        <Link to="/products" className="btn btn-outline btn-sm" style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} /> Back to Products
        </Link>

        <div
          className="card"
          style={{
            padding: 28,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 36,
            alignItems: 'start',
          }}
        >
          <div style={{ borderRadius: 12, overflow: 'hidden', backgroundColor: 'var(--bg-grey)', aspectRatio: '4 / 3' }}>
            <img
              src={product.display_image || getFallbackImage('product')}
              alt={product.name}
              onError={handleImageError('product')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
              <span className="badge badge-navy">{product.category_name}</span>
              <span className={`badge ${outOfStock ? 'badge-danger' : 'badge-success'}`}>
                {outOfStock ? 'Out of Stock' : `In Stock (${product.stock} available)`}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: '0.9rem' }}>
                <Star size={15} fill="#EAB308" color="#EAB308" />
                {Number(displayRating).toFixed(1)}
                <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                  ({product.review_count || 0} review{product.review_count === 1 ? '' : 's'})
                </span>
              </span>
            </div>

            <h1 style={{ fontSize: '1.9rem', fontWeight: 800, marginBottom: 12 }}>{product.name}</h1>

            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--primary)', marginBottom: 16 }}>
              {formatCurrency(product.price)}
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.65, marginBottom: 24 }}>
              {product.description}
            </p>

            {/* Quantity Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-dark)' }}>Quantity:</span>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  border: '1.5px solid var(--border-color)',
                  borderRadius: 8,
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={{ border: 'none', background: 'var(--bg-grey)', padding: '9px 12px', cursor: 'pointer', display: 'flex' }}
                >
                  <Minus size={16} />
                </button>
                <span style={{ padding: '0 18px', fontWeight: 700 }}>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                  disabled={outOfStock || quantity >= product.stock}
                  style={{ border: 'none', background: 'var(--bg-grey)', padding: '9px 12px', cursor: 'pointer', display: 'flex' }}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
              <button
                onClick={() => addToCart({ itemType: 'product', itemId: product.id, quantity })}
                disabled={outOfStock}
                className="btn btn-primary btn-lg"
                style={{ flex: 1, minWidth: 180 }}
              >
                <ShoppingCart size={18} />
                {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`btn btn-lg ${wishlisted ? 'btn-navy' : 'btn-outline'}`}
              >
                <Heart size={18} fill={wishlisted ? '#FFFFFF' : 'none'} />
                {wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
              </button>
            </div>

            <div
              style={{
                backgroundColor: 'var(--bg-grey)',
                borderRadius: 10,
                padding: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: '0.9rem',
                color: 'var(--text-dark)',
              }}
            >
              <Truck size={18} color="var(--primary)" />
              <span>Cash on Delivery available • Free shipping on orders ₹499+</span>
            </div>
          </div>
        </div>

        <ReviewsSection
          reviews={reviews}
          averageRating={product.average_rating}
          reviewCount={product.review_count || 0}
          title="Product Customer Reviews"
        />
      </div>
    </section>
  );
}
