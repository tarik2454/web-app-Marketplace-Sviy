'use client';

import Link from 'next/link';
import { useBuyer } from '@/providers/BuyerProvider';
import type { Product } from '@/types/marketplace';
import { HeartIcon } from '@/assets/icons';
import ProductImage from '@/components/common/ProductImage';
import {
  CURRENCY_SYMBOL,
  isProductPurchasable,
  UNIT_LABELS,
} from '@/constants/marketplace';
import { formatMoney } from '@/utils/money';

export default function Card({ product }: { product: Product }) {
  const { id, name, description, price, unit, location } = product;
  const { addToCart, cartItems, favoriteIds, toggleFavorite } = useBuyer();
  const quantityInCart =
    cartItems.find(item => item.productId === id)?.quantity ?? 0;
  const isFavorite = favoriteIds.includes(id);
  const canPurchase = isProductPurchasable(product.availability);
  const unitLabel = UNIT_LABELS[unit] ?? unit;

  return (
    <article
      className="relative flex h-full w-full max-w-[343px] flex-col rounded-default bg-white shadow-default"
      data-testid={`product-card-${id}`}
    >
      <Link href={`/product-card/${id}`} className="block rounded-t-default">
        <ProductImage product={product} />
        <div className="p-[18px]">
          <h2 className="mb-2">{name}</h2>
          {description && (
            <p className="mb-3 line-clamp-2 text-xs leading-[19.2px] text-neutral-500">
              {description}
            </p>
          )}
          {location && <p className="mb-3 text-xs text-neutral-500">{location}</p>}
          <p className="text-xl leading-8">
            {formatMoney(price)} {CURRENCY_SYMBOL}
            {unitLabel && <span className="ml-1 text-sm text-neutral-600">/ {unitLabel}</span>}
          </p>
        </div>
      </Link>

      <button
        type="button"
        aria-label={isFavorite ? `Видалити ${name} з обраного` : `Додати ${name} в обране`}
        aria-pressed={isFavorite}
        onClick={() => toggleFavorite(product)}
        className="absolute right-2 top-2 flex items-center justify-center rounded-full bg-white p-2"
      >
        <HeartIcon className="text-orange-500" />
      </button>

      <div className="!mt-auto px-[18px] pb-[18px]">
        <button
          type="button"
          aria-label={`Додати ${name} в кошик`}
          onClick={() => addToCart(product)}
          disabled={!canPurchase}
          className="flex w-full items-center justify-center gap-2 rounded-[20px] bg-gradient-to-r from-amber-500 to-orange-300 px-4 py-3 text-white shadow transition-colors hover:from-amber-500 hover:to-amber-500 disabled:cursor-not-allowed disabled:from-gray-300 disabled:to-gray-300"
        >
          <span>{canPurchase ? 'В кошик' : 'Немає в наявності'}</span>
          {quantityInCart > 0 && (
            <span aria-live="polite" className="rounded-full bg-white/25 px-2 py-0.5 text-sm">
              {quantityInCart}
            </span>
          )}
        </button>
      </div>
    </article>
  );
}
