import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { useUser } from '../context/UserContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Wishlist() {
  const { user, ready } = useUser();
  const [items, setItems] = useState(null);

  useEffect(() => {
    if (!user) return;
    api.get('/account/wishlist', 'user').then((d) => setItems(d.items)).catch(() => setItems([]));
  }, [user?.id]); // eslint-disable-line

  if (!ready) return <p className="muted center">Loading…</p>;
  if (!user) return <Navigate to="/account?next=/wishlist" replace />;

  // items removed (♥ tapped again) disappear straight away
  const shown = (items || []).filter((p) => user.wishlist.includes(p._id));

  return (
    <>
      <div className="section-head"><h2>My Wishlist</h2><span className="muted">{shown.length} items</span></div>
      {!items && <p className="muted">Loading…</p>}
      {items && shown.length === 0 && (
        <div className="empty">
          <h3>Your wishlist is empty</h3>
          <p className="muted">Tap ♡ on a product to save it here.</p>
          <Link to="/shop" className="btn">Browse products</Link>
        </div>
      )}
      <div className="grid">{shown.map((p) => <ProductCard key={p._id} p={p} />)}</div>
    </>
  );
}
