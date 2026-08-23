# Stockroom — Product Management Dashboard

A responsive product dashboard built for the Frontend Developer technical assignment. Lets you browse, search, filter, sort and paginate products from the [DummyJSON](https://dummyjson.com/products) API, view full product details, and add new products through a validated form.

## Tech stack

- **React 18 + TypeScript**, bootstrapped with **Vite**
- **React Router v6** for routing (`/`, `/products/:id`, `/products/new`)
- **Tailwind CSS** for styling (utility-first, no separate component library — see note below)
- **Zustand** for global state

### Why Zustand over Redux Toolkit / Context

The app's global state is small and mostly flat (search/filter/sort/pagination, locally added products, favourites, toast notifications), and doesn't need Redux's middleware/devtools ceremony. Zustand gives a single typed store with no providers, selector-based subscriptions (so components only re-render when the slice they read changes), and almost no boilerplate — a good fit for a one-day scope. Context API was avoided for the frequently-changing filter state since it would re-render the whole subtree on every keystroke without extra memoisation work.

### Why plain Tailwind over Shadcn/UI

Rather than pull in Shadcn's generated component set, the UI uses hand-built, accessible Tailwind components (buttons, inputs, cards, toasts) with a small custom design-token palette in `tailwind.config.js`. This kept the bundle lean and let every control (labels, `aria-*` attributes, focus states) be written intentionally for this brief rather than adapted from a template.

## Getting started

```bash
npm install
npm run dev       # starts the dev server, usually on http://localhost:5173
npm run build      # type-checks and builds a production bundle to dist/
npm run preview    # serves the production build locally
npm run lint        # runs ESLint
```

No environment variables or API keys are required — the app talks directly to the public `https://dummyjson.com` API.

## Project structure

```
src/
  components/   Reusable, presentational UI pieces (ProductCard, FilterToolbar, Pagination, toasts, states…)
  pages/        Route-level views (ProductListPage, ProductDetailsPage, AddProductPage, NotFoundPage)
  layouts/      App shell (header/nav + toast host)
  services/     Typed fetch wrapper around the DummyJSON API (services/productService.ts)
  store/        Zustand global store (filters, local products, favourites, toasts)
  hooks/        useProducts (data fetching tied to store filters), useDebouncedValue
  types/        Shared TypeScript types/interfaces for Product and query state
  utils/        Small formatting helpers (price, stock status, title case)
```

## State management approach

- **Global (Zustand):** search term, category filter, sort field/direction, current page, locally-added products, favourite product IDs, and toast notifications. These are global because they need to persist as the user navigates between the list and details pages (e.g. going back to the list shouldn't reset your filters), and because a newly added product needs to be visible from both the list and its own details route.
- **Local (component state):** form field values and validation errors on the Add Product page, the in-flight loading/error state for a given fetch, and UI-only state like which toast is currently animating out. These don't need to be shared, so they stay local via `useState`.

## API integration notes

- Listing uses `GET /products` normally, `GET /products/search?q=` when a search term is present, and `GET /products/category/:slug` when a category filter is active (DummyJSON doesn't support combining search + category server-side, so search takes priority when both are set).
- `sortBy`/`order` query params are passed through for price/rating/title sorting.
- Product details fetch `GET /products/:id`, but first check the local "just added" list so a newly created product opens instantly without a network round-trip.
- Adding a product posts to `POST /products/add`. DummyJSON doesn't actually persist new products or echo back every field (rating, images, sku, etc.), so the response is merged with sensible local defaults and kept in the Zustand store, appearing at the top of the listing.

## Performance optimisations

Implemented (more than the minimum two requested):

1. **Route-level code splitting** — `ProductListPage`, `ProductDetailsPage`, `AddProductPage` and `NotFoundPage` are all lazy-loaded via `React.lazy`, so the initial bundle only includes the app shell and router.
2. **Debounced search** — the search input is debounced 350ms (`useDebouncedValue`) before it triggers a network request, avoiding a request per keystroke.
3. **Memoisation** — `ProductCard` is wrapped in `React.memo` since the product grid re-renders on every filter/sort/page change but most individual card props are unchanged.
4. **Optimised image loading** — product thumbnails use `loading="lazy"`, `decoding="async"`, and explicit `width`/`height` to reduce layout shift.
5. **Request race protection** — `useProducts` tracks a request ID so a slow, stale response (e.g. from a fast-typed search) can't overwrite a newer one, avoiding redundant re-renders from out-of-order responses.

## Accessibility

- Semantic landmarks (`header`, `nav`, `main`), a "skip to content" link, and heading hierarchy per page.
- All form inputs have associated `<label>`s; validation errors are linked via `aria-describedby` and `aria-invalid`, and announced via `role="alert"`.
- Visible focus rings on every interactive element (`focus-visible:outline`).
- Loading and error regions use `aria-busy`/`aria-live`/`role="alert"` so screen readers announce state changes.
- Icon-only controls (favourite toggle, toast dismiss) have `aria-label`s.

## Responsive behaviour

Layout is mobile-first from ~360px: the product grid collapses from 4 columns → 1, the filter toolbar stacks vertically on narrow screens, and the details page switches from a two-column to single-column layout below the `md` breakpoint. No horizontal overflow at any tested width.

## Assumptions & known limitations

- DummyJSON's `/products/add` endpoint doesn't persist data server-side or return a fully-populated product — added products only exist for the current browser session (Zustand store, in memory), matching the assignment's "permanent API storage is not required" note.
- Category + free-text search can't be combined against the API simultaneously (a DummyJSON limitation); search takes precedence when both are set.
- Favourites and the light/dark theme were treated as stretch scope; favourites are implemented (per-product heart toggle on the details page), theme toggling was left out to keep the core scope solid within the time box.
- No authentication is implemented — none was required by the brief.

## Approximate time spent

~7 hours, prioritising the core listing/details/add-product flows, typed API layer, accessibility, and responsive design before optional extras.
