import { useEffect, useState } from 'react';
import { api } from '../api.js';

const Stars = ({ n }) => <span className="stars">{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>;

export default function Reviews({ productId }) {
  const [data, setData] = useState({ items: [], count: 0, avg: 0 });
  const [f, setF] = useState({ orderNumber: '', phone: '', rating: 5, comment: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.get(`/reviews/product/${productId}`).then(setData).catch(() => {});
  useEffect(() => {
    load();
  }, [productId]); // eslint-disable-line

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setMsg(''); setBusy(true);
    try {
      const r = await api.post('/reviews', { productId, ...f, rating: Number(f.rating) });
      setMsg(r.message);
      setF({ orderNumber: '', phone: '', rating: 5, comment: '' });
      load();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="reviews">
      <div className="section-head">
        <h2>Customer reviews</h2>
        {data.count > 0 && <span><Stars n={Math.round(data.avg)} /> {data.avg} ({data.count})</span>}
      </div>

      {data.items.length === 0 && <p className="muted">Abhi koi review nahi hai.</p>}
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

      <form className="card form" onSubmit={submit}>
        <h3>Apna review likho</h3>
        <p className="muted small">Sirf wahi customer review de sakte hain jinka order deliver ho chuka hai.</p>
        <div className="two">
          <label>Order number<input value={f.orderNumber} onChange={set('orderNumber')} placeholder="SR1234567xx" required /></label>
          <label>Mobile number<input value={f.phone} onChange={set('phone')} inputMode="numeric" required /></label>
        </div>
        <label>Rating
          <select value={f.rating} onChange={set('rating')}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}
          </select>
        </label>
        <label>Review (optional)<textarea rows={3} maxLength={600} value={f.comment} onChange={set('comment')} /></label>
        {err && <p className="error">{err}</p>}
        {msg && <p className="success">{msg}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Bhej rahe hain…' : 'Review bhejo'}</button>
      </form>
    </section>
  );
}