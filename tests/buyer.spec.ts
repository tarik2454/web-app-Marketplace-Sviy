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
  await page.route('**/api/catalog/category/', (route) =>
    route.fulfill({
      json: {
        results: [{ id: 12, name: 'Фермерські овочі', sub_categories: [] }],
      },
    })
  );
}

async function seedCart(page: Page, cartProduct = product) {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'sviy-buyer-cart-v1',
      JSON.stringify([{ productId: 71, quantity: 2 }])
    );
  });
  await page.route('**/api/catalog/adverts/71/', (route) =>
    route.fulfill({ json: cartProduct })
  );
}

test('real product IDs navigate to detail and share cart quantity/totals/removal', async ({
  page,
}) => {
  await mockCategories(page);
  await page.route('**/api/catalog/adverts/**', (route) =>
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
  await page
    .getByRole('button', { name: `Додати ${product.name} в кошик` })
    .first()
    .click();

  await page.getByRole('button', { name: /Кошик, товарів: 1/ }).click();
  const cartItem = page.getByTestId('cart-item-71');
  await expect(cartItem).toBeVisible();
  await cartItem
    .getByRole('button', { name: `Збільшити кількість ${product.name}` })
    .click();
  await expect(cartItem.getByTestId('quantity-71')).toHaveText('2');
  await expect(page.getByTestId('order-total')).toContainText('25');

  await cartItem
    .getByRole('button', { name: `Видалити ${product.name} з кошика` })
    .click();
  await expect(page.getByText('Ваш кошик порожній.')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('button', { name: /Кошик, товарів: 0/ })
  ).toBeVisible();
});

test('cart keeps product names and prices readable across screen sizes', async ({
  page,
}) => {
  const name = 'Столовий виноград — 250 г';
  await mockCategories(page);
  await page.route('**/api/catalog/adverts/', (route) =>
    route.fulfill({ json: { count: 0, results: [] } })
  );
  await seedCart(page, { ...product, name, price: '1299.50' });

  await page.goto('/catalogue');
  await page.getByRole('button', { name: /Кошик, товарів: 2/ }).click();

  const cart = page.getByRole('dialog', { name: 'Кошик' });
  const row = cart.getByTestId('cart-item-71');
  const title = row.getByRole('link', { name, exact: true });
  const unitPrice = row.getByText('1 299,5 ₴ / шт', { exact: true });
  const quantity = row.getByRole('group', { name: `Кількість ${name}` });
  const remove = row.getByRole('button', { name: `Видалити ${name} з кошика` });
  const summary = cart.getByRole('complementary', {
    name: 'Підсумок замовлення',
  });
  await expect(summary.getByRole('heading', { name: 'Разом' })).toBeVisible();
  await expect(cart.getByTestId('order-payable')).toHaveText('2 599 ₴');

  for (const width of [1440, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(title).toBeVisible();
    await expect(unitPrice).toBeVisible();
    await expect(remove).toBeVisible();
    const titleLines = await title.evaluate((element) => {
      const { lineHeight } = getComputedStyle(element);
      return Math.round(
        element.getBoundingClientRect().height / parseFloat(lineHeight)
      );
    });
    const priceLines = await unitPrice.evaluate((element) => {
      const { lineHeight } = getComputedStyle(element);
      return Math.round(
        element.getBoundingClientRect().height / parseFloat(lineHeight)
      );
    });
    expect(titleLines, `product name at ${width}px`).toBeLessThanOrEqual(2);
    expect(priceLines, `unit price at ${width}px`).toBe(1);
    expect(
      await row.evaluate(
        (element) => element.scrollWidth <= element.clientWidth
      ),
      `cart row at ${width}px`
    ).toBe(true);

    const [titleBox, quantityBox, rowBox, summaryBox] = await Promise.all([
      title.boundingBox(),
      quantity.boundingBox(),
      row.boundingBox(),
      summary.boundingBox(),
    ]);
    if (!titleBox || !quantityBox || !rowBox || !summaryBox) {
      throw new Error(`Missing cart elements at ${width}px`);
    }
    if (width >= 1440) {
      expect(quantityBox.x).toBeGreaterThan(titleBox.x + titleBox.width);
    } else {
      expect(quantityBox.y).toBeGreaterThan(titleBox.y + titleBox.height);
    }
    if (width >= 768) {
      expect(summaryBox.x).toBeGreaterThan(rowBox.x + rowBox.width);
    } else {
      expect(summaryBox.y).toBeGreaterThan(rowBox.y + rowBox.height);
    }
  }
});

test('catalogue forwards URL filters and sorting to paginated API requests', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await mockCategories(page);
  const requests: URL[] = [];
  await page.route('**/api/catalog/adverts/**', async (route) => {
    requests.push(new URL(route.request().url()));
    await route.fulfill({
      json: {
        count: 20,
        next: '/api/catalog/adverts/?page=3',
        previous: null,
        results: [product],
      },
    });
  });

  await page.goto(
    '/catalogue?category=12&area=%D0%93%D0%B0%D0%BB%D0%B8%D1%86%D1%8C%D0%BA%D0%B8%D0%B9&availability=available&minPrice=10&maxPrice=25&sort=price-asc&page=2&q=tomato'
  );
  await expect(page.getByTestId('product-card-71')).toBeVisible();
  await expect
    .poll(() =>
      requests.some(
        (request) =>
          request.searchParams.get('page') === '2' &&
          request.searchParams.get('page_size') === '6'
      )
    )
    .toBe(true);
  const initial = requests.find(
    (request) =>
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
  await expect(page).toHaveURL(
    (url) =>
      url.searchParams.get('sort') === 'price-desc' &&
      !url.searchParams.has('page')
  );
  await expect
    .poll(() =>
      requests.some(
        (request) =>
          request.searchParams.get('page') === '1' &&
          request.searchParams.get('page_size') === '6' &&
          request.searchParams.get('ordering') === '-price'
      )
    )
    .toBe(true);
  const sorted = requests.find(
    (request) =>
      request.searchParams.get('page') === '1' &&
      request.searchParams.get('page_size') === '6' &&
      request.searchParams.get('ordering') === '-price'
  )!.searchParams;
  expect(sorted.get('page')).toBe('1');
  expect(sorted.get('ordering')).toBe('-price');
});

test('catalogue keeps filters while paging and restores the previous page from history', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockCategories(page);
  await page.route('**/api/catalog/adverts/**', (route) => {
    const params = new URL(route.request().url()).searchParams;
    expect(params.get('category')).toBe('12');
    expect(params.get('availability')).toBe('available');
    expect(params.get('page_size')).toBe('9');
    const secondPage = params.get('page') === '2';
    return route.fulfill({
      json: {
        count: 10,
        results: [{ ...product, id: secondPage ? 72 : 71 }],
      },
    });
  });

  await page.goto('/catalogue?category=12&availability=available');
  await expect(page.getByTestId('product-card-71')).toBeVisible();
  await page.getByRole('button', { name: 'Page 2', exact: true }).click();
  await expect(page).toHaveURL((url) => url.searchParams.get('page') === '2');
  await expect(page.getByTestId('product-card-72')).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('product-card-71')).toBeVisible();
  await page.goForward();
  await expect(page.getByTestId('product-card-72')).toBeVisible();
});

