import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../services/api';

export default function Wishlist() {
  const { wishlist, toggleWishlist, moveWishlistToCart } = useCart();

  return (
    <section className="section section-grey" style={{ minHeight: '75vh' }}>
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">My Wishlist</h1>
            <p className="section-subtitle">{wishlist.length} saved product(s)</p>
          </div>
        </div>

        {wishlist.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center' }}>
            <Heart size={48} color="var(--orange)" style={{ margin: '0 auto 14px' }} />
            <h3 style={{ marginBottom: 8 }}>Your wishlist is empty</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
              Tap the heart icon on any product to save it for later.
            </p>
            <Link to="/products" className="btn btn-primary">Browse Products</Link>
          </div>
        ) : (
          <div className="grid-products">
            {wishlist.map((entry) => {
              const p = entry.product_detail;
              if (!p) return null;
              return (
                <div key={entry.id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
                  <Link to={`/products/${p.id}`} style={{ aspectRatio: '4 / 3', overflow: 'hidden', backgroundColor: 'var(--bg-grey)' }}>
                    <img src={p.display_image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </Link>
                  <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <span className="badge badge-navy" style={{ alignSelf: 'flex-start', marginBottom: 8 }}>
                      {p.category_name}
                    </span>
                    <Link to={`/products/${p.id}`} style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: 8 }}>
                      {p.name}
                    </Link>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--navy)', marginBottom: 14 }}>
                      {formatCurrency(p.price)}
                    </div>
                    <div style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => moveWishlistToCart(p.id)}
                        disabled={p.stock <= 0}
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                      >
                        <ShoppingCart size={14} /> Move to Cart
                      </button>
                      <button
                        onClick={() => toggleWishlist(p.id)}
                        className="btn btn-outline btn-sm"
                        aria-label="Remove from wishlist"
                        style={{ color: 'var(--danger)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
