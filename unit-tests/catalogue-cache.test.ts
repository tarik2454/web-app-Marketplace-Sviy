import { describe, expect, it, vi } from 'vitest';

import {
  CatalogueCache,
  getProductDetailKey,
  getProductPageKey,
} from '@/cache/catalogue-cache';

describe('catalogue cache', () => {
  it('keys pages by request parameters and normalizes defaults', () => {
    const query = { page: 1, pageSize: 8 };
    const key = getProductPageKey(query);
    expect(getProductPageKey({ ...query, sort: 'newest', q: ' мед ' })).toBe(
      getProductPageKey({ ...query, q: 'мед' })
    );
    expect(getProductPageKey({ ...query, sort: 'newest' })).toBe(key);
    for (const change of [
      { page: 2 },
      { pageSize: 10 },
      { ownerId: 7 },
      { q: 'мед' },
      { category: '3' },
      { area: 'Київ' },
      { availability: 'order' },
      { minPrice: '1' },
      { maxPrice: '9' },
      { sort: 'price-asc' as const },
    ]) {
      expect(getProductPageKey({ ...query, ...change })).not.toBe(key);
    }
    expect(getProductDetailKey(1)).not.toBe(key);
    expect(getProductDetailKey(1)).not.toBe(getProductDetailKey(2));
  });

  it('deduplicates requests until the entry expires', async () => {
    let now = 0;
    const cache = new CatalogueCache<number>(2, 100, () => now);
    const load = vi.fn(() => Promise.resolve(42));
    const first = cache.get('a', load);
    expect(cache.get('a', load)).toBe(first);
    await expect(first).resolves.toBe(42);
    now = 99;
    await expect(cache.get('a', load)).resolves.toBe(42);
    expect(load).toHaveBeenCalledTimes(1);
    now = 100;
    await cache.get('a', load);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('retries failures and evicts old entries when full', async () => {
    const cache = new CatalogueCache<number>(1);
    const load = vi.fn(() => Promise.resolve(1));
    await expect(
      cache.get('a', () => Promise.reject(new Error('offline')))
    ).rejects.toThrow('offline');
    await cache.get('a', load);
    await cache.get('b', load);
    await cache.get('a', load);
    expect(load).toHaveBeenCalledTimes(3);
  });

  it('rechecks in-flight requests after invalidation and never caches old data', async () => {
    const cache = new CatalogueCache<string>(2);
    let finishOld!: (value: string) => void;
    const old = cache.get(
      'a',
      () =>
        new Promise((resolve) => {
          finishOld = resolve;
        })
    );
    cache.invalidate();
    const fresh = cache.get('a', () => Promise.resolve('new'));
    finishOld('old');
    await expect(fresh).resolves.toBe('new');
    await expect(old).resolves.toBe('new');
    await expect(
      cache.get('a', () => Promise.resolve('unexpected'))
    ).resolves.toBe('new');
  });

  it('seeds details without overwriting a fresh detail', async () => {
    const cache = new CatalogueCache<string | null>(2);
    cache.setIfFreshAbsent('a', 'list');
    cache.setIfFreshAbsent('a', 'other');
    await expect(cache.get('a', () => Promise.resolve('detail'))).resolves.toBe(
      'list'
    );
    cache.invalidate();
    await expect(
      cache.get('a', () => Promise.resolve(null))
    ).resolves.toBeNull();
    await expect(
      cache.get('a', () => Promise.resolve('detail'))
    ).resolves.toBeNull();
  });
});
