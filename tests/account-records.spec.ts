import { expect, test } from '@playwright/test';

import { addTestSession } from './account-session';

const authenticatedSeller = {
  access: 'mock-access',
  user: {
    full_name: 'Seller Example',
    email: 'seller@example.test',
    phone: '+38 (050) 123 4567',
    address: { city: 'Львів', street: 'Зелена', number: '1' },
  },
};

function orderRecord(id: string, number: string, name: string, status = 'new') {
  return {
    id,
    number,
    status,
    created_at: '2026-12-03T10:20:00Z',
    total: 450,
    currency: '₴',
    payment_method: 'Під час отримання',
    delivery: {
      method: 'Нова Пошта',
      city: 'Львів',
      warehouse: 'Відділення 25',
    },
    comment: 'Зателефонувати перед доставкою',
    buyer: {
      name: 'Покупець із сервера',
      phone: '+380000000001',
      email: 'buyer@example.test',
    },
    seller: {
      name: 'Продавець із сервера',
      location: 'Львів',
      phone: '+380000000002',
      email: 'seller@example.test',
    },
    items: [
      {
        id: `${id}-item`,
        advert_id: 50,
        name,
        quantity: 2,
        unit_price: 225,
        total: 450,
        image_url: '/mock-item.jpg',
      },
    ],
  };
}

test.beforeEach(async ({ page, baseURL }) => {
  await addTestSession(page, baseURL!);
  await page.route('**/api/auth/refresh', (route) =>
    route.fulfill({ json: authenticatedSeller })
  );
  await page.route('**/api/account/user/**', (route) =>
    route.fulfill({ json: authenticatedSeller.user })
  );
});

test('saved listings can be searched, filtered and sorted in the account', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const listings = [
    { id: 501, name: 'Мед квітковий', category: 12, price: '220', unit: 'pcs' },
    { id: 502, name: 'Яблука', category: 13, price: '75', unit: 'kg' },
  ];
  await page.addInitScript(() => {
    localStorage.setItem('sviy-buyer-favorites-v1', JSON.stringify([501, 502]));
  });
  await page.route('**/api/catalog/category/', (route) =>
    route.fulfill({
      json: {
        results: [
          { id: 12, name: 'Мед' },
          { id: 13, name: 'Фрукти' },
        ],
      },
    })
  );
  await page.route('**/api/catalog/adverts/*/', (route) => {
    const listing = listings.find(({ id }) =>
      new URL(route.request().url()).pathname.endsWith(`/${id}/`)
    );
    return route.fulfill({
      json: { ...listing, availability: 'available', created_at: '2026-01-01' },
    });
  });

  await page.goto('/personal-office/selected');
  const cards = page.locator('article[data-testid^="product-card-"]');
  await expect(cards).toHaveCount(2);
  await expect(page.getByText('Всього: 2')).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Pagination' })
  ).toHaveCount(0);

  const search = page.getByRole('searchbox', {
    name: 'Пошук обраних оголошень',
  });
  await search.fill('яблука');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAttribute(
    'data-testid',
    'product-card-502'
  );
  await search.clear();

  await page
    .getByRole('combobox', { name: 'Сортування обраних оголошень' })
    .click();
  await page.getByRole('option', { name: 'Від дешевих до дорогих' }).click();
  await expect(cards.first()).toHaveAttribute(
    'data-testid',
    'product-card-502'
  );

  await page
    .getByRole('combobox', { name: 'Категорія обраних оголошень' })
    .click();
  await page.getByRole('option', { name: 'Мед', exact: true }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAttribute(
    'data-testid',
    'product-card-501'
  );
});

