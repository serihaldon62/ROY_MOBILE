import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface CartStore {
  items: Record<string, CartItem[]>; // keyed by store slug
  addItem: (storeSlug: string, item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (storeSlug: string, itemId: string) => void;
  updateQuantity: (storeSlug: string, itemId: string, quantity: number) => void;
  clearCart: (storeSlug: string) => void;
  getCartItems: (storeSlug: string) => CartItem[];
  getCartTotal: (storeSlug: string) => number;
  getCartCount: (storeSlug: string) => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: {},
      
      addItem: (storeSlug, item) => {
        set((state) => {
          const storeCart = state.items[storeSlug] || [];
          const existingItem = storeCart.find((i) => i.id === item.id);
          
          if (existingItem) {
            return {
              items: {
                ...state.items,
                [storeSlug]: storeCart.map((i) =>
                  i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
                ),
              },
            };
          }
          
          return {
            items: {
              ...state.items,
              [storeSlug]: [...storeCart, { ...item, quantity: 1 }],
            },
          };
        });
      },
      
      removeItem: (storeSlug, itemId) => {
        set((state) => ({
          items: {
            ...state.items,
            [storeSlug]: (state.items[storeSlug] || []).filter((i) => i.id !== itemId),
          },
        }));
      },
      
      updateQuantity: (storeSlug, itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(storeSlug, itemId);
          return;
        }
        
        set((state) => ({
          items: {
            ...state.items,
            [storeSlug]: (state.items[storeSlug] || []).map((i) =>
              i.id === itemId ? { ...i, quantity } : i
            ),
          },
        }));
      },
      
      clearCart: (storeSlug) => {
        set((state) => ({
          items: {
            ...state.items,
            [storeSlug]: [],
          },
        }));
      },
      
      getCartItems: (storeSlug) => {
        return get().items[storeSlug] || [];
      },
      
      getCartTotal: (storeSlug) => {
        const items = get().items[storeSlug] || [];
        return items.reduce((total, item) => total + item.price * item.quantity, 0);
      },
      
      getCartCount: (storeSlug) => {
        const items = get().items[storeSlug] || [];
        return items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: 'quickstore-cart',
    }
  )
);
