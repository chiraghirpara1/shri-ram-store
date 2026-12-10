import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';
import { SHOP } from '../config.js';

function ChangePassword({ onClose }) {
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await api.post('/auth/change-password', { currentPassword: cur, newPassword: next }, true);
      setMsg('Password updated');
      setCur('');
      setNext('');
    } catch (ex) {
      setErr(ex.message);
    }
  };

  return (
    <div className="modal-bg" onClick={onClose}>
      <form className="modal card" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3>Change password</h3>
        <label>Current password<input type="password" value={cur} onChange={(e) => setCur(e.target.value)} required /></label>
        <label>New password (min 6 characters)<input type="password" value={next} onChange={(e) => setNext(e.target.value)} minLength={6} required /></label>
        {err && <p className="error">{err}</p>}
        {msg && <p className="success">{msg}</p>}
        <div className="row gap">
          <button className="btn">Update</button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </form>
    </div>
  );
}

export default function AdminLayout() {
  const { logout, email } = useAuth();
  const navigate = useNavigate();
  const [pw, setPw] = useState(false);
  const [menu, setMenu] = useState(false);

  const out = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="admin">
      <aside className={`sidebar ${menu ? 'open' : ''}`}>
        <div className="side-brand">◷ {SHOP.name}<small>Admin Panel</small></div>
        <nav onClick={() => setMenu(false)}>
          <NavLink to="/admin" end>📊 Dashboard</NavLink>
          <NavLink to="/admin/products">📦 Products</NavLink>
          <NavLink to="/admin/orders">🧾 Orders</NavLink>
          <Link to="/" target="_blank">🌐 View website</Link>
        </nav>
        <div className="side-foot">
          <small className="muted">{email}</small>
          <button className="btn btn-ghost btn-sm" onClick={() => setPw(true)}>Change password</button>
          <button className="btn btn-sm" onClick={out}>Logout</button>
        </div>
      </aside>
      <section className="admin-main">
        <div className="admin-top">
          <button className="burger show" onClick={() => setMenu(!menu)}>☰</button>
          <b>{SHOP.name} — Admin</b>
        </div>
        <Outlet />
      </section>
      {pw && <ChangePassword onClose={() => setPw(false)} />}
    </div>
  );
}
