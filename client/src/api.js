const BASE = import.meta.env.VITE_API_URL || '';

export const getToken = () => localStorage.getItem('admin_token');
export const getUserToken = () => localStorage.getItem('user_token');

// auth: false = public, true = admin token, 'user' = customer token
async function request(path, { method = 'GET', body, auth = false, form = false } = {}) {
  const headers = {};
  if (auth === 'user') {
    const t = getUserToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  } else if (auth) {
    headers.Authorization = `Bearer ${getToken()}`;
  }
  if (body && !form) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers,
      body: form ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Please check your connection.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && auth) {
      if (auth === 'user') {
        localStorage.removeItem('user_token');
        window.dispatchEvent(new Event('user-logout'));
      } else {
        localStorage.removeItem('admin_token');
        window.dispatchEvent(new Event('admin-logout'));
      }
    }
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

export const api = {
  get: (p, auth = false) => request(p, { auth }),
  post: (p, body, auth = false) => request(p, { method: 'POST', body, auth }),
  put: (p, body, auth = true) => request(p, { method: 'PUT', body, auth }),
  patch: (p, body, auth = true) => request(p, { method: 'PATCH', body, auth }),
  del: (p, auth = true) => request(p, { method: 'DELETE', auth }),
  upload: (p, formData) => request(p, { method: 'POST', body: formData, auth: true, form: true }),
};

export const img = (u) => (!u ? '/placeholder.svg' : /^https?:\/\//.test(u) ? u : `${BASE}${u}`);

export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

export const discount = (p) =>
  p.mrp && p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

export const waLink = (number, text) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
