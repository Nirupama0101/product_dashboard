import type { NewProductInput, Product, ProductListResponse } from '@/types/product';

const BASE_URL = 'https://dummyjson.com';

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    throw new ApiError(`Request failed with status ${res.status}`, res.status);
  }
  return (await res.json()) as T;
}

export interface FetchProductsParams {
  limit: number;
  skip: number;
  search?: string;
  category?: string;
  sortBy?: 'price' | 'rating' | 'title';
  order?: 'asc' | 'desc';
}

/**
 * Fetches a page of products. Uses the search endpoint when a query is
 * present, otherwise falls back to the category or general listing endpoint.
 */
export async function fetchProducts(params: FetchProductsParams): Promise<ProductListResponse> {
  const { limit, skip, search, category, sortBy, order } = params;
  const qs = new URLSearchParams();
  qs.set('limit', String(limit));
  qs.set('skip', String(skip));
  if (sortBy) {
    qs.set('sortBy', sortBy);
    qs.set('order', order ?? 'asc');
  }

  let path = '/products';
  if (search && search.trim().length > 0) {
    path = '/products/search';
    qs.set('q', search.trim());
  } else if (category && category !== 'all') {
    path = `/products/category/${encodeURIComponent(category)}`;
  }

  const res = await fetch(`${BASE_URL}${path}?${qs.toString()}`);
  return handleResponse<ProductListResponse>(res);
}

export async function fetchProductById(id: number | string): Promise<Product> {
  const res = await fetch(`${BASE_URL}/products/${id}`);
  return handleResponse<Product>(res);
}

export async function fetchCategories(): Promise<string[]> {
  const res = await fetch(`${BASE_URL}/products/categories`);
  const data = await handleResponse<Array<string | { slug: string; name: string }>>(res);
  return data.map((c) => (typeof c === 'string' ? c : c.slug));
}

export async function addProduct(input: NewProductInput): Promise<Product> {
  const res = await fetch(`${BASE_URL}/products/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return handleResponse<Product>(res);
}
