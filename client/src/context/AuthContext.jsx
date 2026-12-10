import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('admin_token'));
  const [email, setEmail] = useState(() => localStorage.getItem('admin_email') || '');

  useEffect(() => {
    const onLogout = () => setToken(null);
    window.addEventListener('admin-logout', onLogout);
    return () => window.removeEventListener('admin-logout', onLogout);
  }, []);

  const login = async (emailInput, password) => {
    const data = await api.post('/auth/login', { email: emailInput, password });
    localStorage.setItem('admin_token', data.token);
    localStorage.setItem('admin_email', data.email);
    setToken(data.token);
    setEmail(data.email);
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ token, email, login, logout }}>{children}</AuthContext.Provider>
  );
}
