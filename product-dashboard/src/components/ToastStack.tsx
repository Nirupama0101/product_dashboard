import { useEffect } from 'react';
import { useProductStore } from '@/store/useProductStore';

const toneClasses: Record<string, string> = {
  success: 'border-good/30 bg-white text-ink-900',
  error: 'border-bad/30 bg-white text-ink-900',
  info: 'border-ink-200 bg-white text-ink-900',
};

const dotClasses: Record<string, string> = {
  success: 'bg-good',
  error: 'bg-bad',
  info: 'bg-signal',
};

export function ToastStack() {
  const toasts = useProductStore((s) => s.toasts);
  const dismissToast = useProductStore((s) => s.dismissToast);

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} id={toast.id} message={toast.message} variant={toast.variant} onDismiss={dismissToast} />
      ))}
    </div>
  );
}

function ToastItem({
  id,
  message,
  variant,
  onDismiss,
}: {
  id: string;
  message: string;
  variant: 'success' | 'error' | 'info';
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(id), 4000);
    return () => window.clearTimeout(timer);
  }, [id, onDismiss]);

  return (
    <div
      className={`pointer-events-auto flex items-start gap-3 rounded-xl2 border px-4 py-3 shadow-panel ${toneClasses[variant]}`}
    >
      <span className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${dotClasses[variant]}`} aria-hidden="true" />
      <p className="flex-1 text-sm">{message}</p>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        aria-label="Dismiss notification"
        className="text-ink-400 hover:text-ink-700"
      >
        ✕
      </button>
    </div>
  );
}
