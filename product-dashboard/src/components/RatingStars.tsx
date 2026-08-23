interface RatingStarsProps {
  rating: number;
  size?: 'sm' | 'md';
}

/** Renders a 5-star rating with an accessible text equivalent. */
export function RatingStars({ rating, size = 'sm' }: RatingStarsProps) {
  const rounded = Math.round(rating * 2) / 2;
  const dimension = size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <span className={`inline-flex items-center gap-1 ${dimension}`} role="img" aria-label={`Rated ${rating} out of 5`}>
      <span className="text-warn font-mono" aria-hidden="true">
        ★
      </span>
      <span className="font-mono text-ink-700">{rounded.toFixed(1)}</span>
    </span>
  );
}
