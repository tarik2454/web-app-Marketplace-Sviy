'use client';

import { useState } from 'react';

import Link from 'next/link';

import { MapPinIcon } from '@/assets/icons';
import {
  isProductPurchasable,
  MAX_CART_QUANTITY,
  PRODUCT_AVAILABILITY_OPTIONS,
  UNIT_LABELS,
} from '@/constants/marketplace';
import { ROUTES } from '@/constants/routes';
import { useBuyer } from '@/providers/BuyerProvider';
import type { TProduct } from '@/types/marketplace';

import ButtonAddFavorite from './ButtonAddFavorite';
import ButtonCounter from './ButtonCounter';
import Price from './Price';

const PRODUCT_UNAVAILABLE_LABEL = 'Немає в наявності';

function getProductAvailabilityLabel(availability: string): string {
  const status = availability.toLowerCase();
  return (
    PRODUCT_AVAILABILITY_OPTIONS.find((option) => option.value === status)
      ?.label ?? PRODUCT_UNAVAILABLE_LABEL
  );
}

export default function ProductDetails({ product }: { product: TProduct }) {
  const { addToCart, cartItems, favoriteIds, toggleFavorite } = useBuyer();
  const [quantity, setQuantity] = useState(1);
  const [cartMessage, setCartMessage] = useState('');
  const quantityInCart =
    cartItems.find((item) => item.productId === product.id)?.quantity ?? 0;
  const remainingCapacity = Math.max(0, MAX_CART_QUANTITY - quantityInCart);
  const maxAdditionalQuantity = Math.max(1, remainingCapacity);
  const isFavorite = favoriteIds.includes(product.id);
  const canPurchase = isProductPurchasable(product.availability);
  const canAddToCart = canPurchase && remainingCapacity > 0;
  let addToCartLabel = 'В кошик';
  if (!canPurchase) addToCartLabel = PRODUCT_UNAVAILABLE_LABEL;
  if (canPurchase && remainingCapacity === 0) {
    addToCartLabel = 'Ліміт у кошику';
  }
  const unitLabel = UNIT_LABELS[product.unit] ?? product.unit;
  const sellerHref =
    product.ownerId === undefined
      ? null
      : `${ROUTES.CATALOGUE_SELLER}?owner=${product.ownerId}`;

  const addProductToCart = () => {
    if (!canAddToCart) return;
    const addedQuantity = Math.min(quantity, remainingCapacity);
    addToCart(product, addedQuantity);
    setCartMessage(`${addedQuantity} ${unitLabel || 'шт'} додано до кошика.`);
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col xl:min-h-[505px] xl:rounded-default xl:bg-white xl:px-6 xl:py-[22px]">
      <div className="mb-5 flex items-start gap-4 md:mb-3 xl:mb-5">
        <h1 className="min-w-0 flex-1 text-xl md:text-base xl:text-2xl">
          {product.name}
        </h1>
        <ButtonAddFavorite
          product={product}
          isFavorite={isFavorite}
          onClick={() => toggleFavorite(product)}
          stylesWrapper="relative hidden xl:block"
        />
      </div>

      <div className="mb-7 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:mb-6 md:text-xs xl:mb-7 xl:text-base">
        <p className="flex min-w-0 items-center gap-2 text-sm text-blue-900">
          <span aria-hidden="true">
            <MapPinIcon />
          </span>
          {product.location || 'Місце розташування не вказано'}
        </p>
        <p
          className={`text-sm ${canPurchase ? 'text-green-700' : 'text-neutral-600'}`}
          data-testid="product-availability"
        >
          {getProductAvailabilityLabel(product.availability)}
        </p>
      </div>

      <div className="md:flex md:justify-between xl:block">
        <Price price={product.price} unit={product.unit} stylesWrapper="mb-6" />
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <ButtonCounter
            counter={quantity}
            productName={product.name}
            handleMinusClick={() =>
              setQuantity((current) => Math.max(1, current - 1))
            }
            handlePlusClick={() =>
              setQuantity((current) =>
                Math.min(maxAdditionalQuantity, current + 1)
              )
            }
            minusDisabled={quantity <= 1}
            plusDisabled={quantity >= maxAdditionalQuantity}
          />
          {quantityInCart > 0 && (
            <p
              className="text-sm text-neutral-600"
              data-testid="product-cart-quantity"
            >
              У кошику: {quantityInCart}
            </p>
          )}
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-6 xl:mb-7 xl:justify-normal xl:gap-6">
        <button
          type="button"
          aria-label={`Додати ${product.name} в кошик`}
          onClick={addProductToCart}
          disabled={!canAddToCart}
          className="rounded-[20px] bg-gradient-to-r from-amber-500 to-orange-300 px-8 py-3 text-base font-normal leading-relaxed text-white shadow transition-colors hover:from-amber-500 hover:to-amber-500 disabled:cursor-not-allowed disabled:from-gray-300 disabled:to-gray-300 md:py-[10px] md:text-sm xl:py-3 xl:text-base"
        >
          {addToCartLabel}
        </button>
        {sellerHref && (
          <Link
            href={sellerHref}
            className="rounded-[20px] border border-blue-700 px-[18px] py-3 text-center text-sm text-blue-900 transition-colors hover:bg-blue-50 xl:text-base"
          >
            Оголошення продавця
          </Link>
        )}
      </div>

      {cartMessage && (
        <p role="status" className="mb-4 text-sm text-green-700">
          {cartMessage}
        </p>
      )}

      <div className="flex items-center gap-2 border-t border-gray-200 pt-4 text-sm text-neutral-700">
        <span className="font-medium text-blue-900">Продавець:</span>
        {!sellerHref && <span>Дані продавця не вказані</span>}
        {sellerHref && (
          <Link href={sellerHref} className="underline underline-offset-2">
            №{product.ownerId}
          </Link>
        )}
      </div>
    </div>
  );
}
