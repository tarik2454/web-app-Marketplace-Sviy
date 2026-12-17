import { expect, test } from '@playwright/test';

test('delivery rejects unknown directories and malformed references before contacting the carrier', async ({
  request,
}) => {
  for (const query of ['kind=unknown', 'kind=warehouses&city=missing']) {
    const response = await request.get('/api/delivery?' + query);
    expect(response.status()).toBe(400);
  }
  expect((await request.get('/api/delivery?kind=cities')).status()).toBe(503);
});

test('checkout loads the selected directory and submits the courier address', async ({
  page,
}) => {
  const calls: string[] = [];
  const city = '07d129cd-ab11-42d4-bec1-ae076183b290';
  const street = 'eb3b0702-ea7c-4cc7-8015-75929081ffab';
  await page.addInitScript(() =>
    localStorage.setItem(
      'sviy-buyer-cart-v1',
      JSON.stringify([{ productId: 7, quantity: 1 }])
    )
  );
  await page.route('**/api/catalog/adverts/7/', (route) =>
    route.fulfill({
      json: {
        id: 7,
        name: 'Томати',
        price: 15,
        availability: 'available',
      },
    })
  );
  await page.route(
    (url) => url.pathname === '/api/delivery',
    (route) => {
      const params = new URL(route.request().url()).searchParams;
      const kind = params.get('kind')!;
      calls.push(kind);
      if (kind === 'cities')
        return route.fulfill({ json: [{ ref: city, name: 'Львів' }] });
      expect(params.get('city')).toBe(city);
      return route.fulfill({
        json: kind === 'streets' ? [{ ref: street, name: 'Галицька' }] : [],
      });
    }
  );
  let delivery: unknown;
  await page.route('**/api/orders/', (route) => {
    delivery = route.request().postDataJSON().delivery;
    return route.fulfill({
      status: 201,
      json: { id: 801, status: 'accepted' },
    });
  });
  await page.goto('/order-details');
  await page.getByLabel('Ім’я та прізвище').fill('Олена Покупець');
  await page.getByLabel('Ваше місто').fill('Львів');
  expect(calls).toEqual([]);
  await page.getByRole('radio', { name: 'Доставка на Нову Пошту' }).check();
  await page.getByLabel('Кур’єр на вашу адресу').check();
  await page.getByLabel('Місто доставки').selectOption(city);
  await page.getByLabel('Вулиця').selectOption(street);
  await page.getByLabel('Дім').fill('10');
  await page
    .getByRole('radio', { name: 'Оплата під час отримання товару' })
    .check();
  await page.getByRole('button', { name: 'Підтвердити замовлення' }).click();
  await expect(page.getByTestId('order-confirmation')).toBeVisible();
  expect(calls).toEqual(['cities', 'streets']);
  expect(delivery).toEqual({
    method: 'Доставка на Нову Пошту',
    city,
    street,
    home_address: '10',
  });
});
