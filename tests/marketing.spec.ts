import { expect, test } from '@playwright/test';

test('advertising inquiry preserves contacts on failure and confirms acceptance', async ({
  page,
}) => {
  let attempts = 0;
  await page.route('**/api/marketing/inquiries/', (route) => {
    attempts++;
    expect(route.request().postDataJSON()).toEqual({
      email: 'advert@example.test',
      phone: '+380961234567',
      text: 'Реклама ферми',
    });
    return route.fulfill({ status: attempts === 1 ? 503 : 202, json: {} });
  });
  await page.goto('/marketing');
  await page.getByRole('button', { name: 'Замовити рекламу' }).click();
  const dialog = page.getByRole('dialog', { name: 'Замовити рекламу' });
  await dialog.getByLabel('Електронна пошта').fill('advert@example.test');
  await dialog.getByLabel('Телефон').fill('+380961234567');
  await dialog.getByLabel('Коментар').fill('Реклама ферми');
  await dialog.getByRole('button', { name: 'Надіслати' }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.getByLabel('Телефон')).toHaveValue('+380961234567');
  await dialog.getByRole('button', { name: 'Надіслати' }).click();
  await expect(dialog.getByRole('status')).toContainText('прийнято');
  expect(attempts).toBe(2);
});
