import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';

// Measure unique modern external scripts in the initial document, including the layout.
// This is a compressed byte budget, independent of browser cache and response encoding.
for (const [route, budgetKb] of Object.entries({
  '/': 280, '/catalogue': 295, '/order-details': 280, '/signin': 280,
})) {
  test(`initial scripts for ${route} stay within ${budgetKb} kB gzip`, async ({ request }) => {
    const response = await request.get(route);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    const urls = new Set<string>();
    for (const [tag] of html.matchAll(/<script\b[^>]*>/gi)) {
      if (/\bnomodule\b/i.test(tag)) continue;
      const src = tag.match(/\bsrc="([^"]+)"/i)?.[1];
      if (!src?.startsWith('/_next/static/')) continue;
      urls.add(new URL(src, 'http://localhost').pathname);
    }
    expect(urls.size).toBeGreaterThan(0);
    const sizes = await Promise.all([...urls].map(async url => {
      const file = path.join('.next', decodeURIComponent(url.slice('/_next/'.length)));
      return gzipSync(await readFile(file), { level: 9 }).length;
    }));
    const total = sizes.reduce((sum, size) => sum + size, 0) / 1000;
    console.log(`${route} — ${total.toFixed(1)} kB gzip`);
    expect(total).toBeLessThanOrEqual(budgetKb);
  });
}
