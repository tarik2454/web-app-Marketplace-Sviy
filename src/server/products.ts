import type { TProductQuery, TProductPage } from '@/types/catalogue';
import type { TProduct } from '@/types/marketplace';

import { API } from './client';
import { parseProduct, parseProductPage } from './products.parsers';

export {
  CatalogResponseError,
  parseProduct,
  parseProductPage,
  parseProducts,
} from './products.parsers';

export function buildProductParams(query: TProductQuery): URLSearchParams {
  const params = new URLSearchParams({
    page: String(Math.max(1, query.page)),
    page_size: String(Math.max(1, query.pageSize)),
  });
  if (query.q?.trim()) params.set('search', query.q.trim());
  if (query.category) params.set('category', query.category);
  if (query.ownerId) params.set('owner', String(query.ownerId));
  if (query.area) params.set('location', query.area);
  if (query.availability) params.set('availability', query.availability);
  if (query.minPrice) params.set('min_price', query.minPrice);
  if (query.maxPrice) params.set('max_price', query.maxPrice);

  const ordering = {
    newest: '-created_at',
    'price-desc': '-price',
    'price-asc': 'price',
  }[query.sort ?? 'newest'];
  params.set('ordering', ordering);
  return params;
}

export async function fetchProducts(
  query: TProductQuery
): Promise<TProductPage> {
  const response = await API.get<unknown>('/api/catalog/adverts/', {
    params: buildProductParams(query),
  });
  return parseProductPage(response.data, query);
}

export async function fetchProductById(id: number): Promise<TProduct | null> {
  const response = await API.get<unknown>(`/api/catalog/adverts/${id}/`);
  return parseProduct(response.data);
}

export async function fetchMyAdverts(
  query: TProductQuery,
  signal: AbortSignal
): Promise<TProductPage> {
  const response = await API.get<unknown>('/api/catalog/adverts/mine/', {
    params: buildProductParams(query),
    signal,
  });
  return parseProductPage(response.data, query);
}
