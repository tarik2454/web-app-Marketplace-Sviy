import type { TProductQuery } from '@/types/catalogue';

export const CATALOGUE_CACHE_FRESH_MS = 60_000;

/** Use the same defaults and normalization as the catalogue request. */
export function getProductPageKey(query: TProductQuery): string {
  return JSON.stringify([
    'products',
    Math.max(1, query.page),
    Math.max(1, query.pageSize),
    query.ownerId || null,
    query.q?.trim() || '',
    query.category || '',
    query.area || '',
    query.availability || '',
    query.minPrice || '',
    query.maxPrice || '',
    query.sort ?? 'newest',
  ]);
}

export function getProductDetailKey(id: number): string {
  return JSON.stringify(['product', id]);
}

type TEntry<T> = { value: T; expiresAt: number };

/** A bounded client cache with shared requests and mutation-safe invalidation. */
export class CatalogueCache<T> {
  private entries = new Map<string, TEntry<T>>();
  private requests = new Map<string, Promise<T>>();
  private generation = 0;

  constructor(
    private readonly capacity: number,
    private readonly freshnessMs = CATALOGUE_CACHE_FRESH_MS,
    private readonly now: () => number = Date.now
  ) {}

  setIfFreshAbsent(key: string, value: T): void {
    if (this.getFresh(key) !== undefined) return;
    this.set(key, value);
  }

  private set(key: string, value: T): void {
    this.entries.set(key, { value, expiresAt: this.now() + this.freshnessMs });
    while (this.entries.size > this.capacity) {
      const oldest = this.entries.keys().next().value;
      if (oldest === undefined) break;
      this.entries.delete(oldest);
    }
  }

  private getFresh(key: string): T | undefined {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= this.now()) {
      this.entries.delete(key);
      return undefined;
    }
    return entry.value;
  }

  get(key: string, load: () => Promise<T>): Promise<T> {
    const cached = this.getFresh(key);
    if (cached !== undefined) return Promise.resolve(cached);
    const pending = this.requests.get(key);
    if (pending) return pending;

    const generation = this.generation;
    const request = load()
      .then(
        (value) => {
          if (generation !== this.generation) return this.get(key, load);
          this.set(key, value);
          return value;
        },
        (error: unknown) => {
          if (generation !== this.generation) return this.get(key, load);
          throw error;
        }
      )
      .finally(() => {
        if (this.requests.get(key) === request) this.requests.delete(key);
      });
    this.requests.set(key, request);
    return request;
  }

  invalidate(): void {
    this.generation += 1;
    this.entries.clear();
    this.requests.clear();
  }
}
