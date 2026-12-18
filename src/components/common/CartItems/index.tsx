'use client';

import Image from 'next/image';
import Link from 'next/link';

import { MinusIcon, PlusIcon, TrashIcon } from '@/assets/icons';
import {
  CURRENCY_SYMBOL,
  MAX_CART_QUANTITY,
  UNIT_LABELS,
} from '@/constants/marketplace';
import { getProductCardPath } from '@/constants/routes';
import { useBuyer } from '@/providers/BuyerProvider';
import { formatMoney } from '@/utils/money';

type TProps = {
  variant?: 'checkout' | 'cart';
};

const CART_ITEM_LAYOUTS = {
  cart: {
    list: 'flex min-w-0 flex-1 flex-col gap-4 md:gap-[6px] md:pr-[7px] xl:gap-2 xl:pr-0',
    item: 'flex min-h-[154px] gap-3 rounded-default bg-white p-4 shadow-default sm:gap-4 md:min-h-[88px] md:px-3 md:py-[11px] xl:min-h-[132px] xl:items-center xl:pb-[18px] xl:pl-5 xl:pr-[66px] xl:pt-[14px]',
    image:
      'h-[86px] w-[93px] md:h-[66px] md:w-[60px] xl:h-[100px] xl:w-[114px]',
    imageSizes: '(min-width: 1440px) 114px, (min-width: 768px) 60px, 93px',
    details:
      'grid min-w-0 flex-1 content-start items-center gap-x-2 gap-y-1 grid-cols-[minmax(0,1fr)_24px] md:grid-cols-[minmax(90px,1fr)_minmax(0,1fr)_24px] xl:grid-cols-[minmax(0,1fr)_94px_minmax(90px,max-content)_24px] xl:gap-x-14',
    productInfo:
      'col-span-full min-w-0 md:flex md:flex-wrap md:items-baseline md:gap-x-2 xl:col-span-1 xl:col-start-1 xl:row-start-1 xl:block',
    name: 'break-words text-base leading-snug text-neutral-800 md:text-sm xl:text-base',
    price: 'text-xs text-neutral-600 xl:text-sm',
    quantityAndTotal: 'contents',
    quantity:
      'col-start-1 row-start-3 gap-2 justify-self-start md:row-start-2 xl:col-start-2 xl:row-start-1',
    quantityButton:
      'grid size-7 place-items-center rounded-full border border-neutral-400 text-neutral-500 disabled:opacity-40 [&>svg]:size-3',
    total:
      'col-span-full row-start-2 justify-self-start font-medium md:col-span-1 md:col-start-2 xl:col-start-3 xl:row-start-1 xl:text-xl',
    remove:
      'col-start-2 row-start-3 rounded-full hover:bg-neutral-100 md:col-start-3 md:row-start-2 xl:col-start-4 xl:row-start-1',
  },
  checkout: {
    list: 'flex w-full flex-col',
    item: 'flex gap-4 border-b border-transparent py-2 last:border-b-0 md:gap-6 md:border-neutral-400 md:pb-6',
    image: 'h-[82px] w-[82px] md:h-[100px] md:w-[136px]',
    imageSizes: '(min-width: 768px) 136px, 82px',
    details:
      'flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4',
    productInfo: 'min-w-0 flex-1',
    name: 'mb-2 max-w-[222px] text-sm leading-[1.4] text-blue-900 md:mb-4 md:text-base md:leading-[1.6]',
    price: 'text-sm text-neutral-600',
    quantityAndTotal:
      'flex flex-wrap items-center justify-between gap-4 md:flex-col md:flex-nowrap md:items-end md:justify-start md:gap-2',
    quantity: 'gap-3',
    quantityButton:
      'rounded-full border border-gray-400 px-3 py-1 disabled:opacity-40',
    total: 'min-w-20 text-right text-sm font-medium md:text-2xl',
    remove: 'self-start text-sm text-red-700 underline md:self-center',
  },
};

export default function CartItems({ variant = 'checkout' }: TProps) {
  const { cartLines, setQuantity, removeFromCart } = useBuyer();
  const isCart = variant === 'cart';
  const layout = CART_ITEM_LAYOUTS[variant];

  return (
    <ul className={layout.list} data-testid="cart-items">
      {cartLines.map(({ product, quantity, lineTotal }) => {
        const unit = UNIT_LABELS[product.unit] ?? product.unit;
        const image = product.imageUrls[0];

        return (
          <li
            key={product.id}
            data-testid={`cart-item-${product.id}`}
            className={layout.item}
          >
            <div
              className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-default bg-neutral-100 text-center text-xs text-neutral-500 ${layout.image}`}
            >
              {image && (
                <Image
                  src={image}
                  alt={product.name}
                  fill
                  sizes={layout.imageSizes}
                  className="object-cover"
                />
              )}
              {!image && <span>Фото товару не надано</span>}
            </div>

            <div className={layout.details}>
              <div className={layout.productInfo}>
                <Link
                  href={getProductCardPath(product.id)}
                  className={`block underline-offset-2 hover:underline ${layout.name}`}
                >
                  {product.name}
                </Link>
                <p className={layout.price}>
                  <span className="whitespace-nowrap">
                    {formatMoney(product.price)} {CURRENCY_SYMBOL}
                  </span>
                  {unit && <span className="whitespace-nowrap"> / {unit}</span>}
                </p>
              </div>

              <div className={layout.quantityAndTotal}>
                <div
                  role="group"
                  aria-label={`Кількість ${product.name}`}
                  className={`flex shrink-0 items-center tabular-nums ${layout.quantity}`}
                >
                  <button
                    type="button"
                    aria-label={`Зменшити кількість ${product.name}`}
                    disabled={quantity <= 1}
                    onClick={() => setQuantity(product.id, quantity - 1)}
                    className={layout.quantityButton}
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
                    className={layout.quantityButton}
                  >
                    <PlusIcon />
                  </button>
                </div>

                <p className={`whitespace-nowrap ${layout.total}`}>
                  {isCart && <span className="sr-only">Сума: </span>}
                  {formatMoney(lineTotal)} {CURRENCY_SYMBOL}
                </p>
              </div>

              <button
                type="button"
                onClick={() => removeFromCart(product.id)}
                aria-label={`Видалити ${product.name} з кошика`}
                className={`shrink-0 ${layout.remove}`}
              >
                {isCart ? <TrashIcon /> : 'Видалити'}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
