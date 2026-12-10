import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, img, inr } from '../../api.js';
import { categoryLabel } from '../../config.js';

export default function AdminProducts() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    api
      .get(`/products/admin/all?q=${encodeURIComponent(q)}`, true)
      .then((d) => setItems(d.items))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []); // eslint-disable-line

  const remove = async (p) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api.del(`/products/${p._id}`);
      setItems((prev) => prev.filter((x) => x._id !== p._id));
    } catch (e) {
      alert(e.message);
    }
  };

  const toggle = async (p) => {
    try {
      const updated = await api.put(`/products/${p._id}`, { active: !p.active });
      setItems((prev) => prev.map((x) => (x._id === p._id ? updated : x)));
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <>
      <div className="section-head">
        <h2>Products</h2>
        <Link to="/admin/products/new" className="btn">+ Add product</Link>
      </div>

      <form className="row gap" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input className="grow" placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn btn-ghost">Search</button>
      </form>

      {error && <p className="error">{error}</p>}
      {loading ? <p className="muted">Loading…</p> : items.length === 0 ? (
        <div className="empty"><p className="muted">No products yet. Add your first product!</p></div>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Visible</th><th></th></tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p._id}>
                  <td><img className="thumb" src={img(p.images?.[0])} alt="" /></td>
                  <td><b>{p.name}</b>{p.featured && <span className="pill confirmed ml">★ Featured</span>}</td>
                  <td>{categoryLabel(p.category)}</td>
                  <td>{inr(p.price)}</td>
                  <td>{p.stock}</td>
                  <td>
                    <button className={`switch ${p.active ? 'on' : ''}`} onClick={() => toggle(p)} aria-label="Toggle visibility" />
                  </td>
                  <td className="actions">
                    <Link to={`/admin/products/${p._id}`} className="btn btn-ghost btn-sm">Edit</Link>
                    <button className="btn btn-danger btn-sm" onClick={() => remove(p)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
