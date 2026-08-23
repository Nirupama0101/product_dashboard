import { Link } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';
import { useProductStore } from '@/store/useProductStore';
import { FilterToolbar } from '@/components/FilterToolbar';
import { ProductCard } from '@/components/ProductCard';
import { ProductCardSkeleton } from '@/components/ProductCardSkeleton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Pagination } from '@/components/Pagination';

export function ProductListPage() {
  const { products, total, isLoading, error, retry } = useProducts();
  const page = useProductStore((s) => s.page);
  const pageSize = useProductStore((s) => s.pageSize);
  const setPage = useProductStore((s) => s.setPage);
  const resetFilters = useProductStore((s) => s.resetFilters);
  const hasActiveFilters =
    useProductStore((s) => s.search !== '' || s.category !== 'all' || s.sortField !== null);

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">Products</h1>
          <p className="mt-1 text-sm text-ink-500">Browse, search and manage your catalog.</p>
        </div>
        <Link
          to="/products/new"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-signal px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-signal-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
        >
          <span aria-hidden="true">+</span> Add product
        </Link>
      </div>

      <FilterToolbar />

      {error && !isLoading && <ErrorState message={error} onRetry={retry} />}

      {!error && isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-live="polite">
          {Array.from({ length: pageSize }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
          <span className="sr-only">Loading products…</span>
        </div>
      )}

      {!error && !isLoading && products.length === 0 && (
        <EmptyState
          title="No products found"
          description={
            hasActiveFilters
              ? 'Try a different search term or clear your filters.'
              : 'There are no products to show right now.'
          }
          action={hasActiveFilters ? { label: 'Clear filters', onClick: resetFilters } : undefined}
        />
      )}

      {!error && !isLoading && products.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

export default ProductListPage;
