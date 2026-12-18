import { describe, expect, it } from 'vitest';

import { MAX_CART_QUANTITY } from '@/constants/marketplace';
import { parseProduct } from '@/server/products.parsers';
import { getCartSummary, normalizeCart } from '@/utils/cart';

describe('cart data and totals', () => {
  it('merges persisted lines and bounds the quantity', () => {
    expect(
      normalizeCart([
        { productId: 1, quantity: MAX_CART_QUANTITY },
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 0 },
      ])
    ).toEqual([{ productId: 1, quantity: MAX_CART_QUANTITY }]);
  });

  it('rounds totals and ignores lines without a current product', () => {
    const product = parseProduct({ id: 1, name: 'Мед', price: 19.99 });
    expect(product).not.toBeNull();
    const summary = getCartSummary(
      [
        { productId: 1, quantity: 3 },
        { productId: 2, quantity: 1 },
      ],
      product ? [product] : []
    );
    expect(summary).toMatchObject({ itemCount: 3, subtotal: 59.97 });
  });
});
