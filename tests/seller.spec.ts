import { expect, test } from '@playwright/test';

import { addTestSession } from './account-session';

test('seller retries a failed photo upload without creating a duplicate advert', async ({
  page,
  baseURL,
}) => {
  await addTestSession(page, baseURL!);
  let advertRequests = 0;
  let photoRequests = 0;
  let catalogRequests = 0;
  let advertPayload: Record<string, unknown> | null = null;

  await page.route('**/api/auth/refresh', (route) =>
    route.fulfill({
      json: {
        access: 'test-access',
        user: {
          full_name: 'Seller Test',
          email: 'seller@example.test',
          phone: '+38 (050) 123 4567',
        },
      },
    })
  );
  await page.route('**/api/account/user/**', (route) =>
    route.fulfill({
      json: {
        full_name: 'Seller Test',
        email: 'seller@example.test',
        phone: '+38 (050) 123 4567',
      },
    })
  );
  await page.route('**/api/catalog/category/', (route) => {
    catalogRequests += 1;
    return route.fulfill({
      json: {
        results: [
          {
            id: 11,
            name: 'Фермерські овочі',
            sub_categories: [{ id: 12, name: 'Томати', sub_categories: [] }],
          },
        ],
      },
    });
  });
  await page.route('**/api/catalog/adverts/', async (route) => {
    advertRequests += 1;
    advertPayload = route.request().postDataJSON();
    await route.fulfill({ status: 201, json: { id: 42 } });
  });
  await page.route(
    (url) => url.pathname === '/api/catalog/adverts/mine/',
    (route) =>
      route.fulfill({
        json: {
          results: [
            {
              id: 42,
              category: 12,
              name: 'Домашні томати',
              descr: '',
              price: '250',
              unit: '',
              availability: 'available',
              location: 'Весь Львів',
              delivery_methods: ['pickup'],
              delivery_comment: '',
              payment_methods: [],
              payment_card: '',
              payment_comment: '',
              photos: [{ id: 99, url: '/media/seller-photo.jpg' }],
            },
          ],
        },
      })
  );
  await page.route('**/api/catalog/images/multiple_create/', async (route) => {
    photoRequests += 1;
    if (photoRequests === 1) {
      await route.fulfill({
        status: 503,
        json: { detail: 'Temporary photo service failure.' },
      });
      return;
    }

    await route.fulfill({
      status: 201,
      json: { data: [{ id: 99, url: '/media/seller-photo.jpg' }] },
    });
  });

  await page.goto('/personal-office/new-ad');

  await page.getByLabel(/Назва оголошення/).fill('Домашні томати');
  await page.getByRole('combobox', { name: /Категорія/ }).click();
  await page.getByRole('option', { name: 'Фермерські овочі' }).click();
  await page
    .getByRole('combobox', { name: 'Підкатегорія', exact: true })
    .click();
  await page.getByRole('option', { name: 'Томати', exact: true }).click();
  await page.getByLabel(/Опис товару/).fill('Свіжі домашні томати');
  await page.getByRole('button', { name: 'Каталог', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Увесь каталог' })).toBeVisible();
  expect(catalogRequests).toBe(1);
  await page.getByRole('button', { name: 'Каталог', exact: true }).click();
  await page.getByLabel(/Вартість/).fill('250');
  await page.getByRole('combobox', { name: /Наявність/ }).click();
  await page.getByRole('option', { name: 'В наявності' }).click();
  await page
    .getByRole('combobox', { name: /Місце розташування товару/ })
    .click();
  await page.getByRole('option', { name: 'Весь Львів' }).click();
  await page.getByLabel('Самовивіз').check();
  await page
    .getByLabel('Додати фото 1')
    .setInputFiles('src/assets/images/product-info/chili-peppers.jpeg');

  await page.getByRole('button', { name: 'Опублікувати' }).click();
  await expect(
    page
      .locator('form')
      .getByRole('alert')
      .filter({ hasText: 'фото не завантажено' })
  ).toContainText('1 фото не завантажено');
  await expect(
    page.getByRole('button', { name: 'Повторити завантаження фото' })
  ).toBeVisible();

  await page
    .getByRole('button', { name: 'Повторити завантаження фото' })
    .click();

  await expect(
    page.getByRole('dialog', { name: 'Оголошення додано' })
  ).toBeVisible();
  await page.getByRole('button', { name: 'Мої оголошення' }).click();
  await expect(page).toHaveURL(/\/personal-office\/my-ads$/);
  await expect(page.getByText('Домашні томати', { exact: true })).toBeVisible();
  const photo = page.getByRole('img', { name: 'Домашні томати', exact: true });
  await expect(photo).not.toHaveJSProperty('naturalWidth', 0);
  await page.reload();
  await expect(
    page.getByRole('link', { name: 'Домашні томати' })
  ).toBeVisible();
  await expect(photo).not.toHaveJSProperty('naturalWidth', 0);
  expect(advertRequests).toBe(1);
  expect(photoRequests).toBe(2);
  expect(advertPayload).toMatchObject({ category: 12, name: 'Домашні томати' });
  expect(advertPayload).not.toHaveProperty('owner');
});
