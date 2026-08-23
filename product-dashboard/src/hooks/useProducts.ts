import { useEffect, useState, useCallback, useRef } from 'react';
import { fetchProducts, ApiError } from '@/services/productService';
import type { Product } from '@/types/product';
import { useProductStore } from '@/store/useProductStore';
import { useDebouncedValue } from './useDebouncedValue';

interface UseProductsResult {
  products: Product[];
  total: number;
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

/**
 * Fetches the current page of products from the API using the filter/sort
 * state in the global store, then applies client-side sorting for fields
 * the search endpoint doesn't sort natively, and merges in any locally
 * added products so they appear immediately.
 */
export function useProducts(): UseProductsResult {
  const search = useProductStore((s) => s.search);
  const category = useProductStore((s) => s.category);
  const sortField = useProductStore((s) => s.sortField);
  const sortDirection = useProductStore((s) => s.sortDirection);
  const page = useProductStore((s) => s.page);
  const pageSize = useProductStore((s) => s.pageSize);
  const localProducts = useProductStore((s) => s.localProducts);

  const debouncedSearch = useDebouncedValue(search, 350);

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const load = useCallback(() => {
    const currentRequest = ++requestId.current;
    setIsLoading(true);
    setError(null);

    fetchProducts({
      limit: pageSize,
      skip: (page - 1) * pageSize,
      search: debouncedSearch,
      category,
      sortBy: sortField ?? undefined,
      order: sortDirection,
    })
      .then((data) => {
        if (currentRequest !== requestId.current) return; // stale response, ignore
        setProducts(data.products);
        setTotal(data.total);
      })
      .catch((err: unknown) => {
        if (currentRequest !== requestId.current) return;
        const message =
          err instanceof ApiError ? err.message : 'Something went wrong while loading products.';
        setError(message);
      })
      .finally(() => {
        if (currentRequest !== requestId.current) return;
        setIsLoading(false);
      });
  }, [category, debouncedSearch, page, pageSize, sortDirection, sortField]);

  useEffect(() => {
    load();
  }, [load]);

  // Prepend locally-added products only on the first page with no active filters,
  // so newly added items are visible right away without corrupting pagination math.
  const showLocal = page === 1 && !debouncedSearch && category === 'all' && !sortField;
  const combined = showLocal ? [...localProducts, ...products] : products;
  const combinedTotal = showLocal ? total + localProducts.length : total;

  return { products: combined, total: combinedTotal, isLoading, error, retry: load };
}
