import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchProductById, ApiError } from '@/services/productService';
import { useProductStore } from '@/store/useProductStore';
import type { Product } from '@/types/product';
import { RatingStars } from '@/components/RatingStars';
import { StockBadge } from '@/components/StockBadge';
import { ErrorState } from '@/components/ErrorState';
import { formatPrice, titleCase } from '@/utils/format';

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const localProducts = useProductStore((s) => s.localProducts);
  const favouriteIds = useProductStore((s) => s.favouriteIds);
  const toggleFavourite = useProductStore((s) => s.toggleFavourite);

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    if (!id) return;

    const local = localProducts.find((p) => String(p.id) === id);
    if (local) {
      setProduct(local);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    fetchProductById(id)
      .then(setProduct)
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : 'This product could not be loaded.');
      })
      .finally(() => setIsLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [id]);

  if (isLoading) {
    return (
      <div className="animate-pulse" aria-busy="true" aria-live="polite">
        <div className="mb-6 h-4 w-24 rounded bg-ink-100" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="aspect-square rounded-xl2 bg-ink-100" />
          <div className="space-y-3">
            <div className="h-3 w-1/4 rounded bg-ink-100" />
            <div className="h-8 w-3/4 rounded bg-ink-100" />
            <div className="h-4 w-full rounded bg-ink-100" />
            <div className="h-4 w-5/6 rounded bg-ink-100" />
            <div className="h-10 w-1/3 rounded bg-ink-100" />
          </div>
        </div>
        <span className="sr-only">Loading product details…</span>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={load} />;
  }

  if (!product) return null;

  const isFavourite = favouriteIds.has(product.id);

  return (
    <div>
      <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-ink-500 hover:text-ink-900">
        <span aria-hidden="true">←</span> Back to products
      </Link>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl2 border border-ink-100 bg-white shadow-panel">
          <img src={product.thumbnail} alt={product.title} className="aspect-square w-full object-cover" />
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-wide text-ink-400">{titleCase(product.category)}</p>
          <div className="mt-1 flex items-start justify-between gap-3">
            <h1 className="font-display text-2xl font-semibold text-ink-900 sm:text-3xl">{product.title}</h1>
            <button
              type="button"
              onClick={() => toggleFavourite(product.id)}
              aria-pressed={isFavourite}
              aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-ink-200 text-lg transition hover:border-ink-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              <span aria-hidden="true">{isFavourite ? '♥' : '♡'}</span>
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <RatingStars rating={product.rating} size="md" />
            <StockBadge stock={product.stock} />
            {product.brand && <span className="text-sm text-ink-500">by {product.brand}</span>}
          </div>

          <p className="mt-5 leading-relaxed text-ink-600">{product.description}</p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-3xl font-semibold text-ink-900">{formatPrice(product.price)}</span>
            {product.discountPercentage > 0 && (
              <span className="rounded-full bg-good/10 px-2.5 py-1 text-xs font-semibold text-good">
                {Math.round(product.discountPercentage)}% off
              </span>
            )}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl2 border border-ink-100 bg-white p-4 text-sm shadow-panel">
            <div>
              <dt className="text-ink-400">SKU</dt>
              <dd className="mt-0.5 font-medium text-ink-800">{product.sku || '—'}</dd>
            </div>
            <div>
              <dt className="text-ink-400">Stock</dt>
              <dd className="mt-0.5 font-medium text-ink-800">{product.stock} units</dd>
            </div>
            {product.warrantyInformation && (
              <div>
                <dt className="text-ink-400">Warranty</dt>
                <dd className="mt-0.5 font-medium text-ink-800">{product.warrantyInformation}</dd>
              </div>
            )}
            {product.shippingInformation && (
              <div>
                <dt className="text-ink-400">Shipping</dt>
                <dd className="mt-0.5 font-medium text-ink-800">{product.shippingInformation}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailsPage;
