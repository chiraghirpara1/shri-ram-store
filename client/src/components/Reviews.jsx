import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api.js';
import { useUser } from '../context/UserContext.jsx';

const Stars = ({ n }) => <span className="stars">{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>;

export default function Reviews({ productId }) {
  const { user } = useUser();
  const location = useLocation();
  const [data, setData] = useState({ items: [], count: 0, avg: 0 });
  const [state, setState] = useState(''); // can_review | reviewed | waiting | not_bought
  const [f, setF] = useState({ rating: 5, comment: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.get(`/reviews/product/${productId}`).then(setData).catch(() => {});

  useEffect(() => {
    load();
  }, [productId]); // eslint-disable-line

  useEffect(() => {
    if (!user) {
      setState('');
      return;
    }
    api.get(`/reviews/can/${productId}`, 'user').then((r) => setState(r.state)).catch(() => {});
  }, [productId, user?.id]); // eslint-disable-line

  useEffect(() => {
    if (window.location.hash === '#reviews') {
      setTimeout(() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' }), 150);
    }
  }, [productId]);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    setBusy(true);
    try {
      const r = await api.post('/reviews', { productId, rating: Number(f.rating), comment: f.comment }, 'user');
      setMsg(r.message);
      setState('reviewed');
      setF({ rating: 5, comment: '' });
      load();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  const loginLink = `/account?next=${encodeURIComponent(location.pathname + '#reviews')}`;

  return (
    <section className="reviews" id="reviews">
      <div className="section-head">
        <h2>Customer reviews</h2>
        {data.count > 0 && <span><Stars n={Math.round(data.avg)} /> {data.avg} ({data.count})</span>}
      </div>

      {data.items.length === 0 && <p className="muted">No reviews yet.</p>}
      {data.items.map((r) => (
        <div key={r._id} className="card review">
          <div className="row between">
            <b>{r.name} <span className="pill delivered">Verified buyer</span></b>
            <Stars n={r.rating} />
          </div>
          {r.comment && <p>{r.comment}</p>}
          <span className="muted small">{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
        </div>
      ))}

      {!user && (
        <div className="card">
          <p>Please login to write a review. Only customers who bought this product and received it can review it.</p>
          <Link to={loginLink} className="btn btn-sm">Login / Register</Link>
        </div>
      )}
      {user && state === 'not_bought' && (
        <p className="muted">Only customers who bought this product and have received it can review it.</p>
      )}
      {user && state === 'waiting' && (
        <p className="muted">
          Your order has not been delivered yet. You can review this product after delivery. Check the status in <Link to="/account/orders">My Orders</Link>.
        </p>
      )}
      {user && state === 'reviewed' && (
        <p className="success">{msg || 'You have already reviewed this product. Thank you!'}</p>
      )}
      {user && state === 'can_review' && (
        <form className="card form" onSubmit={submit}>
          <h3>Write your review</h3>
          <label>Rating
            <select value={f.rating} onChange={(e) => setF({ ...f, rating: e.target.value })}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}
            </select>
          </label>
          <label>Review (optional)
            <textarea rows={3} maxLength={600} value={f.comment} onChange={(e) => setF({ ...f, comment: e.target.value })} />
          </label>
          {err && <p className="error">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Submitting…' : 'Submit review'}</button>
        </form>
      )}
    </section>
  );
}
