import { useEffect, useState } from 'react';
import { api, inr, waLink } from '../../api.js';
import { ORDER_STATUSES, NEXT_STATUS, SHOP } from '../../config.js';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (status) qs.set('status', status);
    if (q) qs.set('q', q);
    api.get(`/orders?${qs}`, true)
      .then(setOrders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(load, [status]); // eslint-disable-line

  const changeStatus = async (o, s) => {
    try {
      const updated = await api.patch(`/orders/${o._id}/status`, { status: s });
      setOrders((prev) => prev.map((x) => (x._id === o._id ? updated : x)));
    } catch (e) {
      alert(e.message);
    }
  };

  const remove = async (o) => {
    if (!confirm(`Delete order ${o.orderNumber}?`)) return;
    try {
      await api.del(`/orders/${o._id}`);
      setOrders((prev) => prev.filter((x) => x._id !== o._id));
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <>
      <h2>Orders</h2>
      <form className="row gap wrap" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input className="grow" placeholder="Search order no, name or phone…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn btn-ghost">Search</button>
      </form>

      {error && <p className="error">{error}</p>}
      {loading ? <p className="muted">Loading…</p> : orders.length === 0 ? (
        <div className="empty"><p className="muted">No orders found.</p></div>
      ) : (
        <div className="orders">
          {orders.map((o) => {
            const isOpen = open === o._id;
            const phone = `91${o.customer.phone}`;
            return (
              <div key={o._id} className="card order">
                <div className="order-head" onClick={() => setOpen(isOpen ? null : o._id)}>
                  <div>
                    <b>{o.orderNumber}</b>
                    <div className="muted small">{new Date(o.createdAt).toLocaleString('en-IN')}</div>
                  </div>
                  <div>{o.customer.name}<div className="muted small">{o.customer.phone}</div></div>
                  <b>{inr(o.total)}</b>
                  <span className={`pill ${o.status}`}>{o.status}</span>
                </div>

                {isOpen && (
                  <div className="order-body">
                    <table className="table">
                      <tbody>
                        {o.items.map((i, idx) => (
                          <tr key={idx}><td>{i.name}</td><td>× {i.qty}</td><td>{inr(i.price * i.qty)}</td></tr>
                        ))}
                      </tbody>
                    </table>
                    <p><b>Address:</b> {o.customer.address}{o.customer.city && `, ${o.customer.city}`}{o.customer.pincode && ` - ${o.customer.pincode}`}</p>
                    <p><b>Payment:</b> {o.paymentMethod}</p>
                    {o.note && <p><b>Note:</b> {o.note}</p>}
                    <div className="row gap wrap">
                      {NEXT_STATUS[o.status].length === 0 ? (
                        <span className={`pill ${o.status}`}>Final: {o.status}</span>
                      ) : (
                        <select value={o.status} onChange={(e) => changeStatus(o, e.target.value)}>
                          <option value={o.status}>{o.status} (current)</option>
                          {NEXT_STATUS[o.status].map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      )}
                      <a className="btn btn-wa btn-sm" target="_blank" rel="noreferrer"
                        href={waLink(phone, `Hi ${o.customer.name}, this is ${SHOP.name}. Regarding your order ${o.orderNumber} (${inr(o.total)}).`)}>
                        💬 WhatsApp customer
                      </a>
                      <a className="btn btn-ghost btn-sm" href={`tel:+${phone}`}>📞 Call</a>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(o)}>Delete</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
