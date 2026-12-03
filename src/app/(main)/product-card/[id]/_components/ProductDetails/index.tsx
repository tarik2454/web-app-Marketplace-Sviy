'use client';

import Link from 'next/link';
import { useState } from 'react';

import { useBuyer } from '@/providers/BuyerProvider';
import {
  isProductPurchasable,
  MAX_CART_QUANTITY,
  UNIT_LABELS,
} from '@/constants/marketplace';
import type { Product } from '@/types/marketplace';
import { MapPinIcon } from '@/assets/icons';

import ButtonAddFavorite from './ButtonAddFavorite';
import ButtonCounter from './ButtonCounter';
import Price from './Price';

function availabilityLabel(availability: string): string {
  switch (availability.toLowerCase()) {
    case 'available':
      return 'В наявності';
    case 'order':
      return 'Під замовлення';
    default:
      return 'Немає в наявності';
  }
}

export default function ProductDetails({ product }: { product: Product }) {
  const { addToCart, cartItems, favoriteIds, toggleFavorite } = useBuyer();
  const [quantity, setQuantity] = useState(1);
  const [cartMessage, setCartMessage] = useState('');
  const quantityInCart =
    cartItems.find(item => item.productId === product.id)?.quantity ?? 0;
  const remainingCapacity = Math.max(0, MAX_CART_QUANTITY - quantityInCart);
  const maxAdditionalQuantity = Math.max(1, remainingCapacity);
  const isFavorite = favoriteIds.includes(product.id);
  const canPurchase = isProductPurchasable(product.availability);
  const canAddToCart = canPurchase && remainingCapacity > 0;
  let addToCartLabel = 'В кошик';
  if (!canPurchase) addToCartLabel = 'Немає в наявності';
  if (canPurchase && remainingCapacity === 0) {
    addToCartLabel = 'Ліміт у кошику';
  }
  const unitLabel = UNIT_LABELS[product.unit] ?? product.unit;

  const addProductToCart = () => {
    if (!canAddToCart) return;
    const addedQuantity = Math.min(quantity, remainingCapacity);
    addToCart(product, addedQuantity);
    setCartMessage(`${addedQuantity} ${unitLabel || 'шт'} додано до кошика.`);
  };

  return (
    <div className="flex min-w-0 flex-col rounded-default bg-white md:px-4 md:py-5 xl:px-6 xl:py-[22px]">
      <div className="mb-5 flex items-start justify-between gap-4">
        <h1 className="text-xl md:text-2xl">{product.name}</h1>
        <ButtonAddFavorite
          product={product}
          isFavorite={isFavorite}
          onClick={() => toggleFavorite(product)}
        />
      </div>

      <p className="mb-4 flex items-center gap-2 text-sm text-blue-900">
        <span aria-hidden="true"><MapPinIcon /></span>
        {product.location || 'Місце розташування не вказано'}
      </p>

      <p
        className={`mb-6 text-sm ${canPurchase ? 'text-green-700' : 'text-neutral-600'}`}
        data-testid="product-availability"
      >
        {availabilityLabel(product.availability)}
      </p>

      <Price price={product.price} unit={product.unit} stylesWrapper="mb-5" />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <ButtonCounter
          counter={quantity}
          productName={product.name}
          handleMinusClick={() => setQuantity(current => Math.max(1, current - 1))}
          handlePlusClick={() => setQuantity(current => Math.min(maxAdditionalQuantity, current + 1))}
          minusDisabled={quantity <= 1}
          plusDisabled={quantity >= maxAdditionalQuantity}
        />
        {quantityInCart > 0 && (
          <p className="text-sm text-neutral-600" data-testid="product-cart-quantity">
            У кошику: {quantityInCart}
          </p>
        )}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-label={`Додати ${product.name} в кошик`}
          onClick={addProductToCart}
          disabled={!canAddToCart}
          className="rounded-[20px] bg-gradient-to-r from-amber-500 to-orange-300 px-8 py-3 text-white shadow transition-colors hover:from-amber-500 hover:to-amber-500 disabled:cursor-not-allowed disabled:from-gray-300 disabled:to-gray-300"
        >
          {addToCartLabel}
        </button>
        {product.ownerId !== undefined && (
          <Link
            href={`/catalogue-seller?owner=${product.ownerId}`}
            className="rounded-[20px] border border-blue-700 px-5 py-3 text-center text-blue-900 hover:bg-blue-50"
          >
            Оголошення продавця
          </Link>
        )}
      </div>

      {cartMessage && <p role="status" className="mb-4 text-sm text-green-700">{cartMessage}</p>}

      <div className="flex items-center gap-2 border-t border-gray-200 pt-4 text-sm text-neutral-700">
        <span className="font-medium text-blue-900">Продавець:</span>
        {product.ownerId === undefined ? (
          <span>Дані продавця не вказані</span>
        ) : (
          <Link href={`/catalogue-seller?owner=${product.ownerId}`} className="underline underline-offset-2">
            №{product.ownerId}
          </Link>
        )}
      </div>
    </div>
  );
}
