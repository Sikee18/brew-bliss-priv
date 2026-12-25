import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { MenuItem } from '../types/models';

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  orderNotes: string;
  setOrderNotes: (notes: string) => void;
  addToCart: (item: MenuItem) => void;
  increaseQuantity: (itemId: string) => void;
  decreaseQuantity: (itemId: string) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

const CART_STORAGE_KEY = 'qr-restaurant-cart-v1';
const NOTES_STORAGE_KEY = 'qr-restaurant-notes-v1';

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orderNotes, setOrderNotes] = useState<string>(() => {
    try {
      return localStorage.getItem(NOTES_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem(NOTES_STORAGE_KEY, orderNotes);
  }, [orderNotes]);

  const addToCart = (item: MenuItem) => {
    if (!item.available) return;
    setCartItems((current) => {
      const existing = current.find((entry) => entry.item.id === item.id);
      if (existing) {
        return current.map((entry) =>
          entry.item.id === item.id
            ? { ...entry, item, quantity: Math.min(entry.quantity + 1, 50) }
            : entry,
        );
      }
      return [...current, { item, quantity: 1 }];
    });
  };

  const increaseQuantity = (itemId: string) => {
    setCartItems((current) =>
      current.map((entry) =>
        entry.item.id === itemId
          ? { ...entry, quantity: Math.min(entry.quantity + 1, 50) }
          : entry,
      ),
    );
  };

  const decreaseQuantity = (itemId: string) => {
    setCartItems((current) =>
      current
        .map((entry) =>
          entry.item.id === itemId ? { ...entry, quantity: entry.quantity - 1 } : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  };

  const removeFromCart = (itemId: string) => {
    setCartItems((current) => current.filter((entry) => entry.item.id !== itemId));
  };

  const clearCart = () => {
    setCartItems([]);
    setOrderNotes('');
  };

  const cartCount = cartItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const cartTotal = cartItems.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0,
  );

  const value = useMemo(
    () => ({
      cartItems,
      orderNotes,
      setOrderNotes,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeFromCart,
      clearCart,
      cartCount,
      cartTotal,
    }),
    [cartItems, orderNotes, cartCount, cartTotal],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