for (const { width, pageSize, lastPageSize } of [
  { width: 375, pageSize: 6, lastPageSize: 1 },
  { width: 1440, pageSize: 9, lastPageSize: 2 },
]) {
  test(`catalogue pagination keeps the viewport steady at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 812 });
    await mockCategories(page);
    const secondPage = Promise.withResolvers<void>();
    const lastPage = Promise.withResolvers<void>();
    await page.route('**/api/catalog/adverts/**', async (route) => {
      const params = new URL(route.request().url()).searchParams;
      const pageNumber = Number(params.get('page'));
      if (pageNumber === 2) await secondPage.promise;
      if (pageNumber === 3) await lastPage.promise;
      await route.fulfill({
        json: {
          count: pageSize * 2 + lastPageSize,
          results: Array.from(
            { length: pageNumber === 3 ? lastPageSize : pageSize },
            (_, index) => ({ ...product, id: pageNumber * 100 + index })
          ),
        },
      });
    });

    await page.goto('/catalogue?category=12');
    const pageTwo = page.getByRole('button', { name: 'Page 2', exact: true });
    await pageTwo.scrollIntoViewIfNeeded();
    const initialScroll = await page.evaluate(() => window.scrollY);
    expect(initialScroll).toBeGreaterThan(0);

    try {
      await pageTwo.click();
      await expect(page).toHaveURL(
        (url) => url.searchParams.get('page') === '2'
      );
      await expect(
        page.getByText('Завантажуємо оголошення…', { exact: true })
      ).toBeAttached();
      await expect(page.getByTestId('product-card-100')).toBeVisible();
      expect(await page.evaluate(() => window.scrollY)).toBe(initialScroll);
    } finally {
      secondPage.resolve();
    }

    await expect(page.getByTestId('product-card-200')).toBeVisible();
    await expect(page.getByTestId('product-card-100')).toHaveCount(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(initialScroll);

    const pagination = page.getByRole('navigation', { name: 'Pagination' });
    const paginationTop = () =>
      pagination.evaluate((element) => element.getBoundingClientRect().top);
    const initialPaginationTop = await paginationTop();

    try {
      await pagination.getByRole('button', { name: 'Next page' }).click();
      await expect(page).toHaveURL(
        (url) => url.searchParams.get('page') === '3'
      );
      await expect(page.getByTestId('product-card-200')).toBeVisible();
      expect(await paginationTop()).toBe(initialPaginationTop);
    } finally {
      lastPage.resolve();
    }

    await expect(page.getByTestId('product-card-200')).toHaveCount(0);
    await expect(page.getByTestId('product-card-300')).toBeInViewport();
    expect(
      Math.abs((await paginationTop()) - initialPaginationTop)
    ).toBeLessThan(2);

    await pagination.getByRole('button', { name: 'Previous page' }).click();
    await expect(page).toHaveURL((url) => url.searchParams.get('page') === '2');
    await expect(page.getByTestId('product-card-200')).toBeVisible();
    await expect(page.getByTestId('product-card-300')).toHaveCount(0);
    expect(
      Math.abs((await paginationTop()) - initialPaginationTop)
    ).toBeLessThan(2);
  });
}

test('catalogue handles invalid price filters in the form and shared links', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockCategories(page);
  const requests: URLSearchParams[] = [];
  await page.route('**/api/catalog/adverts/**', (route) => {
    const params = new URL(route.request().url()).searchParams;
    requests.push(params);
    return route.fulfill({ json: { count: 1, results: [product] } });
  });

  await page.goto(
    '/catalogue?category=invalid&minPrice=20&maxPrice=10&page=10001'
  );
  await expect(page.getByTestId('product-card-71')).toBeVisible();
  expect(requests[0].get('category')).toBeNull();
  expect(requests[0].get('min_price')).toBeNull();
  expect(requests[0].get('max_price')).toBeNull();
  expect(requests[0].get('page')).toBe('1');

  const filter = page.getByRole('complementary', { name: 'Фільтр оголошень' });
  const minimum = filter.getByLabel('Мінімальна ціна');
  await minimum.fill('1.234');
  await filter.getByRole('button', { name: 'Ок', exact: true }).click();
  await expect(filter.getByRole('alert')).toHaveText('Перевірте межі ціни.');
  expect(requests).toHaveLength(1);

  await minimum.fill('.25');
  await filter.getByRole('button', { name: 'Ок', exact: true }).click();
  await expect(page).toHaveURL(
    (url) => url.searchParams.get('minPrice') === '0.25'
  );
  await expect.poll(() => requests.at(-1)?.get('min_price')).toBe('0.25');
  await expect(filter.getByRole('alert')).toHaveCount(0);
});

test('catalogue counts filtered results from an unpaginated response', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockCategories(page);
  await page.route('**/api/catalog/adverts/**', (route) =>
    route.fulfill({
      json: [product, { ...product, id: 72, availability: 'order' }],
    })
  );

  await page.goto('/catalogue?availability=available&page=4');
  await expect(page.getByTestId('product-card-71')).toBeVisible();
  await expect(page.getByTestId('product-card-72')).toHaveCount(0);
  await expect(page.getByText('Всього: 1', { exact: true })).toBeVisible();
  await expect(page).toHaveURL((url) => !url.searchParams.has('page'));
});

test('a late retry cannot replace the seller catalogue after sorting', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await mockCategories(page);
  const retryResponses: Array<() => Promise<void>> = [];
  let mobileRequests = 0;
  await page.route('**/api/catalog/adverts/**', (route) => {
    const params = new URL(route.request().url()).searchParams;
    expect(params.get('owner')).toBe('901');
    if (params.get('page_size') !== '6') return route.abort();
    if (params.get('ordering') === 'price') {
      return route.fulfill({
        json: { count: 1, results: [{ ...product, id: 72 }] },
      });
    }
    mobileRequests += 1;
    if (mobileRequests === 1) return route.fulfill({ status: 503, json: {} });
    retryResponses.push(() =>
      route.fulfill({ json: { count: 1, results: [product] } })
    );
  });

  await page.goto('/catalogue-seller?owner=901');
  await page.getByRole('button', { name: 'Спробувати ще раз' }).click();
  await expect.poll(() => retryResponses.length).toBe(1);
  await page.getByRole('button', { name: 'Сортування' }).click();
  await page.getByRole('button', { name: 'Від дешевих до дорогих' }).click();
  await expect(page.getByTestId('product-card-72')).toBeVisible();
  await retryResponses[0]();

  await expect(page).toHaveURL(
    (url) =>
      url.searchParams.get('owner') === '901' &&
      url.searchParams.get('sort') === 'price-asc'
  );
  await expect(page.getByTestId('product-card-72')).toBeVisible();
  await expect(page.getByTestId('product-card-71')).toHaveCount(0);
});

test('checkout preserves entered details when the cart quantity changes', async ({
  page,
}) => {
  await seedCart(page);
  await page.goto('/order-details');

  const name = page.getByLabel('Ім’я та прізвище');
  const city = page.getByLabel('Ваше місто');
  await name.fill('Олена Покупець');
  await city.fill('Львів');
  await page
    .getByRole('button', { name: `Збільшити кількість ${product.name}` })
    .click();

  await expect(page.getByTestId('quantity-71')).toHaveText('3');
  await expect(page.getByTestId('order-total')).toContainText('37,5');
  await expect(name).toHaveValue('Олена Покупець');
  await expect(city).toHaveValue('Львів');
});

test('checkout retries with one idempotency key and confirms only a valid server order', async ({
  page,
}) => {
  await seedCart(page);
  const orderRequests: Array<{
    key: string | undefined;
    body: Record<string, unknown>;
  }> = [];
  await page.route('**/api/orders/', async (route) => {
    orderRequests.push({
      key: route.request().headers()['idempotency-key'],
      body: route.request().postDataJSON(),
    });
    if (orderRequests.length === 1) {
      await route.fulfill({
        status: 503,
        json: { detail: 'Temporary failure' },
      });
      return;
    }
    if (orderRequests.length === 2) {
      await route.fulfill({
        status: 201,
        json: { id: 'unverified', status: 'pending' },
      });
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
  await expect(page.getByTestId('order-submit-error')).toContainText(
    'Не вдалося підтвердити замовлення'
  );
  await expect(page.getByTestId('order-confirmation')).toHaveCount(0);
  await submit.click();
  await expect(page.getByTestId('order-submit-error')).toContainText(
    'некоректне підтвердження'
  );
  await expect(page.getByTestId('order-confirmation')).toHaveCount(0);
  await submit.click();

  await expect(page.getByTestId('order-confirmation')).toBeVisible();
  await expect(page.getByTestId('confirmed-order-id')).toHaveText('ORDER-842');
  await expect(page.getByTestId('confirmed-order-total')).toContainText('25');
  const confirmation = page.getByTestId('order-confirmation');
  await expect(
    confirmation.getByText(product.name, { exact: true })
  ).toBeVisible();
  await expect(
    confirmation.getByText('Самовивіз', { exact: true })
  ).toBeVisible();
  await expect(
    confirmation.getByText('Олена Покупець', { exact: true })
  ).toBeVisible();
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
  expect(
    orderRequests[0].body.delivery as Record<string, unknown>
  ).not.toHaveProperty('warehouse');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('sviy-buyer-cart-v1')))
    .toBe('[]');
});

test('checkout sends Nova Poshta branch fields only for branch delivery', async ({
  page,
}) => {
  await seedCart(page);
  await page.route(
    (url) => url.pathname === '/api/delivery',
    (route) => {
      const kind = new URL(route.request().url()).searchParams.get('kind');
      if (kind === 'cities') {
        return route.fulfill({ json: [{ ref: 'city-lviv', name: 'Львів' }] });
      }
      if (kind === 'warehouses') {
        return route.fulfill({
          json: [{ ref: 'warehouse-1', name: 'Відділення №1' }],
        });
      }
      return route.fulfill({ status: 400, json: [] });
    }
  );
  let orderPayload: Record<string, unknown> | null = null;
  await page.route('**/api/orders/', async (route) => {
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
  const requests: Array<{
    key: string | undefined;
    body: Record<string, unknown>;
  }> = [];
  await page.route('**/api/orders/', async (route) => {
    requests.push({
      key: route.request().headers()['idempotency-key'],
      body: route.request().postDataJSON(),
    });
    if (requests.length < 3) {
      await route.fulfill({
        status: 503,
        json: { detail: 'Temporary failure' },
      });
      return;
    }
    await route.fulfill({
      status: 201,
      json: { id: 'ORDER-844', status: 'created' },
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
  await expect(page.getByTestId('order-submit-error')).toBeVisible();
  const firstKey = requests[0].key;
  await page
    .getByLabel('Залишити коментар')
    .fill('Зателефонуйте перед доставкою');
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
