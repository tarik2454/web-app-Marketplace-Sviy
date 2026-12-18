import type { TProductQuery, TProductPage } from '@/types/catalogue';
import type { TProduct } from '@/types/marketplace';
import { roundMoney } from '@/utils/money';
import { parsePositiveId } from '@/utils/positive-id';
import { parseProductImages } from '@/utils/product-images';

export class CatalogResponseError extends Error {
  constructor() {
    super('Каталог повернув некоректні дані. Спробуйте оновити сторінку.');
    this.name = 'CatalogResponseError';
  }
}

export function parseProduct(value: unknown): TProduct | null {
  if (!value || typeof value !== 'object') return null;

  const record = value as Record<string, unknown>;
  const id = parsePositiveId(record.id);
  const name = typeof record.name === 'string' ? record.name.trim() : '';
  const rawPrice =
    typeof record.price === 'number' || typeof record.price === 'string'
      ? Number(record.price)
      : Number.NaN;

  if (
    !id ||
    !name ||
    (typeof record.price === 'string' && record.price.trim() === '') ||
    !Number.isFinite(rawPrice) ||
    rawPrice < 0
  ) {
    return null;
  }

  return {
    id,
    name,
    imageUrls: parseProductImages(record),
    description: typeof record.descr === 'string' ? record.descr : '',
    price: roundMoney(rawPrice),
    unit: typeof record.unit === 'string' ? record.unit : '',
    availability:
      typeof record.availability === 'string' ? record.availability : '',
    location: typeof record.location === 'string' ? record.location : '',
    ownerId: parsePositiveId(record.owner),
    categoryId: parsePositiveId(record.category),
    createdAt:
      typeof record.created_at === 'string' ? record.created_at : undefined,
  };
}

export function parseProducts(value: unknown): TProduct[] {
  if (!Array.isArray(value)) throw new CatalogResponseError();
  return value.flatMap((record) => {
    const product = parseProduct(record);
    return product ? [product] : [];
  });
}

export function parseProductPage(
  value: unknown,
  query: TProductQuery
): TProductPage {
  if (Array.isArray(value)) {
    const products = parseProducts(value);
    return {
      products,
      count: products.length,
      next: null,
      previous: null,
      page: 1,
      pageSize: products.length,
      isPaginated: false,
    };
  }

  if (!value || typeof value !== 'object' || !('results' in value)) {
    throw new CatalogResponseError();
  }

  const record = value as Record<string, unknown>;
  const products = parseProducts(record.results);
  const count = record.count;
  const hasValidCount =
    typeof count === 'number' && Number.isSafeInteger(count) && count >= 0;
  const parsedCount = hasValidCount ? count : products.length;
  const next = typeof record.next === 'string' ? record.next : null;
  const previous = typeof record.previous === 'string' ? record.previous : null;

  return {
    products,
    count: parsedCount,
    next,
    previous,
    page: query.page,
    pageSize: query.pageSize,
    isPaginated: hasValidCount,
  };
}
