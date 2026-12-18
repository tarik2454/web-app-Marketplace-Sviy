import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:3000');

function request(path) {
  return fetch(new URL(path, origin), {
    redirect: 'manual',
    signal: AbortSignal.timeout(5_000),
  });
}

async function waitForFrontend() {
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      const health = await request('/api/health');
      if (health.ok) {
        assert.deepEqual(await health.json(), { status: 'ok' });
        return;
      }
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
    }
    await delay(1_000);
  }
  throw new Error('The frontend health endpoint did not become ready.');
}

async function get(path) {
  const response = await request(path);
  assert.equal(response.status, 200, path);
  return response;
}

await waitForFrontend();
await (await get('/catalogue')).body?.cancel();

const { results: categories } = await (
  await get('/api/catalog/category')
).json();
assert.ok(categories.length > 0);

const { count, results } = await (
  await get('/api/catalog/adverts?page=1&page_size=5')
).json();
assert.ok(Number.isInteger(count) && count >= results.length);
const item = results.find((product) => product.images?.length && product.name);
assert.ok(
  Number.isSafeInteger(item?.id),
  'Expected a seeded product with a photo.'
);

const detail = await (await get(`/api/catalog/adverts/${item.id}`)).json();
assert.equal(detail.id, item.id);
assert.equal(detail.name, item.name);
const page = await (await get(`/product-card/${item.id}`)).text();
assert.match(page, /<h1(?:\s[^>]*)?>/);
assert.ok(
  page.includes('property="og:title"'),
  'Expected server-rendered product metadata.'
);
assert.ok(page.includes('name="description"'));

const photoPath = detail.images[0].url;
assert.match(photoPath, /^\/media\/[\w.-]+$/);
const photo = await request(photoPath);
if (photo.status === 302) {
  const location = new URL(photo.headers.get('location'));
  assert.equal(location.origin, 'https://res.cloudinary.com');
} else {
  assert.equal(photo.status, 200);
  assert.match(photo.headers.get('content-type'), /^image\//);
}
await photo.body?.cancel();

process.stdout.write('Catalogue, product metadata and image routing passed.\n');
