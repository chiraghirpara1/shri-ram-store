import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const UserContext = createContext(null);
export const useUser = () => useContext(UserContext);

export function UserProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('user_token'));
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!localStorage.getItem('user_token'));

  useEffect(() => {
    const onLogout = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener('user-logout', onLogout);
    return () => window.removeEventListener('user-logout', onLogout);
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setReady(true);
      return;
    }
    api
      .get('/account/me', 'user')
      .then(setUser)
      .catch(() => {})
      .finally(() => setReady(true));
  }, [token]);

  const finishAuth = (data) => {
    localStorage.setItem('user_token', data.token);
    setUser(data.user);
    setToken(data.token);
  };

  const login = async (phone, password) => finishAuth(await api.post('/account/login', { phone, password }));
  const register = async (name, phone, password) =>
    finishAuth(await api.post('/account/register', { name, phone, password }));

  const logout = () => {
    localStorage.removeItem('user_token');
    setToken(null);
    setUser(null);
  };

  const isWished = (id) => !!user?.wishlist?.includes(id);

  const toggleWish = async (id) => {
    const res = isWished(id)
      ? await api.del(`/account/wishlist/${id}`, 'user')
      : await api.post(`/account/wishlist/${id}`, {}, 'user');
    setUser((u) => (u ? { ...u, wishlist: res.wishlist } : u));
  };

  return (
    <UserContext.Provider value={{ user, ready, login, register, logout, isWished, toggleWish }}>
      {children}
    </UserContext.Provider>
  );
}
