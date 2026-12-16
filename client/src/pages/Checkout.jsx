import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useUser } from '../context/UserContext.jsx';
import { api, inr } from '../api.js';
import { PAYMENT_LABELS } from '../config.js';

export default function Checkout() {
  const { items, total, clear } = useCart();
  const { user, ready } = useUser();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', address: '', city: '', pincode: '', note: '' });
  const [payment, setPayment] = useState('COD');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name, phone: f.phone || user.phone }));
  }, [user?.id]); // eslint-disable-line

  if (items.length === 0) {
    return (
      <div className="empty">
        <h2>Your cart is empty</h2>
        <Link to="/shop" className="btn">Continue shopping</Link>
      </div>
    );
  }

  if (!ready) return <p className="muted center">Loading…</p>;

  if (!user) {
    return (
      <div className="empty">
        <h2>Please login to place your order</h2>
        <p className="muted">Login to track your order status and write a review after delivery.</p>
        <Link to="/account?next=/checkout" className="btn">Login / Register</Link>
      </div>
    );
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.post(
        '/orders',
        {
          customer: {
            name: form.name,
            phone: form.phone,
            address: form.address,
            city: form.city,
            pincode: form.pincode,
          },
          items: items.map((i) => ({ productId: i.id, qty: i.qty })),
          paymentMethod: payment,
          note: form.note,
        },
        'user'
      );
      clear();
      navigate(`/order/${res.orderNumber}`);
    } catch (ex) {
      setError(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h2>Checkout</h2>
      <form className="cart" onSubmit={submit}>
        <div className="card form">
          <h3>Delivery details</h3>
          <label>Full name<input value={form.name} onChange={set('name')} required /></label>
          <label>
            Mobile number
            <input value={form.phone} onChange={set('phone')} inputMode="numeric" maxLength={14} placeholder="10-digit mobile number" required />
          </label>
          <label>Address<textarea rows={3} value={form.address} onChange={set('address')} required /></label>
          <div className="two">
            <label>City<input value={form.city} onChange={set('city')} /></label>
            <label>Pincode<input value={form.pincode} onChange={set('pincode')} inputMode="numeric" maxLength={6} /></label>
          </div>
          <label>Note (optional)<input value={form.note} onChange={set('note')} /></label>

          <h3>Payment</h3>
          {Object.entries(PAYMENT_LABELS).map(([k, label]) => (
            <label key={k} className="radio">
              <input type="radio" name="pay" checked={payment === k} onChange={() => setPayment(k)} /> {label}
            </label>
          ))}
        </div>

        <aside className="card summary">
          <h3>Your order</h3>
          {items.map((i) => (
            <div key={i.id} className="row between small">
              <span>{i.name} × {i.qty}</span>
              <b>{inr(i.price * i.qty)}</b>
            </div>
          ))}
          <hr />
          <div className="row between big"><span>Total</span><b>{inr(total)}</b></div>
          {error && <p className="error">{error}</p>}
          <button className="btn block" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
          <p className="muted small">We will call / WhatsApp you to confirm the order and delivery charges.</p>
        </aside>
      </form>
    </>
  );
}
