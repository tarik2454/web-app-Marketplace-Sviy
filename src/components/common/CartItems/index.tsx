'use client';

import { MinusIcon, PlusIcon, TrashIcon } from '@/assets/icons';
import Image from 'next/image';
import Link from 'next/link';

import { useBuyer } from '@/providers/BuyerProvider';
import { CURRENCY_SYMBOL, MAX_CART_QUANTITY, UNIT_LABELS } from '@/constants/marketplace';
import { formatMoney } from '@/utils/money';

type CartItemsProps = {
  variant?: 'cart' | 'checkout';
};

export default function CartItems({ variant = 'cart' }: CartItemsProps) {
  const { cartLines, setQuantity, removeFromCart } = useBuyer();
  const isCheckout = variant === 'checkout';

  return (
    <ul
      className={isCheckout ? 'flex w-full flex-col gap-4 md:gap-[50px]' : 'flex w-full flex-col gap-3'}
      data-testid="cart-items"
    >
      {cartLines.map(({ product, quantity, lineTotal }) => {
        const unit = UNIT_LABELS[product.unit] ?? product.unit;
        const quantityControls = (
          <div
            className={isCheckout
              ? 'flex h-[38px] w-[104px] items-center gap-0 md:h-[28px] md:w-[113px] md:gap-[9.5px]'
              : 'flex items-center gap-3'}
            aria-label={`Кількість ${product.name}`}
          >
            <button
              type="button"
              aria-label={`Зменшити кількість ${product.name}`}
              disabled={quantity <= 1}
              onClick={() => setQuantity(product.id, quantity - 1)}
              className={isCheckout
                ? 'flex h-[38px] w-[38px] items-center justify-center rounded-full border border-gray-400 disabled:opacity-40 md:h-[28px] md:w-[28px]'
                : 'rounded-full border border-gray-400 px-3 py-1 disabled:opacity-40'}
            >
              <MinusIcon />
            </button>
            <output
              aria-live="polite"
              data-testid={`quantity-${product.id}`}
              className={isCheckout ? 'w-[28px] text-center md:w-[38px]' : undefined}
            >
              {quantity}
            </output>
            <button
              type="button"
              aria-label={`Збільшити кількість ${product.name}`}
              disabled={quantity >= MAX_CART_QUANTITY}
              onClick={() => setQuantity(product.id, quantity + 1)}
              className={isCheckout
                ? 'flex h-[38px] w-[38px] items-center justify-center rounded-full border border-gray-400 disabled:opacity-40 md:h-[28px] md:w-[28px]'
                : 'rounded-full border border-gray-400 px-3 py-1 disabled:opacity-40'}
            >
              <PlusIcon />
            </button>
          </div>
        );
        const removeButton = (
          <button
            type="button"
            onClick={() => removeFromCart(product.id)}
            aria-label={`Видалити ${product.name} з кошика`}
            className={isCheckout
              ? 'flex h-6 w-6 shrink-0 items-center justify-center text-red-700'
              : 'text-sm text-red-700 underline md:ml-2'}
          >
            {isCheckout ? (
              <>
                <TrashIcon aria-hidden="true" />
                <span className="sr-only">Видалити</span>
              </>
            ) : (
              'Видалити'
            )}
          </button>
        );

        if (isCheckout) {
          return (
            <li
              key={product.id}
              data-testid={`cart-item-${product.id}`}
              className="flex min-h-[82px] items-center gap-4 rounded-default bg-white shadow-default md:min-h-[100px] md:gap-6"
            >
              <div className="relative flex h-[82px] w-[82px] shrink-0 items-center justify-center overflow-hidden rounded-default bg-neutral-100 text-center text-xs text-neutral-500 md:h-[100px] md:w-[136px]">
                {product.imageUrls[0] ? (
                  <Image
                    src={product.imageUrls[0]}
                    alt={product.name}
                    fill
                    sizes="(max-width: 767px) 82px, 136px"
                    className="object-cover"
                  />
                ) : (
                  <span>Фото товару не надано</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <Link
                    href={`/product-card/${product.id}`}
                    className="min-w-0 flex-1 font-medium text-blue-900 underline-offset-2 hover:underline"
                  >
                    {product.name}
                  </Link>
                  {removeButton}
                </div>
                <div className="mt-5 flex h-[38px] items-center justify-between gap-2 md:mt-[12px] md:h-[55px]">
                  {quantityControls}
                  <p className="sr-only md:not-sr-only md:flex-1 md:text-center md:text-sm md:text-neutral-600">
                    {formatMoney(product.price)} {CURRENCY_SYMBOL}
                    {unit && ` / ${unit}`}
                  </p>
                  <p className="min-w-[42px] text-right font-medium md:min-w-24">
                    {formatMoney(lineTotal)} {CURRENCY_SYMBOL}
                  </p>
                </div>
              </div>
            </li>
          );
        }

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
              {quantityControls}
              <p className="min-w-24 text-right font-medium">
                {formatMoney(lineTotal)} {CURRENCY_SYMBOL}
              </p>
            </div>
            {removeButton}
          </li>
        );
      })}
    </ul>
  );
}
