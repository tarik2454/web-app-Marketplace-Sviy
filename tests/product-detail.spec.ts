import { expect, test, type Page } from '@playwright/test';

const product = {
  id: 42,
  name: 'Медовий набір',
  descr: 'Набір локального меду з трьох сортів.',
  price: 240,
  unit: 'pcs',
  availability: 'available',
  location: 'Київ',
  owner: 9,
  images: [],
};

const otherSellerProduct = {
  ...product,
  id: 43,
  name: 'Липовий мед',
  descr: 'Мед від того самого продавця.',
};

async function mockBuyerApi(page: Page) {
  await page.route('**/api/auth/refresh', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({
        error: { code: 'unauthenticated', message: 'Увійдіть знову.' },
      }),
    })
  );

  await page.route(
    (url) => new URL(url).pathname.startsWith('/api/catalog/adverts'),
    (route) => {
      const requestUrl = new URL(route.request().url());
      const isDetail = requestUrl.pathname.endsWith(`/${product.id}/`);
      if (isDetail) {
        return route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify(product),
        });
      }

      const sellerProducts = requestUrl.searchParams.get('owner') === '9';
      return route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({
          count: sellerProducts ? 1 : 0,
          next: null,
          previous: null,
          results: sellerProducts ? [otherSellerProduct] : [],
        }),
      });
    }
  );
}

test('product detail shows a skeleton until the product arrives', async ({
  page,
}) => {
  await mockBuyerApi(page);
  const pending = Promise.withResolvers<void>();
  await page.route('**/api/catalog/adverts/42/', async (route) => {
    await pending.promise;
    await route.fulfill({ json: product });
  });

  const loading = page
    .getByRole('status')
    .filter({ hasText: 'Завантажуємо оголошення…' });
  try {
    await page.goto('/product-card/42');
    await expect(loading.locator('[aria-hidden="true"]').first()).toBeVisible();
    await expect(loading.getByText('Завантажуємо оголошення…')).toHaveClass(
      'sr-only'
    );
  } finally {
    pending.resolve();
  }

  await expect(page.getByRole('heading', { name: product.name })).toBeVisible();
  await expect(loading).toHaveCount(0);
});

test('product detail actions share cart and favorite state and link to seller', async ({
  page,
}) => {
  await mockBuyerApi(page);
  await page.goto('/product-card/42');

  await expect(page.getByRole('heading', { name: product.name })).toBeVisible();
  await expect(page.getByText(product.descr)).toBeVisible();
  await expect(page.getByTestId('product-availability')).toHaveText(
    'В наявності'
  );

  await page
    .getByRole('button', { name: `Збільшити кількість ${product.name}` })
    .click();
  await expect(
    page.locator(`output[aria-label="Кількість ${product.name}"]`)
  ).toHaveText('2');

  const addFavorite = page.getByRole('button', {
    name: `Додати ${product.name} в обране`,
  });
  const removeFavorite = page.getByRole('button', {
    name: `Видалити ${product.name} з обраного`,
  });
  await expect(addFavorite.locator('svg path')).toHaveCSS('fill', 'none');
  await addFavorite.click();
  await expect(removeFavorite).toHaveAttribute('aria-pressed', 'true');
  await expect(removeFavorite.locator('svg path')).toHaveCSS(
    'fill',
    'rgb(249, 115, 22)'
  );

  await page
    .getByRole('button', { name: `Додати ${product.name} в кошик` })
    .click();
  await expect(page.getByTestId('product-cart-quantity')).toHaveText(
    'У кошику: 2'
  );

  await page.getByRole('link', { name: 'Оголошення продавця' }).click();
  await expect(page).toHaveURL(/\/catalogue-seller\?owner=9$/);
  await expect(
    page.getByRole('heading', { name: 'Оголошення продавця №9' })
  ).toBeVisible();
  await expect(page.getByTestId('product-card-43')).toBeVisible();

  await page.getByRole('button', { name: 'Обране, товарів: 1' }).click();
  await expect(page).toHaveURL(/\/favorites$/);
  await expect(removeFavorite.locator('svg path')).toHaveCSS(
    'fill',
    'rgb(255, 152, 0)'
  );
});

test('legacy product-card route explains when no product is selected', async ({
  page,
}) => {
  await mockBuyerApi(page);
  await page.goto('/product-card');

  await expect(
    page.getByRole('heading', { name: 'Оголошення не вибрано' })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Перейти до каталогу' })
  ).toHaveAttribute('href', '/catalogue');
});
