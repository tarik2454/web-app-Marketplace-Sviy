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

test('catalogue card actions stay within cards and align across content sizes', async ({
  page,
}) => {
  await page.route('**/api/catalog/category/', route =>
    route.fulfill({ json: { results: [] } })
  );
  await page.route('**/api/catalog/adverts/**', route =>
    route.fulfill({
      json: { count: products.length, next: null, previous: null, results: products },
    })
  );

  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/catalogue');

    const cards = page.locator('article[data-testid^="product-card-"]');
    await expect(cards).toHaveCount(products.length);
    await expect(cards.first()).toBeVisible();

    const geometry = await cards.evaluateAll(elements =>
      elements.map(element => {
        const card = element.getBoundingClientRect();
        const button = element.querySelector('button[aria-label$=" в кошик"]');
        if (!(button instanceof HTMLElement)) {
          throw new Error('Card add-to-cart button was not found');
        }
        const action = button.getBoundingClientRect();
        return {
          top: Math.round(card.top),
          left: card.left,
          right: card.right,
          bottom: card.bottom,
          actionLeft: action.left,
          actionRight: action.right,
          actionBottom: action.bottom,
        };
      })
    );

    for (const card of geometry) {
      expect(card.actionLeft - card.left).toBeCloseTo(18, 0);
      expect(card.right - card.actionRight).toBeCloseTo(18, 0);
      expect(card.bottom - card.actionBottom).toBeCloseTo(18, 0);
    }

    const rows = new Map<number, number[]>();
    for (const card of geometry) {
      const buttons = rows.get(card.top) ?? [];
      buttons.push(card.actionBottom);
      rows.set(card.top, buttons);
    }
    for (const buttonBottoms of rows.values()) {
      if (buttonBottoms.length < 2) continue;
      expect(Math.max(...buttonBottoms) - Math.min(...buttonBottoms)).toBeLessThanOrEqual(1);
    }
  }
});