test('purchases use server data and paginate one stable record at a time', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let purchaseRequests = 0;
  let cancelRequests = 0;
  let reviewRequests = 0;
  await page.route('**/api/orders/mine/**', async (route) => {
    purchaseRequests += 1;
    const url = new URL(route.request().url());
    const requestedPage = Number(url.searchParams.get('page') ?? '1');
    const record =
      requestedPage === 1
        ? orderRecord('purchase-1', '701', 'Серверні яблука')
        : orderRecord('purchase-2', '702', 'Серверні груші');
    await route.fulfill({
      json: {
        count: 2,
        next: requestedPage === 1 ? '?page=2' : null,
        previous: requestedPage === 2 ? '?page=1' : null,
        results: [record],
      },
    });
  });
  await page.route('**/api/orders/purchase-1/cancel/', async (route) => {
    cancelRequests += 1;
    await route.fulfill({ status: 204, body: '' });
  });
  await page.route('**/api/reviews/', async (route) => {
    reviewRequests += 1;
    await route.fulfill({
      status: 201,
      json: {
        id: 'review-created',
        direction: 'written',
        rating: 5,
        created_at: '2026-12-03T11:00:00Z',
        comment: 'Гарний товар.',
        status: 'published',
        can_delete: false,
        product: { id: 50, name: 'Серверні яблука' },
        author: { name: 'Seller Example' },
      },
    });
  });
  page.on('dialog', (dialog) => dialog.accept());

  await page.goto('/personal-office/my-purchases');
  await expect(
    page.getByText('Замовлення №701', { exact: true })
  ).toBeVisible();
  await expect(page.getByText('Серверні яблука', { exact: true })).toHaveCount(
    0
  );
  await page.getByRole('button', { name: 'Деталі' }).click();
  await expect(
    page.getByText('Серверні яблука', { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText('Покупець із сервера', { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText('Продавець із сервера', { exact: true })
  ).toBeVisible();
  await expect(page.getByText('Поліна Ващук')).toHaveCount(0);

  await page.getByRole('button', { name: 'Залишити відгук' }).click();
  const reviewDialog = page.getByRole('dialog', {
    name: 'Залишити відгук про товар',
  });
  await reviewDialog.getByRole('button', { name: '5 з 5 зірок' }).click();
  await reviewDialog.getByLabel('Ваш коментар').fill('Гарний товар.');
  await reviewDialog.getByRole('button', { name: 'Залишити відгук' }).click();
  await expect(reviewDialog.getByRole('status')).toContainText(
    'Відгук збережено сервером'
  );
  await reviewDialog.getByRole('button', { name: 'Готово' }).click();
  expect(reviewRequests).toBe(1);

  await page.getByRole('button', { name: 'Скасувати замовлення' }).click();
  await expect(page.getByText('Скасовано', { exact: true })).toBeVisible();
  expect(cancelRequests).toBe(1);

  await page.getByRole('button', { name: 'Наступна' }).click();
  await expect(
    page.getByText('Замовлення №702', { exact: true })
  ).toBeVisible();
  await expect(page.getByText('Замовлення №701', { exact: true })).toHaveCount(
    0
  );
  await page.getByRole('button', { name: 'Попередня' }).click();
  await expect(
    page.getByText('Замовлення №701', { exact: true })
  ).toBeVisible();
  await expect(page.getByText('Замовлення №701', { exact: true })).toHaveCount(
    1
  );
  expect(purchaseRequests).toBeGreaterThanOrEqual(3);
});

test('sale status changes only after the server confirms the update', async ({
  page,
}) => {
  let updateRequests = 0;
  await page.route('**/api/orders/selling/**', (route) =>
    route.fulfill({
      json: {
        count: 1,
        results: [orderRecord('sale-3', '803', 'Мед із пасіки', 'inprogress')],
      },
    })
  );
  await page.route('**/api/orders/sale-3/status/', async (route) => {
    updateRequests += 1;
    if (updateRequests === 1) {
      await route.fulfill({
        status: 503,
        json: { detail: 'Спробуйте пізніше.' },
      });
      return;
    }
    await route.fulfill({ json: { id: 'sale-3', status: 'fulfilled' } });
  });
  page.on('dialog', (dialog) => dialog.accept());

  await page.goto('/personal-office/my-sales');
  await expect(
    page.getByText('Замовлення №803', { exact: true })
  ).toBeVisible();
  const saleCard = page
    .locator('article')
    .filter({ hasText: 'Замовлення №803' });
  const statusSelect = page.getByRole('combobox', {
    name: 'Статус замовлення',
  });
  await statusSelect.click();
  await page.getByRole('option', { name: 'Виконано' }).click();
  await expect(saleCard.getByRole('alert')).toContainText('Спробуйте пізніше');
  await expect(
    saleCard.getByText('В роботі', { exact: true }).first()
  ).toBeVisible();
  await expect(saleCard.getByText('Виконано', { exact: true })).toHaveCount(0);

  await statusSelect.click();
  await page.getByRole('option', { name: 'Виконано' }).click();
  await expect(
    saleCard.getByText('Виконано', { exact: true }).first()
  ).toBeVisible();
  expect(updateRequests).toBe(2);
});

test('review removal waits for a successful response and reloads the list', async ({
  page,
}) => {
  let deleteRequests = 0;
  let deleted = false;
  const review = {
    id: 'review-4',
    direction: 'written',
    rating: 5,
    created_at: '2026-12-01T10:00:00Z',
    comment: 'Серверний відгук про товар.',
    status: 'published',
    can_delete: true,
    product: { id: 501, name: 'Серверний мед', image_url: '/mock-honey.jpg' },
    author: { name: 'Seller Example' },
  };
  await page.route('**/api/reviews/mine/**', (route) => {
    const results = deleted ? [] : [review];
    return route.fulfill({
      json: {
        count: results.length,
        results,
      },
    });
  });
  await page.route('**/api/reviews/review-4/', async (route) => {
    deleteRequests += 1;
    if (deleteRequests === 1) {
      await route.fulfill({
        status: 503,
        json: { detail: 'Не вдалося видалити.' },
      });
      return;
    }
    deleted = true;
    await route.fulfill({ status: 204, body: '' });
  });
  page.on('dialog', (dialog) => dialog.accept());

  await page.goto('/personal-office/reviews');
  await expect(page.getByText('Серверний мед', { exact: true })).toBeVisible();
  const reviewCard = page
    .locator('article')
    .filter({ hasText: 'Серверний мед' });
  await page.getByRole('button', { name: 'Деталі' }).click();
  await page.getByRole('button', { name: 'Видалити відгук' }).click();
  await expect(reviewCard.getByRole('alert')).toContainText(
    'Не вдалося видалити'
  );
  await expect(page.getByText('Серверний мед', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Видалити відгук' }).click();
  await expect(page.getByText('Відгуків не знайдено.')).toBeVisible();
  expect(deleteRequests).toBe(2);
});
