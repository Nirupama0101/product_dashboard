import { create } from 'zustand';
import type { Product, SortDirection, SortField } from '@/types/product';

export interface Toast {
  id: string;
  message: string;
  variant: 'success' | 'error' | 'info';
}

interface ProductStoreState {
  // --- filter / sort / pagination (global so it persists across navigation) ---
  search: string;
  category: string;
  sortField: SortField | null;
  sortDirection: SortDirection;
  page: number;
  pageSize: number;

  setSearch: (value: string) => void;
  setCategory: (value: string) => void;
  setSort: (field: SortField | null, direction: SortDirection) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;

  // --- locally added products (assignment allows local-only persistence) ---
  localProducts: Product[];
  addLocalProduct: (product: Product) => void;

  // --- favourites (bonus) ---
  favouriteIds: Set<number>;
  toggleFavourite: (id: number) => void;

  // --- toast notifications ---
  toasts: Toast[];
  pushToast: (message: string, variant?: Toast['variant']) => void;
  dismissToast: (id: string) => void;
}

export const useProductStore = create<ProductStoreState>((set) => ({
  search: '',
  category: 'all',
  sortField: null,
  sortDirection: 'asc',
  page: 1,
  pageSize: 12,

  setSearch: (value) => set({ search: value, page: 1 }),
  setCategory: (value) => set({ category: value, page: 1 }),
  setSort: (field, direction) => set({ sortField: field, sortDirection: direction, page: 1 }),
  setPage: (page) => set({ page }),
  resetFilters: () => set({ search: '', category: 'all', sortField: null, sortDirection: 'asc', page: 1 }),

  localProducts: [],
  addLocalProduct: (product) => set((state) => ({ localProducts: [product, ...state.localProducts] })),

  favouriteIds: new Set<number>(),
  toggleFavourite: (id) =>
    set((state) => {
      const next = new Set(state.favouriteIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { favouriteIds: next };
    }),

  toasts: [],
  pushToast: (message, variant = 'info') =>
    set((state) => ({
      toasts: [...state.toasts, { id: crypto.randomUUID(), message, variant }],
    })),
  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
