import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';

// Route-level code splitting: each page ships in its own chunk and is only
// fetched when the user navigates to it.
const ProductListPage = lazy(() => import('@/pages/ProductListPage'));
const ProductDetailsPage = lazy(() => import('@/pages/ProductDetailsPage'));
const AddProductPage = lazy(() => import('@/pages/AddProductPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function RouteFallback() {
  return (
    <div className="flex justify-center py-24" aria-busy="true" aria-live="polite">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-ink-200 border-t-signal" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<ProductListPage />} />
          <Route path="/products/new" element={<AddProductPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
