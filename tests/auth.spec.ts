import { expect, test } from '@playwright/test';

import { addTestSession } from './account-session';

const origin = 'http://127.0.0.1:3190';
const seller = {
  full_name: 'Seller Example',
  email: 'seller@example.test',
  phone: '+38 (050) 123 4567',
  address: { city: 'Київ', street: 'Січових', number: '12' },
};

test('personal office redirects when refresh is invalid', async ({ page }) => {
  await addTestSession(page, origin);
  await page.route('**/api/auth/refresh', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({
        error: {
          code: 'unauthenticated',
          message: 'Сеанс завершився. Увійдіть знову.',
        },
      }),
    })
  );

  await page.goto('/personal-office/profile');

  await expect(page).toHaveURL(/\/signin$/);
  await expect(page.getByLabel("Ім'я")).toHaveCount(0);
});

test('auth mutation rejects a foreign Origin', async ({ request }) => {
  const response = await request.post(`${origin}/api/auth/login`, {
    headers: { Origin: 'https://attacker.example' },
    data: { email: 'seller@example.test', password: 'anything' },
  });

  expect(response.status()).toBe(403);
  await expect(response.json()).resolves.toMatchObject({
    error: { code: 'forbidden' },
  });
});

test('profile form keeps unsaved values when viewport changes', async ({
  page,
}) => {
  await addTestSession(page, origin);
  await page.route('**/api/auth/refresh', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ access: 'mock-access', user: seller }),
    })
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/personal-office/profile');

  const firstName = page.getByLabel("Ім'я");
  await expect(firstName).toHaveValue('Seller');
  await firstName.fill('Unsaved');

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByLabel("Ім'я")).toHaveValue('Unsaved');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByLabel("Ім'я")).toHaveValue('Unsaved');
});

test('password recovery only confirms after mocked requests succeed', async ({
  page,
}) => {
  await page.route('**/api/auth/refresh', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({
        error: { code: 'unauthenticated', message: 'Сеанс завершився.' },
      }),
    })
  );

  let resetPayload: unknown;
  await page.route('**/api/auth/password-reset', async (route) => {
    resetPayload = route.request().postDataJSON();
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    });
  });

  await page.goto('/signin-forgot');
  await page.getByLabel('Електронна пошта').fill('seller@example.test');
  await page.getByRole('button', { name: 'Надіслати' }).click();
  await expect(
    page.getByRole('heading', { name: 'Перевірте ваш email' })
  ).toBeVisible();
  expect(resetPayload).toEqual({ email: 'seller@example.test' });

  let confirmationPayload: unknown;
  await page.route('**/api/auth/password-reset-confirm', async (route) => {
    confirmationPayload = route.request().postDataJSON();
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ ok: true }),
    });
  });

  await page.getByRole('link', { name: 'Встановити новий пароль' }).click();
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === '/recover-password' &&
      url.searchParams.get('email') === 'seller@example.test'
  );
  await expect(
    page.getByRole('heading', { name: 'Встановити новий пароль', exact: true })
  ).toBeVisible();
  await expect(page.getByLabel('Електронна пошта')).toHaveCount(0);
  await page.getByLabel('Код підтвердження').fill('01234567');
  await page.getByLabel('Введіть новий пароль').fill('SecurePass123');
  await page.getByRole('button', { name: 'Підтвердити' }).click();

  await expect(
    page.getByRole('heading', { name: 'Ваш пароль змінено' })
  ).toBeVisible();
  expect(confirmationPayload).toEqual({
    email: 'seller@example.test',
    code: '01234567',
    password: 'SecurePass123',
  });
});

test('password reset confirmation requires the email address', async ({
  request,
}) => {
  const response = await request.post(
    `${origin}/api/auth/password-reset-confirm`,
    {
      headers: { Origin: origin },
      data: { code: '01234567', password: 'SecurePass123' },
    }
  );

  expect(response.status()).toBe(400);
  await expect(response.json()).resolves.toMatchObject({
    error: { code: 'validation' },
  });
});

test('login uses the BFF and does not restore credentials from legacy storage', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('token', 'legacy-value'));
  await page.route('**/api/auth/refresh', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({
        error: { code: 'unauthenticated', message: 'Увійдіть знову.' },
      }),
    })
  );
  await page.route('**/api/auth/login', async (route) => {
    await route.fulfill({
      contentType: 'application/json',
      headers: {
        'Set-Cookie':
          'sviy_refresh=mock-refresh; HttpOnly; Path=/; SameSite=Lax',
      },
      body: JSON.stringify({ access: 'mock-access', user: seller }),
    });
  });

  await page.goto('/signin');
  await page.getByLabel('Електронна пошта').fill(seller.email);
  await page.getByLabel('Пароль', { exact: true }).fill('SecurePass123');
  await page
    .getByRole('main')
    .getByRole('button', { name: 'Увійти', exact: true })
    .click();

  await expect(
    page.getByRole('heading', {
      name: /Авторизація seller@example\.test пройшла успішно/,
    })
  ).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull();
});
