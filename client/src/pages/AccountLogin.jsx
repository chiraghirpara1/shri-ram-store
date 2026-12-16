import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useUser } from '../context/UserContext.jsx';
import { SHOP } from '../config.js';

export default function AccountLogin() {
  const { user, login, register } = useUser();
  const [params] = useSearchParams();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const rawNext = params.get('next') || '';
  const next = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/account/orders';

  if (user) return <Navigate to={next} replace />;

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') await login(f.phone, f.password);
      else await register(f.name, f.phone, f.password);
    } catch (ex) {
      setError(ex.message);
      setBusy(false);
    }
  };

  return (
    <form className="card auth-card form" onSubmit={submit}>
      <h2>{SHOP.name}</h2>
      <div className="tabs">
        <button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => { setMode('login'); setError(''); }}>Login</button>
        <button type="button" className={mode === 'register' ? 'on' : ''} onClick={() => { setMode('register'); setError(''); }}>New account</button>
      </div>

      {mode === 'register' && (
        <label>Your name<input value={f.name} onChange={set('name')} required /></label>
      )}
      <label>
        Mobile number
        <input value={f.phone} onChange={set('phone')} inputMode="numeric" maxLength={10} placeholder="10-digit mobile number" required />
      </label>
      <label>
        Password {mode === 'register' && <span className="small">(minimum 6 characters)</span>}
        <input type="password" value={f.password} onChange={set('password')} minLength={mode === 'register' ? 6 : undefined} required />
      </label>

      {error && <p className="error">{error}</p>}
      <button className="btn block" disabled={busy}>
        {busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}
      </button>
      <p className="muted small">
        Forgot your password? Contact the shop on WhatsApp ({SHOP.phoneDisplay}).
      </p>
    </form>
  );
}
