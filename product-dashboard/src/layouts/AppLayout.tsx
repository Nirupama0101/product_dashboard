import { NavLink, Outlet } from 'react-router-dom';
import { ToastStack } from '@/components/ToastStack';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-ink-50 text-ink-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-ink-100 bg-ink-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <NavLink to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-900 font-display text-sm font-bold text-white">
              S
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">Stockroom</span>
          </NavLink>
          <nav aria-label="Primary" className="flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-ink-100'
                }`
              }
            >
              Products
            </NavLink>
            <NavLink
              to="/products/new"
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-ink-100'
                }`
              }
            >
              Add product
            </NavLink>
          </nav>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>
      <ToastStack />
    </div>
  );
}
