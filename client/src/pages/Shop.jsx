import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { CATEGORIES } from '../config.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const q = params.get('q') || '';
  const sort = params.get('sort') || 'new';
  const page = Number(params.get('page') || 1);

  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    const qs = new URLSearchParams({ sort, page, limit: 12 });
    if (category) qs.set('category', category);
    if (q) qs.set('q', q);
    api
      .get(`/products?${qs}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [category, q, sort, page]);

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  return (
    <>
      <div className="section-head">
        <h2>{q ? `Results for “${q}”` : 'All products'}</h2>
        <span className="muted">{data.total} items</span>
      </div>

      <div className="filters">
        <div className="chips">
          <button className={`chip ${!category ? 'on' : ''}`} onClick={() => set('category', '')}>All</button>
          {CATEGORIES.map((c) => (
            <button key={c.id} className={`chip ${category === c.id ? 'on' : ''}`} onClick={() => set('category', c.id)}>
              {c.label}
            </button>
          ))}
        </div>
        <select value={sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sort">
          <option value="new">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted center">Loading…</p>
      ) : data.items.length === 0 ? (
        <div className="empty"><h3>No products found</h3><p className="muted">Try another category or search.</p></div>
      ) : (
        <div className="grid">{data.items.map((p) => <ProductCard key={p._id} p={p} />)}</div>
      )}

      {data.pages > 1 && (
        <div className="pager">
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => set('page', String(page - 1))}>← Prev</button>
          <span>Page {page} of {data.pages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => set('page', String(page + 1))}>Next →</button>
        </div>
      )}
    </>
  );
}
