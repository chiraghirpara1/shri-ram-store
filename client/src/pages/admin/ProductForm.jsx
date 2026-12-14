import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, img } from '../../api.js';
import { CATEGORIES } from '../../config.js';

const empty = {
  name: '', brand: '', category: 'watches', description: '',
  price: '', mrp: '', stock: 1, images: [], specs: [], featured: false, active: true,
};

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [f, setF] = useState(empty);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get(`/products/admin/${id}`, true)
      .then((p) => setF({ ...empty, ...p }))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  // Shrink big phone photos before upload (max 1200px, JPEG) so pages load fast
  const shrink = async (file) => {
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.85));
      return blob && blob.size < file.size ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file;
    } catch {
      return file;
    }
  };

  const onFiles = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    setUploading(true);
    const fd = new FormData();
    for (const file of files) fd.append('images', await shrink(file));
    setUploading(true);
    setError('');
    try {
      const { urls } = await api.upload('/upload', fd);
      setF((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
    } catch (ex) {
      setError(ex.message);
    } finally {
      setUploading(false);
    }
  };

  const addUrl = () => {
    const u = prompt('Paste image link (https://...)');
    if (u && /^https?:\/\//.test(u.trim())) setF({ ...f, images: [...f.images, u.trim()] });
  };

  const removeImg = (i) => setF({ ...f, images: f.images.filter((_, x) => x !== i) });
  const makeMain = (i) => {
    const arr = [...f.images];
    const [m] = arr.splice(i, 1);
    setF({ ...f, images: [m, ...arr] });
  };

  const setSpec = (i, k, v) => setF({ ...f, specs: f.specs.map((s, x) => (x === i ? { ...s, [k]: v } : s)) });
  const addSpec = () => setF({ ...f, specs: [...f.specs, { key: '', value: '' }] });
  const delSpec = (i) => setF({ ...f, specs: f.specs.filter((_, x) => x !== i) });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      ...f,
      price: Number(f.price),
      mrp: Number(f.mrp) || 0,
      stock: Math.max(0, parseInt(f.stock) || 0),
      specs: f.specs.filter((s) => s.key.trim() && s.value.trim()),
    };
    try {
      if (id) await api.put(`/products/${id}`, payload);
      else await api.post('/products', payload, true);
      navigate('/admin/products');
    } catch (ex) {
      setError(ex.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading…</p>;

  return (
    <>
      <h2>{id ? 'Edit product' : 'Add product'}</h2>
      <form className="card form wide" onSubmit={submit}>
        <label>Product name *<input value={f.name} onChange={set('name')} required placeholder="e.g. Premium Chronograph Watch - Black" /></label>
        <div className="two">
          <label>Brand (optional)<input value={f.brand} onChange={set('brand')} /></label>
          <label>
            Category
            <select value={f.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
        </div>
        <label>Description<textarea rows={4} value={f.description} onChange={set('description')} /></label>

        <div className="three">
          <label>Selling price (₹) *<input type="number" min="0" value={f.price} onChange={set('price')} required /></label>
          <label>MRP (₹) — for “% off”<input type="number" min="0" value={f.mrp} onChange={set('mrp')} /></label>
          <label>Stock quantity<input type="number" min="0" value={f.stock} onChange={set('stock')} /></label>
        </div>

        <div>
          <b>Images</b> <span className="muted small">(first image is the main one)</span>
          <div className="imgs">
            {f.images.map((u, i) => (
              <div key={u + i} className="img-box">
                <img src={img(u)} alt="" />
                <div className="img-actions">
                  {i !== 0 && <button type="button" onClick={() => makeMain(i)}>★</button>}
                  <button type="button" onClick={() => removeImg(i)}>✕</button>
                </div>
              </div>
            ))}
            <label className="img-add">
              {uploading ? '…' : '+'}
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={onFiles} disabled={uploading} />
            </label>
          </div>
          <button type="button" className="link-btn" onClick={addUrl}>or add image by link</button>
        </div>

        <div>
          <b>Specifications</b>
          {f.specs.map((s, i) => (
            <div key={i} className="row gap spec-row">
              <input placeholder="e.g. Strap" value={s.key} onChange={(e) => setSpec(i, 'key', e.target.value)} />
              <input placeholder="e.g. Leather" value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => delSpec(i)}>✕</button>
            </div>
          ))}
          <button type="button" className="link-btn" onClick={addSpec}>+ Add specification</button>
        </div>

        <div className="row gap wrap">
          <label className="check"><input type="checkbox" checked={f.featured} onChange={set('featured')} /> Show in “Featured” on home page</label>
          <label className="check"><input type="checkbox" checked={f.active} onChange={set('active')} /> Visible on website</label>
        </div>

        {error && <p className="error">{error}</p>}
        <div className="row gap">
          <button className="btn" disabled={saving || uploading}>{saving ? 'Saving…' : 'Save product'}</button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/admin/products')}>Cancel</button>
        </div>
      </form>
    </>
  );
}
