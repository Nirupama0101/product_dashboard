import { useEffect, useState } from 'react';
import { useProductStore } from '@/store/useProductStore';
import { fetchCategories } from '@/services/productService';
import { titleCase } from '@/utils/format';
import type { SortDirection, SortField } from '@/types/product';

const SORT_OPTIONS: { value: string; label: string; field: SortField | null; direction: SortDirection }[] = [
  { value: 'none', label: 'Featured', field: null, direction: 'asc' },
  { value: 'price-asc', label: 'Price: Low to high', field: 'price', direction: 'asc' },
  { value: 'price-desc', label: 'Price: High to low', field: 'price', direction: 'desc' },
  { value: 'rating-desc', label: 'Rating: High to low', field: 'rating', direction: 'desc' },
  { value: 'rating-asc', label: 'Rating: Low to high', field: 'rating', direction: 'asc' },
];

export function FilterToolbar() {
  const search = useProductStore((s) => s.search);
  const category = useProductStore((s) => s.category);
  const sortField = useProductStore((s) => s.sortField);
  const sortDirection = useProductStore((s) => s.sortDirection);
  const setSearch = useProductStore((s) => s.setSearch);
  const setCategory = useProductStore((s) => s.setCategory);
  const setSort = useProductStore((s) => s.setSort);

  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const currentSortValue =
    SORT_OPTIONS.find((o) => o.field === sortField && o.direction === sortDirection)?.value ?? 'none';

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-xl2 border border-ink-100 bg-white p-3 shadow-panel sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <label htmlFor="product-search" className="sr-only">
          Search products by name
        </label>
        <input
          id="product-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products…"
          className="w-full rounded-lg border border-ink-200 bg-ink-50 py-2.5 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-signal focus:bg-white focus:outline-none focus:ring-2 focus:ring-signal/30"
        />
      </div>

      <div className="flex gap-3">
        <div className="flex-1 sm:flex-none">
          <label htmlFor="category-filter" className="sr-only">
            Filter by category
          </label>
          <select
            id="category-filter"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-ink-200 bg-ink-50 px-3 py-2.5 text-sm text-ink-900 focus:border-signal focus:bg-white focus:outline-none focus:ring-2 focus:ring-signal/30 sm:w-44"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {titleCase(c)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 sm:flex-none">
          <label htmlFor="sort-select" className="sr-only">
            Sort products
          </label>
          <select
            id="sort-select"
            value={currentSortValue}
            onChange={(e) => {
              const opt = SORT_OPTIONS.find((o) => o.value === e.target.value)!;
              setSort(opt.field, opt.direction);
            }}
            className="w-full rounded-lg border border-ink-200 bg-ink-50 px-3 py-2.5 text-sm text-ink-900 focus:border-signal focus:bg-white focus:outline-none focus:ring-2 focus:ring-signal/30 sm:w-48"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
