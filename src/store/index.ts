import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/types';
import { siteConfig } from '@/config/site';

// ---- Quote basket (always enabled) ----
export interface QuoteItem {
  productId: string;
  slug: string;
  name: string;
  sku: string;
  image: string;
  unitOfSale: string;
  quantity: number;
  brand?: string;
  size?: string;
}

interface QuoteStore {
  items: QuoteItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
  count: () => number;
}

export const useQuoteStore = create<QuoteStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.productId === product.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === product.id ? { ...i, quantity: i.quantity + quantity } : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                productId: product.id,
                slug: product.slug,
                name: product.name,
                sku: product.sku,
                image: product.image,
                unitOfSale: product.unitOfSale,
                quantity,
                brand: product.brand,
                size: product.size,
              },
            ],
          };
        }),
      removeItem: (productId) => set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((i) => (i.productId === productId ? { ...i, quantity: Math.max(1, quantity) } : i)),
        })),
      clear: () => set({ items: [] }),
      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: 'jmc-quote' },
  ),
);

// ---- Cart (only when checkout enabled) ----
export interface CartItem extends QuoteItem {
  price: number;
  moq: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  saveForLater: string[];
  moveToCart: (productId: string) => void;
  saveItem: (productId: string) => void;
  clear: () => void;
  count: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      saveForLater: [],
      addItem: (product, quantity = 1) =>
        set((state) => {
          const qty = Math.max(product.moq, quantity);
          const existing = state.items.find((i) => i.productId === product.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === product.id ? { ...i, quantity: i.quantity + qty } : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                productId: product.id,
                slug: product.slug,
                name: product.name,
                sku: product.sku,
                image: product.image,
                unitOfSale: product.unitOfSale,
                quantity: qty,
                price: product.price,
                moq: product.moq,
                brand: product.brand,
                size: product.size,
              },
            ],
          };
        }),
      removeItem: (productId) => set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId ? { ...i, quantity: Math.max(i.moq, quantity) } : i,
          ),
        })),
      saveItem: (productId) =>
        set((state) => ({
          saveForLater: [...state.saveForLater, productId],
          items: state.items.filter((i) => i.productId !== productId),
        })),
      moveToCart: (productId) =>
        set((state) => ({ saveForLater: state.saveForLater.filter((id) => id !== productId) })),
      clear: () => set({ items: [] }),
      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    { name: 'jmc-cart' },
  ),
);

// ---- Wishlist ----
interface WishlistStore {
  items: string[]; // product IDs
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
  remove: (productId: string) => void;
  count: () => number;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (productId) =>
        set((state) => ({
          items: state.items.includes(productId)
            ? state.items.filter((id) => id !== productId)
            : [...state.items, productId],
        })),
      has: (productId) => get().items.includes(productId),
      remove: (productId) => set((state) => ({ items: state.items.filter((id) => id !== productId) })),
      count: () => get().items.length,
    }),
    { name: 'jmc-wishlist' },
  ),
);

// ---- Compare (max 4) ----
interface CompareStore {
  items: string[];
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
  remove: (productId: string) => void;
  canAdd: () => boolean;
  count: () => number;
}

export const useCompareStore = create<CompareStore>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (productId) =>
        set((state) => {
          if (state.items.includes(productId)) {
            return { items: state.items.filter((id) => id !== productId) };
          }
          if (state.items.length >= 4) return state;
          return { items: [...state.items, productId] };
        }),
      has: (productId) => get().items.includes(productId),
      remove: (productId) => set((state) => ({ items: state.items.filter((id) => id !== productId) })),
      canAdd: () => get().items.length < 4,
      count: () => get().items.length,
    }),
    { name: 'jmc-compare' },
  ),
);

// ---- Format helpers ----
export const formatPrice = (price: number): string =>
  `${siteConfig.currency}${price.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export const formatPriceWithGst = (price: number): string =>
  `${siteConfig.currency}${(price * (1 + siteConfig.gstRate / 100)).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
