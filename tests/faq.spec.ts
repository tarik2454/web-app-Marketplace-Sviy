import { expect, test } from '@playwright/test';

test('FAQ displays one heading and expands one answer at a time', async ({
  page,
}) => {
  await page.goto('/questions-answers');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  const first = page.getByRole('button', { name: 'Що таке СВІЙ маркетплейс?' });
  const delivery = page.getByRole('button', { name: 'Як СВІЙ доставляє?' });
  await first.click();
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await delivery.click();
  await expect(first).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#answer-3 a')).toHaveAttribute(
    'href',
    '/delivery'
  );
  await delivery.click();
  await expect(page.locator('#answer-3')).toBeHidden();
});
