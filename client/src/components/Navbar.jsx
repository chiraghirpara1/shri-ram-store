import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { SHOP, CATEGORIES } from '../config.js';

export default function Navbar() {
  const { count } = useCart();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
  };

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">◷</span>
          <span>
            {SHOP.name}
          </span>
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
        </nav>

        <Link to="/cart" className="cart-btn" aria-label="Cart">
          🛒 <span>Cart</span>
          {count > 0 && <b className="badge">{count}</b>}
        </Link>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
    </header>
  );
}
