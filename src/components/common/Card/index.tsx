'use client';

import Link from 'next/link';

import { CardArrowIcon, CardPartIcon, HeartIcon } from '@/assets/icons';
import ProductImage from '@/components/common/ProductImage';
import {
  CURRENCY_SYMBOL,
  isProductPurchasable,
  UNIT_LABELS,
} from '@/constants/marketplace';
import { getProductCardPath } from '@/constants/routes';
import { useBuyer } from '@/providers/BuyerProvider';
import type { TProduct } from '@/types/marketplace';
import { formatMoney } from '@/utils/money';

export default function Card({ product }: { product: TProduct }) {
  const { id, name, description, price, unit, location } = product;
  const { addToCart, cartItems, favoriteIds, toggleFavorite } = useBuyer();
  const quantityInCart =
    cartItems.find((item) => item.productId === id)?.quantity ?? 0;
  const isFavorite = favoriteIds.includes(id);
  const canPurchase = isProductPurchasable(product.availability);
  const unitLabel = UNIT_LABELS[unit] ?? unit;

  const productHref = getProductCardPath(id);

  return (
    <article
      data-testid={`product-card-${id}`}
      className="h-full w-full max-w-[344px]"
    >
      <div className="group relative flex h-full min-h-[455px] flex-col rounded-default bg-white shadow-default">
        <Link
          href={productHref}
          aria-label={name}
          className="block flex-1 rounded-t-default"
        >
          <ProductImage
            product={product}
            className="motion-safe:[&_img]:transition-transform motion-safe:group-hover:[&_img]:scale-105"
          />
          <div className="px-[18px] pt-[18px]">
            <h2 className="mb-4 line-clamp-2 min-h-[51px]">{name}</h2>
            <div className="mb-1 text-xs/[1.4] text-neutral-500">
              {description && <p className="line-clamp-1">{description}</p>}
              {location && <p>{location}</p>}
            </div>
            <p className="mb-4 inline-flex flex-wrap items-baseline gap-2 text-xl leading-8">
              <span>{formatMoney(price)}</span>
              <span>{CURRENCY_SYMBOL}</span>
              {unitLabel && (
                <span className="text-sm text-neutral-600">/ {unitLabel}</span>
              )}
            </p>
          </div>
          <div className="pointer-events-none absolute bottom-0 right-[-0.5px]">
            <CardPartIcon aria-hidden="true" />
            <span
              data-testid="product-details-arrow"
              className="pointer-events-auto absolute bottom-4 right-[7px] flex size-[52px] origin-[50%_60%] items-center justify-center rounded-full bg-blue-700 text-white motion-safe:transition-transform motion-safe:group-hover:translate-y-0.5 motion-safe:group-hover:rotate-[60deg] motion-safe:group-hover:scale-105"
            >
              <CardArrowIcon />
            </span>
          </div>
        </Link>
        <button
          type="button"
          aria-label={
            isFavorite
              ? `Видалити ${name} з обраного`
              : `Додати ${name} в обране`
          }
          aria-pressed={isFavorite}
          onClick={() => toggleFavorite(product)}
          className="absolute right-2 top-2 z-10 flex items-center justify-center rounded-full bg-white p-2 motion-safe:transition-transform motion-safe:group-hover:translate-y-[3px]"
        >
          <HeartIcon
            className={`text-amber-500 ${isFavorite ? 'fill-current' : 'fill-none'}`}
          />
        </button>
        <div className="px-[18px] pb-[18px]">
          <button
            type="button"
            aria-label={`Додати ${name} в кошик`}
            onClick={() => addToCart(product)}
            disabled={!canPurchase}
            className="relative z-10 flex w-[214px] max-w-[calc(100%-56px)] items-center justify-center rounded-[20px] bg-gradient-to-r from-amber-500 to-orange-300 py-3 text-white shadow-[0_2px_4px_0_rgba(0,0,0,0.14)] transition-colors hover:to-amber-500 focus:to-amber-500 disabled:cursor-not-allowed disabled:from-gray-300 disabled:to-gray-300 xl:w-[186px]"
          >
            <span className="text-base font-normal leading-relaxed">
              {canPurchase ? 'В кошик' : 'Немає в наявності'}
            </span>
            {quantityInCart > 0 && (
              <span
                aria-live="polite"
                className="absolute right-2 rounded-full bg-white/25 px-1.5 text-xs"
              >
                {quantityInCart}
              </span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
