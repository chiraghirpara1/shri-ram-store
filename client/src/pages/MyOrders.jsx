import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api, img, inr } from '../api.js';
import { useUser } from '../context/UserContext.jsx';
import { PAYMENT_LABELS } from '../config.js';

const STEPS = ['pending', 'confirmed', 'shipped', 'delivered'];
const LABEL = { pending: 'Order placed', confirmed: 'Confirmed', shipped: 'Shipped', delivered: 'Delivered' };

function Tracker({ status }) {
  if (status === 'cancelled') return <p className="error">❌ This order was cancelled</p>;
  const idx = STEPS.indexOf(status);
  return (
    <div className="tracker">
      {STEPS.map((s, i) => (
        <div key={s} className={`step ${i <= idx ? 'done' : ''}`}>
          <span className="dot">{i <= idx ? '✓' : i + 1}</span>
          <small>{LABEL[s]}</small>
        </div>
      ))}
    </div>
  );
}

export default function MyOrders() {
  const { user, ready, logout } = useUser();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    api.get('/account/orders', 'user').then(setOrders).catch((e) => setError(e.message));
  };

  useEffect(() => {
    if (user) load();
  }, [user?.id]); // eslint-disable-line

  if (!ready) return <p className="muted center">Loading…</p>;
  if (!user) return <Navigate to="/account?next=/account/orders" replace />;

  return (
    <>
      <div className="section-head">
        <div>
          <h2>My Orders</h2>
          <span className="muted small">{user.name} • {user.phone}</span>
        </div>
        <div className="row gap">
          <button className="btn btn-ghost btn-sm" onClick={load}>↻ Refresh</button>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Logout</button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {!orders && !error && <p className="muted">Loading…</p>}
      {orders && orders.length === 0 && (
        <div className="empty">
          <h3>No orders yet</h3>
          <Link to="/shop" className="btn">Start shopping</Link>
        </div>
      )}

      <div className="orders">
        {orders?.map((o) => (
          <div key={o._id} className="card my-order">
            <div className="row between wrap">
              <div>
                <b>{o.orderNumber}</b>
                <div className="muted small">{new Date(o.createdAt).toLocaleString('en-IN')}</div>
              </div>
              <div className="row gap">
                <b>{inr(o.total)}</b>
                <span className={`pill ${o.status}`}>{o.status}</span>
              </div>
            </div>

            <Tracker status={o.status} />

            {o.items.map((i, idx) => (
              <div key={idx} className="oi">
                <img src={img(i.image)} alt="" />
                <div className="grow">
                  <Link to={`/product/${i.product}`} className="pc-name">{i.name}</Link>
                  <div className="muted small">{inr(i.price)} × {i.qty}</div>
                </div>
                {o.status === 'delivered' &&
                  (i.reviewed ? (
                    <span className="success small">✓ Reviewed</span>
                  ) : (
                    <Link to={`/product/${i.product}#reviews`} className="btn btn-sm">⭐ Write a review</Link>
                  ))}
              </div>
            ))}

            <p className="muted small">
              {o.customer.address}{o.customer.city && `, ${o.customer.city}`}{o.customer.pincode && ` - ${o.customer.pincode}`}
              {' • '}{PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
