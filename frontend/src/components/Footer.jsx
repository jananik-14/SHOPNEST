import { Link } from 'react-router-dom';
import { Globe, Mail, MapPin, MessageCircle, Phone, Share2 } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';
import Logo, { BRAND_CONFIG } from './Logo';

export default function Footer() {
  const { notify } = useNotification();

  const iconBtnStyle = {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
    border: '1px solid rgba(255,255,255,0.18)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#FFFFFF',
    cursor: 'pointer',
    transition: 'var(--transition)',
  };

  const copyFallback = async (url) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      notify('Website link copied to clipboard!', 'success');
    } catch {
      notify('Could not copy link. Please copy the URL from your browser.', 'error');
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.origin;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${BRAND_CONFIG.name} — ${BRAND_CONFIG.tagline}`,
          text: 'Shop quality products and order delicious food on SHOPNEST!',
          url: shareUrl,
        });
        notify('Thanks for sharing SHOPNEST!', 'success');
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        await copyFallback(shareUrl);
      }
    } else {
      await copyFallback(shareUrl);
    }
  };

  const whatsappUrl = `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${BRAND_CONFIG.name} Support, I need assistance.`
  )}`;

  return (
    <footer style={{ backgroundColor: 'var(--primary)', color: '#F5F0E6', marginTop: 48 }}>
      <div className="container" style={{ padding: '48px 20px 32px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 32,
          }}
        >
          <div>
            <Logo light />
            <p style={{ color: '#F5F0E6', fontSize: '0.9rem', marginTop: 14, lineHeight: 1.6 }}>
              Your unified marketplace for everyday retail products and fresh restaurant meals — delivered fast to your doorstep.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <Link
                to="/"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Visit SHOPNEST Homepage"
                title="Visit SHOPNEST Homepage"
                style={iconBtnStyle}
              >
                <Globe size={17} />
              </Link>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share SHOPNEST website"
                title="Share SHOPNEST"
                style={iconBtnStyle}
              >
                <Share2 size={17} />
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => notify('Opening WhatsApp support chat...', 'info')}
                aria-label="Message SHOPNEST on WhatsApp"
                title="Chat on WhatsApp"
                style={iconBtnStyle}
              >
                <MessageCircle size={17} />
              </a>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1rem', marginBottom: 14 }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10, fontSize: '0.9rem' }}>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">Explore Products</Link></li>
              <li><Link to="/restaurants">Explore Restaurants</Link></li>
              <li><Link to="/cart">My Cart</Link></li>
              <li><Link to="/orders">My Orders</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1rem', marginBottom: 14 }}>Customer Support</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10, fontSize: '0.9rem', color: '#F5F0E6' }}>
              <li><Link to="/profile">Account &amp; Profile</Link></li>
              <li><Link to="/wishlist">Saved Wishlist</Link></li>
              <li><a href="#about" onClick={(e) => { e.preventDefault(); notify('SHOPNEST — Unified Products & Restaurants Marketplace.', 'info'); }}>About Us</a></li>
              <li><a href="#privacy" onClick={(e) => { e.preventDefault(); notify('Your account and order data is stored securely in MySQL.', 'info'); }}>Privacy Policy</a></li>
              <li><a href="#terms" onClick={(e) => { e.preventDefault(); notify('All orders support Cash on Delivery / Payment on Delivery.', 'info'); }}>Terms &amp; Conditions</a></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1rem', marginBottom: 14 }}>Contact Us</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12, fontSize: '0.9rem', color: '#F5F0E6' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={16} color="#FFFFFF" />
                <span>{BRAND_CONFIG.address}</span>
              </li>
              <li>
                <a href={`tel:${BRAND_CONFIG.contactPhone.replace(/\s+/g, '')}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={16} color="#FFFFFF" />
                  <span>{BRAND_CONFIG.contactPhone}</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${BRAND_CONFIG.supportEmail}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Mail size={16} color="#FFFFFF" />
                  <span>{BRAND_CONFIG.supportEmail}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.2)',
            marginTop: 36,
            paddingTop: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.86rem',
            color: '#F5F0E6',
          }}
        >
          <span>© {new Date().getFullYear()} {BRAND_CONFIG.name}. All rights reserved.</span>
          <span>SHOPNEST | Your Everyday Shopping Destination</span>
        </div>
      </div>
    </footer>
  );
}
