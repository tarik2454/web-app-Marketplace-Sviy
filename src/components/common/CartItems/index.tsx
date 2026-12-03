'use client';

import Image from 'next/image';
import Link from 'next/link';

import { MinusIcon, PlusIcon } from '@/assets/icons';
import {
  CURRENCY_SYMBOL,
  MAX_CART_QUANTITY,
  UNIT_LABELS,
} from '@/constants/marketplace';
import { useBuyer } from '@/providers/BuyerProvider';
import { formatMoney } from '@/utils/money';

type Props = {
  variant?: 'checkout' | 'cart';
};

export default function CartItems({ variant = 'checkout' }: Props) {
  const { cartLines, setQuantity, removeFromCart } = useBuyer();
  const isCart = variant === 'cart';

  return (
    <ul
      className={
        isCart
          ? 'flex w-full flex-col gap-4 md:w-[466px] md:gap-[6px] xl:w-[804px] xl:gap-2'
          : 'flex w-full flex-col'
      }
      data-testid="cart-items"
    >
      {cartLines.map(({ product, quantity, lineTotal }) => {
        const unit = UNIT_LABELS[product.unit] ?? product.unit;
        const imageSize = isCart
          ? 'h-[86px] w-[93px] md:h-[66px] md:w-[60px] xl:h-[100px] xl:w-[114px]'
          : 'h-[82px] w-[82px] md:h-[100px] md:w-[136px]';

        return (
          <li
            key={product.id}
            data-testid={`cart-item-${product.id}`}
            className={
              isCart
                ? 'flex gap-4 rounded-default bg-white p-4 shadow-default md:gap-4 md:p-3 xl:py-[14px] xl:pb-[18px] xl:pl-5 xl:pr-[66px]'
                : 'flex gap-4 border-b border-transparent py-2 last:border-b-0 md:gap-6 md:border-neutral-400 md:pb-6'
            }
          >
            <div
              className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-default bg-neutral-100 text-center text-xs text-neutral-500 ${imageSize}`}
            >
              {product.imageUrls[0] ? (
                <Image
                  src={product.imageUrls[0]}
                  alt={product.name}
                  fill
                  sizes={
                    isCart
                      ? '(min-width: 1280px) 114px, (min-width: 768px) 60px, 93px'
                      : '(min-width: 768px) 136px, 82px'
                  }
                  className="object-cover"
                />
              ) : (
                <span>Фото товару не надано</span>
              )}
            </div>

            <div
              className={`flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4 ${
                isCart ? 'xl:gap-0' : ''
              }`}
            >
              <div className="min-w-0 flex-1">
                <Link
                  href={`/product-card/${product.id}`}
                  className={`block text-blue-900 underline-offset-2 hover:underline ${
                    isCart
                      ? 'mb-2 text-base md:text-sm xl:mb-0 xl:text-base'
                      : 'mb-2 max-w-[222px] text-sm leading-[1.4] md:mb-4 md:text-base md:leading-[1.6]'
                  }`}
                >
                  {product.name}
                </Link>
                <p className="text-sm text-neutral-600">
                  {formatMoney(product.price)} {CURRENCY_SYMBOL}
                  {unit && ` / ${unit}`}
                </p>
              </div>

              <div
                className={`flex flex-wrap items-center justify-between gap-4 md:flex-nowrap md:justify-start ${
                  isCart
                    ? 'md:flex-row-reverse md:justify-between xl:w-full'
                    : 'md:flex-col md:items-end md:gap-2'
                }`}
              >
                <div
                  role="group"
                  aria-label={`Кількість ${product.name}`}
                  className="flex shrink-0 items-center gap-3"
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
                  <output
                    aria-live="polite"
                    data-testid={`quantity-${product.id}`}
                  >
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

                <p
                  className={`min-w-20 text-right font-medium ${
                    isCart ? 'text-sm md:text-base xl:text-xl' : 'text-sm md:text-2xl'
                  }`}
                >
                  {isCart && <span className="sr-only">Сума: </span>}
                  {formatMoney(lineTotal)} {CURRENCY_SYMBOL}
                </p>
              </div>

              <button
                type="button"
                onClick={() => removeFromCart(product.id)}
                aria-label={`Видалити ${product.name} з кошика`}
                className={`shrink-0 text-sm text-red-700 underline ${
                  isCart ? 'self-end md:self-center md:ml-2' : 'self-start md:self-center'
                }`}
              >
                Видалити
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
