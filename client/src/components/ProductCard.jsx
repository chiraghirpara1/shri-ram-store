import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useUser } from '../context/UserContext.jsx';
import { img, inr, discount } from '../api.js';
import { categoryLabel } from '../config.js';

export default function ProductCard({ p }) {
  const { add } = useCart();
  const { user, isWished, toggleWish } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const off = discount(p);
  const out = p.stock <= 0;
  const wished = isWished(p._id);

  const wish = async () => {
    if (!user) {
      navigate(`/account?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    try {
      await toggleWish(p._id);
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="card product-card">
      <button
        className={`wish ${wished ? 'on' : ''}`}
        onClick={wish}
        aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        {wished ? '♥' : '♡'}
      </button>
      <Link to={`/product/${p.slug}`} className="pc-img">
        <img src={img(p.images?.[0])} alt={p.name} loading="lazy" />
        {off > 0 && !out && <span className="tag tag-off">{off}% OFF</span>}
        {out && <span className="tag tag-out">Out of stock</span>}
      </Link>
      <div className="pc-body">
        <span className="muted small">{p.brand || categoryLabel(p.category)}</span>
        <Link to={`/product/${p.slug}`} className="pc-name">{p.name}</Link>
        <div className="price-row">
          <b className="price">{inr(p.price)}</b>
          {p.mrp > p.price && <s className="mrp">{inr(p.mrp)}</s>}
        </div>
        <button className="btn btn-sm" disabled={out} onClick={() => add(p, 1)}>
          {out ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
    </div>
  );
}
