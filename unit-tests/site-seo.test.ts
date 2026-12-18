import { afterEach, describe, expect, it, vi } from 'vitest';

import { getSiteOrigin, isIndexableSite } from '@/lib/site-seo';

afterEach(() => vi.unstubAllEnvs());

describe('site SEO configuration', () => {
  it('accepts only HTTP origins', () => {
    for (const value of [
      '',
      'not a url',
      'https://example.test/path',
      'https://user@example.test',
      'https://example.test/?query=1',
      'file:///tmp/site',
    ]) {
      vi.stubEnv('APP_ORIGIN', value);
      expect(getSiteOrigin()).toBeNull();
    }
    vi.stubEnv('APP_ORIGIN', 'https://example.test/');
    expect(getSiteOrigin()).toBe('https://example.test');
  });

  it('requires a configured production site for indexing', () => {
    vi.stubEnv('APP_ORIGIN', 'https://example.test');
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL_ENV', '');
    vi.stubEnv('SITE_INDEXABLE', 'false');
    expect(isIndexableSite()).toBe(false);
    vi.stubEnv('SITE_INDEXABLE', 'true');
    expect(isIndexableSite()).toBe(true);
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(isIndexableSite()).toBe(false);
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(isIndexableSite()).toBe(true);
    vi.stubEnv('NODE_ENV', 'development');
    expect(isIndexableSite()).toBe(false);
  });
});
