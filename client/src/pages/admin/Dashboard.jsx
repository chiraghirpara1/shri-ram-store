import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, inr } from '../../api.js';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/orders/stats', true).then(setS).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!s) return <p className="muted">Loading…</p>;

  return (
    <>
      <h2>Dashboard</h2>
      <div className="stats">
        <div className="card stat"><span>Total orders</span><b>{s.totalOrders}</b></div>
        <div className="card stat"><span>Pending orders</span><b>{s.pendingOrders}</b></div>
        <div className="card stat"><span>Revenue (excl. cancelled)</span><b>{inr(s.revenue)}</b></div>
        <div className="card stat"><span>Products</span><b>{s.totalProducts}</b></div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="section-head"><h3>Recent orders</h3><Link to="/admin/orders">All orders →</Link></div>
          {s.recent.length === 0 ? <p className="muted">No orders yet.</p> : (
            <table className="table">
              <tbody>
                {s.recent.map((o) => (
                  <tr key={o._id}>
                    <td><b>{o.orderNumber}</b><br /><span className="muted small">{o.customer.name}</span></td>
                    <td>{inr(o.total)}</td>
                    <td><span className={`pill ${o.status}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <div className="section-head"><h3>Low stock</h3><Link to="/admin/products">Products →</Link></div>
          {s.lowStock.length === 0 ? <p className="muted">All good.</p> : (
            <table className="table">
              <tbody>
                {s.lowStock.map((p) => (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td><span className={`pill ${p.stock === 0 ? 'cancelled' : 'pending'}`}>{p.stock} left</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
