import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Percent,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import api from '../services/api';
import lifestyleShoppingImg from '../assets/lifestyle-shopping.jpg';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_RESTAURANTS,
  getFallbackImage,
  handleImageError,
} from '../utils/fallbackData';
import ProductCard from '../components/ProductCard';
import RestaurantCard from '../components/RestaurantCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [popularRestaurants, setPopularRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      const [catRes, prodRes, restRes] = await Promise.allSettled([
        api.get('/product-categories/'),
        api.get('/products/?featured=true'),
        api.get('/restaurants/?popular=true'),
      ]);
      if (!active) return;

      const cats =
        catRes.status === 'fulfilled' && Array.isArray(catRes.value.data) && catRes.value.data.length > 0
          ? catRes.value.data
          : FALLBACK_CATEGORIES;
      const prods =
        prodRes.status === 'fulfilled' && Array.isArray(prodRes.value.data) && prodRes.value.data.length > 0
          ? prodRes.value.data
          : FALLBACK_PRODUCTS;
      const rests =
        restRes.status === 'fulfilled' && Array.isArray(restRes.value.data) && restRes.value.data.length > 0
          ? restRes.value.data
          : FALLBACK_RESTAURANTS;

      setCategories(cats.slice(0, 6));
      setFeaturedProducts(prods.slice(0, 8));
      setPopularRestaurants(rests.slice(0, 6));
      setLoading(false);
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const trustItems = [
    { icon: ShieldCheck, title: 'Verified Marketplace', desc: 'Trusted sellers & quality products' },
    { icon: Clock, title: '30-Min Food Delivery', desc: 'Fresh meals from local kitchens' },
    { icon: Truck, title: 'Free Shipping ₹499+', desc: 'Unified cart for all items' },
    { icon: ShoppingBag, title: 'Pay on Delivery', desc: 'Convenient Cash on Delivery' },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, #FFFFFF 0%, #FAF7F1 55%, #EBF3F0 100%)',
          borderBottom: '1px solid var(--border-color)',
          padding: '54px 0 60px',
        }}
      >
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 42,
            alignItems: 'center',
          }}
        >
          <div>
            <span className="badge badge-coral" style={{ marginBottom: 16, fontSize: '0.83rem', padding: '6px 14px' }}>
              <Sparkles size={14} />
              Products &amp; Restaurant Delivery
            </span>
            <h1
              style={{
                fontSize: 'clamp(2.15rem, 4.2vw, 3.15rem)',
                fontWeight: 800,
                color: 'var(--primary)',
                marginBottom: 18,
                lineHeight: 1.13,
              }}
            >
              Everything You Need, All in One Place
            </h1>
            <p
              style={{
                fontSize: '1.08rem',
                color: 'var(--text-muted)',
                marginBottom: 30,
                maxWidth: 520,
                lineHeight: 1.65,
              }}
            >
              Shop your favourite products and order delicious food from your favourite restaurants.
            </p>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <Link to="/products" className="btn btn-primary btn-lg">
                <ShoppingBag size={18} />
                Explore Products
              </Link>
              <Link to="/restaurants" className="btn btn-outline btn-lg">
                <UtensilsCrossed size={18} />
                Explore Restaurants
              </Link>
            </div>

            <div style={{ display: 'flex', gap: 28, marginTop: 36, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.35rem', color: 'var(--primary)' }}>500+</div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Quality Products</div>
              </div>
              <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: 28 }}>
                <div style={{ fontWeight: 800, fontSize: '1.35rem', color: 'var(--primary)' }}>30 mins</div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Avg. Food Delivery</div>
              </div>
              <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: 28 }}>
                <div style={{ fontWeight: 800, fontSize: '1.35rem', color: 'var(--primary)' }}>COD Ready</div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Pay on Delivery</div>
              </div>
            </div>
          </div>

          <div style={{ position: 'relative' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 16,
              }}
            >
              <div className="card card-media" style={{ borderRadius: 18, aspectRatio: '4 / 5', boxShadow: 'var(--shadow-md)' }}>
                <img
                  src={lifestyleShoppingImg}
                  alt="Curated lifestyle shopping"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div className="card card-media" style={{ borderRadius: 18, aspectRatio: '4 / 5', marginTop: 28, boxShadow: 'var(--shadow-md)' }}>
                <img
                  src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"
                  alt="Delicious restaurant dishes"
                  onError={handleImageError('food')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Highlights Strip */}
      <section style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid var(--border-color)', padding: '22px 0' }}>
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 18,
          }}
        >
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 10,
                    backgroundColor: 'var(--teal-tint)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-dark)' }}>{item.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Categories Section */}
      <section className="section section-grey">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Shop by Category</h2>
              <p className="section-subtitle">Browse top retail categories curated for everyday living</p>
            </div>
            <Link to="/products" className="btn btn-outline btn-sm">
              All Categories <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading categories..." />
          ) : (
            <div className="grid-categories">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.id}`}
                  className="card card-hover"
                  style={{ padding: 14, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}
                >
                  <div
                    className="card-media"
                    style={{
                      width: '100%',
                      aspectRatio: '16 / 10',
                      borderRadius: 10,
                    }}
                  >
                    <img
                      src={cat.display_image || getFallbackImage('category')}
                      alt={cat.name}
                      onError={handleImageError('category')}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      loading="lazy"
                    />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-dark)' }}>{cat.name}</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="section" style={{ backgroundColor: '#FFFFFF' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">Top-rated electronics, fashion, appliances, and pantry picks</p>
            </div>
            <Link to="/products" className="btn btn-outline btn-sm">
              View All Products <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading featured products..." />
          ) : (
            <div className="grid-products">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Restaurants */}
      <section className="section section-grey">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Popular Restaurants</h2>
              <p className="section-subtitle">Order freshly prepared meals from top-rated kitchens near you</p>
            </div>
            <Link to="/restaurants" className="btn btn-outline btn-sm">
              Explore All Restaurants <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading restaurants..." />
          ) : (
            <div className="grid-restaurants">
              {popularRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Special Offers */}
      <section className="section" style={{ backgroundColor: '#FFFFFF' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Special Offers</h2>
              <p className="section-subtitle">Exclusive savings across products and restaurant deliveries</p>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: 24,
            }}
          >
            <div
              className="card"
              style={{
                background: 'linear-gradient(135deg, #397C78 0%, #23504D 100%)',
                color: '#FFFFFF',
                padding: 34,
                border: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 20,
              }}
            >
              <div>
                <span className="badge" style={{ backgroundColor: 'rgba(233, 154, 131, 0.28)', color: '#FFFFFF', marginBottom: 14 }}>
                  <Truck size={14} /> Free Delivery
                </span>
                <h3 style={{ color: '#FFFFFF', fontSize: '1.55rem', marginBottom: 10 }}>
                  Free Delivery on Orders Above ₹499
                </h3>
                <p style={{ color: '#F5F0E6', margin: 0, fontSize: '0.96rem', lineHeight: 1.6 }}>
                  Combine retail products and restaurant food items in one unified cart with zero extra shipping fee.
                </p>
              </div>
              <div>
                <Link
                  to="/products"
                  className="btn"
                  style={{ backgroundColor: '#FFFFFF', color: 'var(--primary-dark)' }}
                >
                  Start Shopping <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div
              className="card"
              style={{
                backgroundColor: 'var(--bg-champagne)',
                border: '1.5px solid var(--soft-teal)',
                padding: 34,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 20,
              }}
            >
              <div>
                <span className="badge badge-coral" style={{ marginBottom: 14 }}>
                  <Percent size={14} /> Weekend Dining
                </span>
                <h3 style={{ fontSize: '1.55rem', marginBottom: 10 }}>
                  Fresh Kitchen Specials in 30 Mins
                </h3>
                <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.96rem', lineHeight: 1.6 }}>
                  Discover woodfired pizzas, authentic North Indian curries, smash burgers, and artisanal desserts.
                </p>
              </div>
              <div>
                <Link to="/restaurants" className="btn btn-primary">
                  Browse Menus <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
