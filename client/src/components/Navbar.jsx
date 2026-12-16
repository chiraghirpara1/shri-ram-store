import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useUser } from '../context/UserContext.jsx';
import { SHOP, CATEGORIES } from '../config.js';

export default function Navbar() {
  const { count } = useCart();
  const { user, logout } = useUser();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
  };

  const wishCount = user?.wishlist?.length || 0;
  const firstName = user?.name?.split(' ')[0];

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">◷</span>
          <span>{SHOP.name}</span>
        </Link>

        <form className="nav-search" onSubmit={search}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search watches, earbuds, chargers..."
            aria-label="Search products"
          />
          <button type="submit">Search</button>
        </form>

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/shop" end onClick={() => setOpen(false)}>All Products</NavLink>
          {CATEGORIES.slice(0, 3).map((c) => (
            <NavLink key={c.id} to={`/shop?category=${c.id}`} onClick={() => setOpen(false)}>
              {c.label}
            </NavLink>
          ))}
          {user && (
            <>
              <NavLink to="/account/orders" className="only-mobile" onClick={() => setOpen(false)}>My Orders</NavLink>
              <button className="link-btn only-mobile" onClick={() => { logout(); setOpen(false); navigate('/'); }}>
                Logout
              </button>
            </>
          )}
        </nav>

        <div className="nav-actions">
          <Link to="/wishlist" className="cart-btn" aria-label="Wishlist">
            ♥ <span>Wishlist</span>
            {wishCount > 0 && <b className="badge">{wishCount}</b>}
          </Link>
          {user ? (
            <Link to="/account/orders" className="cart-btn" aria-label="My account">
              👤 <span>{firstName}</span>
            </Link>
          ) : (
            <Link to="/account" className="cart-btn" aria-label="Login">
              👤 <span>Login</span>
            </Link>
          )}
          <Link to="/cart" className="cart-btn" aria-label="Cart">
            🛒 <span>Cart</span>
            {count > 0 && <b className="badge">{count}</b>}
          </Link>
          <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        </div>
      </div>
    </header>
  );
}
