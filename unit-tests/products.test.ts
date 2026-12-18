import { describe, expect, it } from 'vitest';

import {
  CatalogResponseError,
  parseProduct,
  parseProductPage,
} from '@/server/products.parsers';

const product = { id: '12', name: ' Мед ', price: '125.126' };

describe('parsing catalogue responses', () => {
  it('normalizes valid products and rejects invalid IDs, names and prices', () => {
    expect(parseProduct(product)).toMatchObject({
      id: 12,
      name: 'Мед',
      price: 125.13,
    });
    expect(parseProduct({ ...product, id: -1 })).toBeNull();
    expect(parseProduct({ ...product, name: ' ' })).toBeNull();
    expect(parseProduct({ ...product, price: ' ' })).toBeNull();
  });

  it('keeps API pagination and supports legacy arrays', () => {
    const query = { page: 2, pageSize: 9 };
    expect(
      parseProductPage({ count: 40, results: [product, null] }, query)
    ).toMatchObject({ count: 40, page: 2, pageSize: 9, isPaginated: true });
    expect(parseProductPage([product, null], query)).toMatchObject({
      count: 1,
      page: 1,
      pageSize: 1,
      isPaginated: false,
    });
    expect(() => parseProductPage({ results: null }, query)).toThrow(
      CatalogResponseError
    );
  });
});
