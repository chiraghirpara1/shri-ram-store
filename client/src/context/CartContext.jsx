import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const load = () => {
  try {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => {
    const add = (p, qty = 1) =>
      setItems((prev) => {
        const found = prev.find((i) => i.id === p._id);
        const max = Math.max(1, p.stock || 1);
        if (found) {
          return prev.map((i) =>
            i.id === p._id ? { ...i, qty: Math.min(max, i.qty + qty), stock: p.stock } : i
          );
        }
        return [
          ...prev,
          {
            id: p._id,
            slug: p.slug,
            name: p.name,
            price: p.price,
            image: p.images?.[0] || '',
            stock: p.stock,
            qty: Math.min(max, qty),
          },
        ];
      });
    const setQty = (id, qty) =>
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(i.stock || 10, qty)) } : i))
      );
    const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
    const clear = () => setItems([]);
    const count = items.reduce((s, i) => s + i.qty, 0);
    const total = items.reduce((s, i) => s + i.qty * i.price, 0);
    return { items, add, setQty, remove, clear, count, total };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
