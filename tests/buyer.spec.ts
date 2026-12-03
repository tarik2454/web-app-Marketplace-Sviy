import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const product = {
  id: 71,
  category: 12,
  owner: 901,
  name: 'Тестові томати',
  descr: 'Оголошення для перевірки кошика',
  price: '12.50',
  unit: 'pcs',
  availability: 'available',
  location: 'Галицький',
  created_at: '2026-12-01T10:00:00Z',
};

async function mockCategories(page: Page) {
  await page.route('**/api/catalog/category/', route =>
    route.fulfill({
      json: {
        results: [
          { id: 12, name: 'Фермерські овочі', sub_categories: [] },
        ],
      },
    })
  );
}

async function seedCart(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'sviy-buyer-cart-v1',
      JSON.stringify([{ productId: 71, quantity: 2 }])
    );
  });
  await page.route('**/api/catalog/adverts/71/', route =>
    route.fulfill({ json: product })
  );
}

test('real product IDs navigate to detail and share cart quantity/totals/removal', async ({
  page,
}) => {
  await mockCategories(page);
  await page.route('**/api/catalog/adverts/**', route =>
    route.fulfill({
      json: { count: 1, next: null, previous: null, results: [product] },
    })
  );

  await page.goto('/catalogue');
  await expect(page.getByTestId('product-card-71')).toBeVisible();
  await page.getByRole('link', { name: product.name }).click();
  await expect(page).toHaveURL(/\/product-card\/71$/);
  await expect(
    page.getByRole('button', { name: `Додати ${product.name} в кошик` }).first()
  ).toBeVisible();
  await page.getByRole('button', { name: `Додати ${product.name} в кошик` }).first().click();

  await page.getByRole('button', { name: /Кошик, товарів: 1/ }).click();
  const cartItem = page.getByTestId('cart-item-71');
  await expect(cartItem).toBeVisible();
  await cartItem.getByRole('button', { name: `Збільшити кількість ${product.name}` }).click();
  await expect(cartItem.getByTestId('quantity-71')).toHaveText('2');
  await expect(page.getByTestId('order-total')).toContainText('25');

  await cartItem.getByRole('button', { name: `Видалити ${product.name} з кошика` }).click();
  await expect(page.getByText('Ваш кошик порожній.')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: /Кошик, товарів: 0/ })).toBeVisible();
});

test('catalogue forwards URL filters and sorting to paginated API requests', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await mockCategories(page);
  const requests: URL[] = [];
  await page.route('**/api/catalog/adverts/**', async route => {
    requests.push(new URL(route.request().url()));
    await route.fulfill({
      json: { count: 20, next: '/api/catalog/adverts/?page=3', previous: null, results: [product] },
    });
  });

  await page.goto(
    '/catalogue?category=12&area=%D0%93%D0%B0%D0%BB%D0%B8%D1%86%D1%8C%D0%BA%D0%B8%D0%B9&availability=available&minPrice=10&maxPrice=25&sort=price-asc&page=2&q=tomato'
  );
  await expect(page.getByTestId('product-card-71')).toBeVisible();
  await expect
    .poll(() =>
      requests.some(
        request =>
          request.searchParams.get('page') === '2' &&
          request.searchParams.get('page_size') === '6'
      )
    )
    .toBe(true);
  const initial = requests.find(
    request =>
      request.searchParams.get('page') === '2' &&
      request.searchParams.get('page_size') === '6'
  )!.searchParams;
  expect(initial.get('page')).toBe('2');
  expect(initial.get('page_size')).toBe('6');
  expect(initial.get('category')).toBe('12');
  expect(initial.get('location')).toBe('Галицький');
  expect(initial.get('availability')).toBe('available');
  expect(initial.get('min_price')).toBe('10');
  expect(initial.get('max_price')).toBe('25');
  expect(initial.get('search')).toBe('tomato');
  expect(initial.get('ordering')).toBe('price');

  await page.getByRole('button', { name: 'Сортування' }).click();
  await page.getByRole('button', { name: 'Від дорогих до дешевих' }).click();
  await expect(page).toHaveURL(url => url.searchParams.get('sort') === 'price-desc' && !url.searchParams.has('page'));
  await expect
    .poll(() =>
      requests.some(
        request =>
          request.searchParams.get('page') === '1' &&
          request.searchParams.get('page_size') === '6' &&
          request.searchParams.get('ordering') === '-price'
      )
    )
    .toBe(true);
  const sorted = requests.find(
    request =>
      request.searchParams.get('page') === '1' &&
      request.searchParams.get('page_size') === '6' &&
      request.searchParams.get('ordering') === '-price'
  )!.searchParams;
  expect(sorted.get('page')).toBe('1');
  expect(sorted.get('ordering')).toBe('-price');
});

