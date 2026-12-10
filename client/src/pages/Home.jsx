import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, waLink } from '../api.js';
import { SHOP, CATEGORIES } from '../config.js';
import ProductCard from '../components/ProductCard.jsx';

const ICONS = { watches: '⌚', electronics: '🎧', 'mobile-accessories': '🔌', other: '🛍️' };

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/products?featured=true&limit=8'), api.get('/products?limit=8')])
      .then(([f, l]) => {
        setFeatured(f.items);
        setLatest(l.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">Premium look • Pocket-friendly price</span>
          <h1>Watches &amp; Electronics<br />you will love to own.</h1>
          <p className="muted">
            {SHOP.name} now online. Order from home — pay on delivery, or chat with us on WhatsApp.
          </p>
          <div className="row gap wrap">
            <Link to="/shop?category=watches" className="btn">Shop Watches</Link>
            <a
              className="btn btn-ghost"
              href={waLink(SHOP.whatsapp, `Hi ${SHOP.name}, I want to order.`)}
              target="_blank"
              rel="noreferrer"
            >
              💬 Order on WhatsApp
            </a>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">⌚</div>
      </section>

      <section className="cats">
        {CATEGORIES.map((c) => (
          <Link key={c.id} to={`/shop?category=${c.id}`} className="cat card">
            <span>{ICONS[c.id]}</span>
            <b>{c.label}</b>
          </Link>
        ))}
      </section>

      {loading && <p className="muted center">Loading products…</p>}

      {featured.length > 0 && (
        <section>
          <div className="section-head">
            <h2>Featured</h2>
            <Link to="/shop">View all →</Link>
          </div>
          <div className="grid">{featured.map((p) => <ProductCard key={p._id} p={p} />)}</div>
        </section>
      )}

      {latest.length > 0 && (
        <section>
          <div className="section-head">
            <h2>New arrivals</h2>
            <Link to="/shop">View all →</Link>
          </div>
          <div className="grid">{latest.map((p) => <ProductCard key={p._id} p={p} />)}</div>
        </section>
      )}

      <section className="perks">
        <div className="card"><b>🚚 Fast delivery</b><span className="muted">We confirm your order on call / WhatsApp.</span></div>
        <div className="card"><b>💵 Cash on delivery</b><span className="muted">Pay when you receive your order.</span></div>
        <div className="card"><b>🏪 Trusted local shop</b><span className="muted">Visit us or order online — your choice.</span></div>
      </section>
    </>
  );
}
