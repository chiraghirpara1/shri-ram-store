import { Link } from 'react-router-dom';
import { SHOP } from '../config.js';
import { waLink } from '../api.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>{SHOP.name}</h3>
          <p className="muted">{SHOP.tagline}</p>
          {SHOP.address && <p className="muted">{SHOP.address}</p>}
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/shop">All Products</Link>
          <Link to="/shop?category=watches">Watches</Link>
          <Link to="/shop?category=electronics">Electronics</Link>
          <Link to="/shop?category=mobile-accessories">Mobile Accessories</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <a href={`tel:+${SHOP.whatsapp}`}>📞 {SHOP.phoneDisplay}</a>
          <a href={waLink(SHOP.whatsapp, 'Hi')} target="_blank" rel="noreferrer">💬 WhatsApp us</a>
        </div>
      </div>
      <div className="container copy">
        © {new Date().getFullYear()} {SHOP.name}. All rights reserved.
      </div>
    </footer>
  );
}
