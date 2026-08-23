import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="font-mono text-sm text-ink-400">404</p>
      <h1 className="mt-2 font-display text-2xl font-semibold text-ink-900">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-500">The page you're looking for doesn't exist or was moved.</p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-ink-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink-800"
      >
        Back to products
      </Link>
    </div>
  );
}

export default NotFoundPage;
