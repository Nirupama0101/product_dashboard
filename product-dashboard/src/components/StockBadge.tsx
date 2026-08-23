import { stockStatus } from '@/utils/format';

const toneClasses: Record<string, string> = {
  good: 'bg-good/10 text-good',
  warn: 'bg-warn/10 text-warn',
  bad: 'bg-bad/10 text-bad',
};

export function StockBadge({ stock }: { stock: number }) {
  const { label, tone } = stockStatus(stock);
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${toneClasses[tone]}`}>
      {label}
    </span>
  );
}
