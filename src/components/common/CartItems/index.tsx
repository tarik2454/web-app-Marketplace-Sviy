'use client';

import { MinusIcon, PlusIcon } from '@/assets/icons';
import Link from 'next/link';
import Image from 'next/image';

import { useBuyer } from '@/providers/BuyerProvider';
import { CURRENCY_SYMBOL, MAX_CART_QUANTITY, UNIT_LABELS } from '@/constants/marketplace';
import { formatMoney } from '@/utils/money';

export default function CartItems() {
  const { cartLines, setQuantity, removeFromCart } = useBuyer();

  return (
    <ul className="flex w-full flex-col gap-3" data-testid="cart-items">
      {cartLines.map(({ product, quantity, lineTotal }) => {
        const unit = UNIT_LABELS[product.unit] ?? product.unit;
        return (
          <li
            key={product.id}
            data-testid={`cart-item-${product.id}`}
            className="flex flex-col gap-4 rounded-default bg-white p-4 shadow-default md:flex-row md:items-center"
          >
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-default bg-neutral-100 text-center text-xs text-neutral-500">
              {product.imageUrls[0] ? (
                <Image
                  src={product.imageUrls[0]}
                  alt={product.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <span>Фото товару не надано</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link
                href={`/product-card/${product.id}`}
                className="font-medium text-blue-900 underline-offset-2 hover:underline"
              >
                {product.name}
              </Link>
              <p className="mt-1 text-sm text-neutral-600">
                {formatMoney(product.price)} {CURRENCY_SYMBOL}
                {unit && ` / ${unit}`}
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 md:justify-start">
              <div
                className="flex items-center gap-3"
                aria-label={`Кількість ${product.name}`}
              >
                <button
                  type="button"
                  aria-label={`Зменшити кількість ${product.name}`}
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(product.id, quantity - 1)}
                  className="rounded-full border border-gray-400 px-3 py-1 disabled:opacity-40"
                >
                  <MinusIcon />
                </button>
                <output aria-live="polite" data-testid={`quantity-${product.id}`}>
                  {quantity}
                </output>
                <button
                  type="button"
                  aria-label={`Збільшити кількість ${product.name}`}
                  disabled={quantity >= MAX_CART_QUANTITY}
                  onClick={() => setQuantity(product.id, quantity + 1)}
                  className="rounded-full border border-gray-400 px-3 py-1 disabled:opacity-40"
                >
                  <PlusIcon />
                </button>
              </div>
              <p className="min-w-24 text-right font-medium">
                {formatMoney(lineTotal)} {CURRENCY_SYMBOL}
              </p>
            </div>
            <button
              type="button"
              onClick={() => removeFromCart(product.id)}
              aria-label={`Видалити ${product.name} з кошика`}
              className="text-sm text-red-700 underline md:ml-2"
            >
              Видалити
            </button>
          </li>
        );
      })}
    </ul>
  );
}