test('checkout retries with one idempotency key and confirms only a valid server order', async ({
  page,
}) => {
  await seedCart(page);
  const orderRequests: Array<{ key: string | undefined; body: Record<string, unknown> }> = [];
  await page.route('**/api/orders/', async route => {
    orderRequests.push({
      key: route.request().headers()['idempotency-key'],
      body: route.request().postDataJSON(),
    });
    if (orderRequests.length === 1) {
      await route.fulfill({ status: 503, json: { detail: 'Temporary failure' } });
      return;
    }
    if (orderRequests.length === 2) {
      await route.fulfill({ status: 201, json: { id: 'unverified', status: 'pending' } });
      return;
    }
    await route.fulfill({
      status: 201,
      json: { id: 'ORDER-842', status: 'accepted', total: 25, currency: 'UAH' },
    });
  });

  await page.goto('/order-details');
  await page.getByLabel('Ім’я та прізвище').fill('Олена Покупець');
  await page.getByLabel('Ваше місто').fill('Львів');
  await page.getByRole('radio', { name: 'Самовивіз' }).check();
  await page
    .getByRole('radio', { name: 'Оплата під час отримання товару' })
    .check();
  const submit = page.getByRole('button', { name: 'Підтвердити замовлення' });

  await submit.click();
  await expect(page.getByTestId('order-submit-error')).toContainText('Не вдалося підтвердити замовлення');
  await expect(page.getByTestId('order-confirmation')).toHaveCount(0);
  await submit.click();
  await expect(page.getByTestId('order-submit-error')).toContainText('некоректне підтвердження');
  await expect(page.getByTestId('order-confirmation')).toHaveCount(0);
  await submit.click();

  await expect(page.getByTestId('order-confirmation')).toBeVisible();
  await expect(page.getByTestId('confirmed-order-id')).toHaveText('ORDER-842');
  await expect(page.getByTestId('confirmed-order-total')).toContainText('25');
  expect(orderRequests).toHaveLength(3);
  expect(orderRequests[0].key).toBeTruthy();
  expect(orderRequests[1].key).toBe(orderRequests[0].key);
  expect(orderRequests[2].key).toBe(orderRequests[0].key);
  expect(orderRequests[0].body).toMatchObject({
    items: [{ product_id: 71, quantity: 2 }],
    customer: { name: 'Олена Покупець', location: 'Львів' },
    delivery: { method: 'Самовивіз' },
    payment_method: 'Оплата під час отримання товару',
    comment: '',
  });
  expect((orderRequests[0].body.delivery as Record<string, unknown>)).not.toHaveProperty('warehouse');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('sviy-buyer-cart-v1')))
    .toBe('[]');
});

test('checkout sends Nova Poshta branch fields only for branch delivery', async ({
  page,
}) => {
  await seedCart(page);
  await page.route(url => url.pathname === '/api/delivery', route => {
    const kind = new URL(route.request().url()).searchParams.get('kind');
    if (kind === 'cities') {
      return route.fulfill({ json: [{ ref: 'city-lviv', name: 'Львів' }] });
    }
    if (kind === 'warehouses') {
      return route.fulfill({ json: [{ ref: 'warehouse-1', name: 'Відділення №1' }] });
    }
    return route.fulfill({ status: 400, json: [] });
  });
  let orderPayload: Record<string, unknown> | null = null;
  await page.route('**/api/orders/', async route => {
    orderPayload = route.request().postDataJSON();
    await route.fulfill({ status: 201, json: { id: 843, status: 'created' } });
  });

  await page.goto('/order-details');
  await page.getByLabel('Ім’я та прізвище').fill('Олена Покупець');
  await page.getByLabel('Ваше місто').fill('Львів');
  await page.getByRole('radio', { name: 'Доставка на Нову Пошту' }).check();
  await page.getByLabel('Місто доставки').selectOption('city-lviv');
  await page.getByLabel('Відділення').selectOption('warehouse-1');
  await page
    .getByRole('radio', { name: 'Оплата під час отримання товару' })
    .check();
  await page.getByRole('button', { name: 'Підтвердити замовлення' }).click();

  await expect(page.getByTestId('order-confirmation')).toBeVisible();
  expect(orderPayload).toMatchObject({
    delivery: {
      method: 'Доставка на Нову Пошту',
      city: 'city-lviv',
      warehouse: 'warehouse-1',
    },
  });
  const delivery = orderPayload!.delivery as Record<string, unknown>;
  expect(delivery).not.toHaveProperty('street');
  expect(delivery).not.toHaveProperty('home_address');
});

test('checkout rotates the idempotency key when the request payload changes', async ({
  page,
}) => {
  await seedCart(page);
  const requests: Array<{ key: string | undefined; body: Record<string, unknown> }> = [];
  await page.route('**/api/orders/', async route => {
    requests.push({
      key: route.request().headers()['idempotency-key'],
      body: route.request().postDataJSON(),
    });
    if (requests.length < 3) {
      await route.fulfill({ status: 503, json: { detail: 'Temporary failure' } });
      return;
    }
    await route.fulfill({ status: 201, json: { id: 'ORDER-844', status: 'created' } });
  });

  await page.goto('/order-details');
  await page.getByLabel('Ім’я та прізвище').fill('Олена Покупець');
  await page.getByLabel('Ваше місто').fill('Львів');
  await page.getByRole('radio', { name: 'Самовивіз' }).check();
  await page
    .getByRole('radio', { name: 'Оплата під час отримання товару' })
    .check();
  const submit = page.getByRole('button', { name: 'Підтвердити замовлення' });

  await submit.click();
  await expect(page.getByTestId('order-submit-error')).toBeVisible();
  const firstKey = requests[0].key;
  await page.getByLabel('Залишити коментар').fill('Зателефонуйте перед доставкою');
  await submit.click();
  await expect(page.getByTestId('order-submit-error')).toBeVisible();
  const changedPayloadKey = requests[1].key;
  await submit.click();

  await expect(page.getByTestId('order-confirmation')).toBeVisible();
  expect(firstKey).toBeTruthy();
  expect(changedPayloadKey).toBeTruthy();
  expect(changedPayloadKey).not.toBe(firstKey);
  expect(requests[2].key).toBe(changedPayloadKey);
  expect(requests[1].body.comment).toBe('Зателефонуйте перед доставкою');
});
