import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, img, inr, discount, waLink } from '../api.js';
import { SHOP, categoryLabel } from '../config.js';
import { useCart } from '../context/CartContext.jsx';
import { useUser } from '../context/UserContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Reviews from '../components/Reviews.jsx';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { user, isWished, toggleWish } = useUser();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setData(null);
    setError('');
    setActive(0);
    setQty(1);
    api.get(`/products/${slug}`).then(setData).catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <div className="empty"><h3>{error}</h3><Link to="/shop">Back to shop</Link></div>;
  if (!data) return <p className="muted center">Loading…</p>;

  const { product: p, related } = data;
  const off = discount(p);
  const out = p.stock <= 0;
  const images = p.images?.length ? p.images : [''];
  const wished = isWished(p._id);
  const wish = async () => {
    if (!user) return navigate(`/account?next=${encodeURIComponent('/product/' + slug)}`);
    try {
      await toggleWish(p._id);
    } catch (e) {
      alert(e.message);
    }
  };

  const addToCart = () => {
    add(p, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };
  const buyNow = () => {
    add(p, qty);
    navigate('/checkout');
  };
  const message = `Hi ${SHOP.name}, I want to order:\n${p.name}\nPrice: ${inr(p.price)}\nQty: ${qty}\n${window.location.href}`;

  return (
    <>
      <p className="crumbs">
        <Link to="/">Home</Link> / <Link to={`/shop?category=${p.category}`}>{categoryLabel(p.category)}</Link> / {p.name}
      </p>

      <div className="detail">
        <div className="gallery">
          <div className="gallery-main"><img src={img(images[active])} alt={p.name} /></div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((src, i) => (
                <button key={i} className={i === active ? 'on' : ''} onClick={() => setActive(i)}>
                  <img src={img(src)} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="info">
          {p.brand && <span className="eyebrow">{p.brand}</span>}
          <h1>{p.name}</h1>
          <div className="price-row big">
            <b className="price">{inr(p.price)}</b>
            {p.mrp > p.price && <s className="mrp">{inr(p.mrp)}</s>}
            {off > 0 && <span className="tag tag-off static">{off}% OFF</span>}
          </div>
          <p className={out ? 'error' : p.stock <= 5 ? 'warn' : 'success'}>
            {out ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left!` : 'In stock'}
          </p>

          {p.description && <p className="desc">{p.description}</p>}

          {p.specs?.length > 0 && (
            <table className="specs">
              <tbody>
                {p.specs.map((s, i) => (
                  <tr key={i}><th>{s.key}</th><td>{s.value}</td></tr>
                ))}
              </tbody>
            </table>
          )}

          {!out && (
            <div className="row gap wrap buy">
              <div className="qty">
                <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(Math.min(p.stock, qty + 1))}>+</button>
              </div>
              <button className="btn" onClick={addToCart}>{added ? '✓ Added' : 'Add to cart'}</button>
              <button className="btn btn-gold" onClick={buyNow}>Buy now</button>
            </div>
          )}

          <div className="row gap wrap">
            <button className="btn btn-ghost" onClick={wish}>
              {wished ? '♥ In wishlist' : '♡ Add to wishlist'}
            </button>
            <a className="btn btn-wa" href={waLink(SHOP.whatsapp, message)} target="_blank" rel="noreferrer">
              💬 Order on WhatsApp
            </a>
          </div>
        </div>
      </div>

      <Reviews productId={p._id} />

      {related.length > 0 && (
        <section>
          <div className="section-head"><h2>You may also like</h2></div>
          <div className="grid">{related.map((r) => <ProductCard key={r._id} p={r} />)}</div>
        </section>
      )}
    </>
  );
}
