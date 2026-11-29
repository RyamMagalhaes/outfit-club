import { useSQLiteContext } from 'expo-sqlite';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  addCartItem,
  addFavorite,
  changeCartVariant,
  getCart,
  getFavorites,
  removeCartItem,
  removeFavorite,
  setCartQuantity,
  type CartItem,
  type NewCartItem,
} from '@/lib/database';

type StoreValue = {
  favorites: number[];
  cart: CartItem[];
  cartCount: number;
  menuOpen: boolean;
  openMenu: () => void;
  closeMenu: () => void;
  isFavorite: (productId: number) => boolean;
  toggleFavorite: (productId: number) => Promise<void>;
  addToCart: (item: NewCartItem, quantity?: number) => Promise<void>;
  setQuantity: (id: number, quantity: number) => Promise<void>;
  removeItem: (id: number) => Promise<void>;
  changeVariant: (id: number, size: string, color: string) => Promise<void>;
  reloadCart: () => Promise<void>;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [favorites, setFavorites] = useState<number[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const reloadCart = useCallback(async () => {
    setCart(await getCart(db));
  }, [db]);

  useEffect(() => {
    getFavorites(db).then(setFavorites);
    reloadCart();
  }, [db, reloadCart]);

  const toggleFavorite = useCallback(
    async (productId: number) => {
      const isFav = favorites.includes(productId);
      setFavorites((current) =>
        isFav ? current.filter((id) => id !== productId) : [productId, ...current]
      );
      if (isFav) await removeFavorite(db, productId);
      else await addFavorite(db, productId);
    },
    [db, favorites]
  );

  const addToCart = useCallback(
    async (item: NewCartItem, quantity = 1) => {
      await addCartItem(db, item, quantity);
      await reloadCart();
    },
    [db, reloadCart]
  );

  const setQuantity = useCallback(
    async (id: number, quantity: number) => {
      await setCartQuantity(db, id, quantity);
      await reloadCart();
    },
    [db, reloadCart]
  );

  const removeItem = useCallback(
    async (id: number) => {
      await removeCartItem(db, id);
      await reloadCart();
    },
    [db, reloadCart]
  );

  const changeVariant = useCallback(
    async (id: number, size: string, color: string) => {
      await changeCartVariant(db, id, size, color);
      await reloadCart();
    },
    [db, reloadCart]
  );

  const value = useMemo<StoreValue>(
    () => ({
      favorites,
      cart,
      cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
      menuOpen,
      openMenu: () => setMenuOpen(true),
      closeMenu: () => setMenuOpen(false),
      isFavorite: (productId) => favorites.includes(productId),
      toggleFavorite,
      addToCart,
      setQuantity,
      removeItem,
      changeVariant,
      reloadCart,
    }),
    [favorites, cart, menuOpen, toggleFavorite, addToCart, setQuantity, removeItem, changeVariant, reloadCart]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore precisa estar dentro de <StoreProvider>.');
  return value;
}
