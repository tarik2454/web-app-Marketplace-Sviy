import { expect, test } from '@playwright/test';

const products = [
  {
    id: 901,
    name: 'Коротка назва',
    descr: '',
    price: '12',
    unit: 'pcs',
    availability: 'available',
    location: 'Київ',
    owner: 9,
    images: [],
  },
  {
    id: 902,
    name: 'Назва з більшою кількістю слів для перевірки переносу',
    descr:
      'Довший опис товару з кількома рядками тексту для перевірки однакової висоти кнопок у картках одного ряду.',
    price: '24',
    unit: 'pcs',
    availability: 'available',
    location: 'Львівський район',
    owner: 9,
    images: [],
  },
  {
    id: 903,
    name: 'Ще один товар',
    descr: 'Короткий опис.',
    price: '36',
    unit: 'pcs',
    availability: 'available',
    location: 'Одеса',
    owner: 9,
    images: [],
  },
];

test('catalogue cards retain the original cart button size and corner link', async ({
  page,
}) => {
  await page.route('**/api/catalog/category/', route =>
    route.fulfill({ json: { results: [] } })
  );
  await page.route('**/api/catalog/adverts/**', route =>
    route.fulfill({
      json: {
        count: products.length,
        next: null,
        previous: null,
        results: products,
      },
    })
  );

  for (const [index, width] of [375, 768, 1440].entries()) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/catalogue');

    const cards = page.locator('article[data-testid^="product-card-"]');
    await expect(cards).toHaveCount(products.length);
    await expect(cards.first()).toBeVisible();

    await page.mouse.move(0, 0);
    for (const card of await cards.all()) {
      const action = card.getByRole('button', { name: / в кошик$/ });
      const link = card.getByTestId('product-details-arrow');
      const [cardBox, buttonBox, linkBox] = await Promise.all([
        card.boundingBox(),
        action.boundingBox(),
        link.boundingBox(),
      ]);
      if (!cardBox || !buttonBox || !linkBox)
        throw new Error('Card actions must be visible');

      expect(buttonBox.width).toBeCloseTo(width === 1440 ? 186 : 214, 0);
      expect(buttonBox.height).toBeCloseTo(50, 0);
      expect(buttonBox.x - cardBox.x).toBeCloseTo(18, 0);
      expect(
        cardBox.y + cardBox.height - buttonBox.y - buttonBox.height
      ).toBeCloseTo(18, 0);
      expect(linkBox.width).toBeCloseTo(52, 0);
      expect(
        cardBox.y + cardBox.height - linkBox.y - linkBox.height
      ).toBeCloseTo(16, 0);
      expect(buttonBox.x + buttonBox.width).toBeLessThan(linkBox.x);
    }

    const first = cards.first();
    const action = first.getByRole('button', { name: / в кошик$/ });
    await action.click();
    await expect(action.locator('[aria-live]')).toHaveText(String(index + 1));
    expect((await action.boundingBox())?.width).toBeCloseTo(
      width === 1440 ? 186 : 214,
      0
    );
    await expect(
      first.getByRole('link', { name: products[0].name, exact: true })
    ).toHaveAttribute('href', '/product-card/901');
  }
});
