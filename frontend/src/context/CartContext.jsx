import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "shreehub_cart_v1";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, size, quantity = 1) => {
    setItems((cur) => {
      const idx = cur.findIndex((i) => i.product_id === product.id && i.size === size);
      if (idx >= 0) {
        const next = [...cur];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...cur, {
        product_id: product.id, name: product.name, price: product.price,
        image: product.images?.[0] || "", size, quantity,
      }];
    });
  };

  const updateQty = (product_id, size, quantity) => {
    setItems((cur) => cur.map((i) => (i.product_id === product_id && i.size === size) ? { ...i, quantity } : i).filter((i) => i.quantity > 0));
  };

  const removeItem = (product_id, size) => {
    setItems((cur) => cur.filter((i) => !(i.product_id === product_id && i.size === size)));
  };

  const clear = () => setItems([]);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, updateQty, removeItem, clear, subtotal, count }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
