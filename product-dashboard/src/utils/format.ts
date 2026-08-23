export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
}

export function stockStatus(stock: number): { label: string; tone: 'good' | 'warn' | 'bad' } {
  if (stock === 0) return { label: 'Out of stock', tone: 'bad' };
  if (stock < 10) return { label: `Low stock (${stock})`, tone: 'warn' };
  return { label: 'In stock', tone: 'good' };
}

export function titleCase(value: string): string {
  return value
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
