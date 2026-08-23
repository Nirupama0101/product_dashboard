import { memo } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '@/types/product';
import { RatingStars } from './RatingStars';
import { StockBadge } from './StockBadge';
import { formatPrice, titleCase } from '@/utils/format';

interface ProductCardProps {
  product: Product;
}

function ProductCardImpl({ product }: ProductCardProps) {
  return (
    <article className="group flex flex-col rounded-xl2 border border-ink-100 bg-white p-4 shadow-panel transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="mb-4 aspect-[4/3] overflow-hidden rounded-lg bg-ink-50">
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          decoding="async"
          width={400}
          height={300}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      </div>
      <p className="mb-1 font-mono text-[11px] uppercase tracking-wide text-ink-400">{titleCase(product.category)}</p>
      <h3 className="mb-1 line-clamp-2 font-display text-base font-semibold text-ink-900">{product.title}</h3>
      <div className="mb-3">
        <RatingStars rating={product.rating} />
      </div>
      <div className="mt-auto flex items-center justify-between gap-2">
        <div>
          <p className="font-display text-lg font-semibold text-ink-900">{formatPrice(product.price)}</p>
          <div className="mt-1">
            <StockBadge stock={product.stock} />
          </div>
        </div>
        <Link
          to={`/products/${product.id}`}
          className="rounded-lg border border-ink-200 px-3 py-2 text-sm font-medium text-ink-700 transition hover:border-ink-900 hover:bg-ink-900 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
        >
          View
        </Link>
      </div>
    </article>
  );
}

// Memoised: the grid can re-render often (filter/sort changes) but most
// individual cards' props don't change between those renders.
export const ProductCard = memo(ProductCardImpl);
