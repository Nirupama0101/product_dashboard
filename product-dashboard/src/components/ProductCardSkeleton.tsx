export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse rounded-xl2 border border-ink-100 bg-white p-4" aria-hidden="true">
      <div className="mb-4 aspect-[4/3] rounded-lg bg-ink-100" />
      <div className="mb-2 h-3 w-1/3 rounded bg-ink-100" />
      <div className="mb-3 h-4 w-4/5 rounded bg-ink-100" />
      <div className="mb-4 h-3 w-1/2 rounded bg-ink-100" />
      <div className="flex items-center justify-between">
        <div className="h-5 w-16 rounded bg-ink-100" />
        <div className="h-8 w-20 rounded-lg bg-ink-100" />
      </div>
    </div>
  );
}
