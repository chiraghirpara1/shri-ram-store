import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, inr, waLink } from '../api.js';
import { SHOP } from '../config.js';

export default function OrderSuccess() {
  const { number } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/orders/track/${number}`).then(setOrder).catch((e) => setError(e.message));
  }, [number]);

  if (error) return <div className="empty"><h3>{error}</h3><Link to="/">Go home</Link></div>;
  if (!order) return <p className="muted center">Loading…</p>;

  const lines = order.items.map((i) => `• ${i.name} × ${i.qty} = ${inr(i.price * i.qty)}`).join('\n');
  const msg = `Hi ${SHOP.name}, I placed an order.\nOrder No: ${order.orderNumber}\n${lines}\nTotal: ${inr(order.total)}`;

  return (
    <div className="card success-box">
      <div className="check">✓</div>
      <h2>Thank you! Order placed</h2>
      <p>Your order number is <b>{order.orderNumber}</b></p>
      <p className="muted">Status: <b>{order.status}</b> • Total: <b>{inr(order.total)}</b></p>
      <p className="muted">We will contact you shortly to confirm your order.</p>
      <div className="row gap wrap center-row">
        <a className="btn btn-wa" href={waLink(SHOP.whatsapp, msg)} target="_blank" rel="noreferrer">
          💬 Send order on WhatsApp
        </a>
        <Link to="/account/orders" className="btn">📦 My Orders</Link>
        <Link to="/shop" className="btn btn-ghost">Continue shopping</Link>
      </div>
    </div>
  );
}
