import type { CartItem, CartLine, Product } from '@/types/marketplace';
import { MAX_CART_QUANTITY } from '@/constants/marketplace';
import { roundMoney } from './money';

const isValidQuantity = (quantity: unknown): quantity is number =>
  typeof quantity === 'number' &&
  Number.isInteger(quantity) &&
  quantity > 0 &&
  quantity <= MAX_CART_QUANTITY;

export function normalizeCart(
  value: unknown,
  products?: readonly Product[]
): CartItem[] {
  if (!Array.isArray(value)) return [];

  const productIds = products ? new Set(products.map(product => product.id)) : null;
  const quantities = new Map<number, number>();

  for (const candidate of value) {
    if (
      !candidate ||
      typeof candidate !== 'object' ||
      !('productId' in candidate) ||
      !('quantity' in candidate)
    ) {
      continue;
    }

    const { productId, quantity } = candidate as CartItem;
    if (
      !Number.isSafeInteger(productId) ||
      (productIds !== null && !productIds.has(productId)) ||
      !isValidQuantity(quantity)
    ) {
      continue;
    }

    quantities.set(
      productId,
      Math.min(MAX_CART_QUANTITY, (quantities.get(productId) ?? 0) + quantity)
    );
  }

  return [...quantities].map(([productId, quantity]) => ({ productId, quantity }));
}

export function addCartItem(
  items: readonly CartItem[],
  productId: number,
  quantity = 1
): CartItem[] {
  if (!Number.isSafeInteger(productId) || !isValidQuantity(quantity)) return [...items];

  const existing = items.find(item => item.productId === productId);
  if (!existing) return [...items, { productId, quantity }];

  return items.map(item =>
    item.productId === productId
      ? {
          ...item,
          quantity: Math.min(MAX_CART_QUANTITY, item.quantity + quantity),
        }
      : item
  );
}

export function setCartItemQuantity(
  items: readonly CartItem[],
  productId: number,
  quantity: number
): CartItem[] {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return removeCartItem(items, productId);
  }

  return items.map(item =>
    item.productId === productId
      ? { ...item, quantity: Math.min(MAX_CART_QUANTITY, quantity) }
      : item
  );
}

export function removeCartItem(
  items: readonly CartItem[],
  productId: number
): CartItem[] {
  return items.filter(item => item.productId !== productId);
}

export function getCartLines(
  items: readonly CartItem[],
  products: readonly Product[]
): CartLine[] {
  const productsById = new Map(products.map(product => [product.id, product]));

  return items.flatMap(item => {
    const product = productsById.get(item.productId);
    return product
      ? [
          {
            ...item,
            product,
            lineTotal: roundMoney(product.price * item.quantity),
          },
        ]
      : [];
  });
}

export function getCartSummary(items: readonly CartItem[], products: readonly Product[]) {
  const lines = getCartLines(items, products);
  return {
    lines,
    itemCount: lines.reduce((total, line) => total + line.quantity, 0),
    subtotal: roundMoney(lines.reduce((total, line) => total + line.lineTotal, 0)),
  };
}
