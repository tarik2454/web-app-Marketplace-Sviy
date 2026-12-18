import 'server-only';

import { cache } from 'react';

import type { TProduct } from '@/types/marketplace';

import { parseProduct, parseProductPage } from './products.parsers';

const REQUEST_TIMEOUT_MS = 5000;

function getPublicApiOrigin(): string | null {
  const configured =
    process.env.MARKETPLACE_API_BASE_URL?.trim() ||
    process.env.MARKETPLACE_PROXY_ORIGIN?.trim() ||
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!configured) return null;

  try {
    const url = new URL(configured);
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      return null;
    }
    return url.href.replace(/\/$/, '');
  } catch {
    return null;
  }
}

async function requestPublicProducts(path: string, revalidate?: number) {
  const origin = getPublicApiOrigin();
  if (!origin) return null;

  try {
    return await fetch(origin + path, {
      headers: { Accept: 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      ...(revalidate ? { next: { revalidate } } : { cache: 'no-store' }),
    });
  } catch {
    return null;
  }
}

type TPublicProductResult =
  | { status: 'ready'; product: TProduct }
  | { status: 'not-found' }
  | { status: 'unavailable' };

// Share the request between the page and its metadata during one render.
export const getPublicProduct = cache(
  async (id: number): Promise<TPublicProductResult> => {
    const response = await requestPublicProducts(`/api/catalog/adverts/${id}/`);
    if (!response) return { status: 'unavailable' };
    if (response.status === 404) return { status: 'not-found' };
    if (!response.ok) return { status: 'unavailable' };

    try {
      const product = parseProduct(await response.json());
      if (!product || product.id !== id) return { status: 'unavailable' };
      return { status: 'ready', product };
    } catch {
      return { status: 'unavailable' };
    }
  }
);

export async function getSitemapProducts(): Promise<TProduct[]> {
  const products = new Map<number, TProduct>();
  const pageSize = 100;
  const maxPages = 50;

  for (let page = 1; page <= maxPages; page++) {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
      ordering: '-created_at',
    });
    const response = await requestPublicProducts(
      `/api/catalog/adverts/?${params}`,
      3600
    );
    if (!response?.ok) break;

    try {
      const result = parseProductPage(await response.json(), {
        page,
        pageSize,
      });
      const previousSize = products.size;
      for (const product of result.products) products.set(product.id, product);
      if (!result.next || products.size === previousSize) break;
    } catch {
      break;
    }
  }

  return [...products.values()];
}
