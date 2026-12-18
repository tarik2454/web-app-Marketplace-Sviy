'use client';

import Link from 'next/link';

import CartItems from '@/components/common/CartItems';
import CartItemsSkeleton from '@/components/common/CartItems/CartItemsSkeleton';
import OrderFinalPrice from '@/components/common/OrderFinalPrice';
import UnavailableCartItems from '@/components/common/UnavailableCartItems';
import Skeleton from '@/components/ui/Skeleton';
import { CART_EMPTY_MESSAGE, CART_LOADING_MESSAGE } from '@/constants/cart';
import { ROUTES } from '@/constants/routes';
import { useCartProducts } from '@/hooks/useCartProducts';
import { useBuyer } from '@/providers/BuyerProvider';

type TCartProps = {
  closeModal: () => void;
};

export default function CartContents({ closeModal }: TCartProps) {
  const {
    cartItems,
    cartLines,
    itemCount,
    subtotal,
    removeFromCart,
    loadCartProducts,
  } = useBuyer();
  const { error, missingIds, isLoading, retry } = useCartProducts(
    cartItems,
    loadCartProducts
  );
  const hasUnresolvedProducts = missingIds.length > 0;
  const hasProductLoadError = Boolean(error);
  const isEmpty = cartItems.length === 0;

  return (
    <section aria-labelledby="cart-title">
      <h2
        id="cart-title"
        className="mb-5 font-lora text-[32px] font-normal leading-[1.3] after:mt-6 after:block after:h-px after:w-full after:bg-neutral-400 md:font-lato md:text-2xl md:after:mt-[18px] xl:font-lora xl:text-[32px] xl:leading-[1.28] xl:after:mt-6"
      >
        Кошик
      </h2>

      {isLoading && (
        <div
          role="status"
          className="flex flex-col gap-5 md:flex-row md:gap-4 xl:gap-5"
        >
          <span className="sr-only">{CART_LOADING_MESSAGE}</span>
          <CartItemsSkeleton />
          <div
            aria-hidden="true"
            className="flex flex-col gap-6 py-10 md:w-[190px] md:shrink-0 md:px-[10px] md:py-5 xl:w-[392px] xl:px-4 xl:py-10"
          >
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-10 w-full rounded-full" />
          </div>
        </div>
      )}
      {hasProductLoadError && (
        <div role="alert" className="mb-4 flex flex-col gap-3">
          <p>{error}</p>
          <button
            type="button"
            className="self-start text-blue-700 underline"
            onClick={retry}
          >
            Спробувати ще раз
          </button>
        </div>
      )}

      {missingIds.length > 0 && (
        <div role="alert" className="mb-4 rounded-default bg-white p-4">
          <p className="mb-3">Деякі товари більше недоступні:</p>
          <UnavailableCartItems
            productIds={missingIds}
            onRemove={removeFromCart}
            className="flex flex-col gap-2"
          />
        </div>
      )}

      {isEmpty && (
        <div className="rounded-default bg-white p-6 text-center shadow-default">
          <p className="mb-4">{CART_EMPTY_MESSAGE}</p>
          <Link
            href={ROUTES.CATALOGUE}
            onClick={closeModal}
            className="text-blue-700 underline"
          >
            Перейти до каталогу
          </Link>
        </div>
      )}
      {!isEmpty && !isLoading && (
        <div className="flex flex-col gap-5 md:flex-row md:gap-4 xl:gap-5">
          {cartLines.length > 0 && <CartItems variant="cart" />}
          <OrderFinalPrice
            stylesWrapper="py-10 md:w-[190px] md:shrink-0 md:px-[10px] md:py-5 xl:w-[392px] xl:px-4 xl:py-10"
            stylesDelivery="hidden"
            stylesTotal="mb-8 font-lora text-[32px] leading-[1.28] text-neutral-800 md:mb-6 md:font-lato md:text-2xl md:leading-[1.6] xl:mb-8 xl:font-lora xl:text-[32px] xl:leading-[1.28]"
            stylesSumWrapper="mb-8 border-b border-gray-600 pb-6 md:mb-5 md:pb-5 xl:mb-8 xl:pb-6"
            stylesSumText="text-sm leading-[23px] md:text-base md:leading-[23px] xl:text-sm xl:leading-[23px]"
            stylesSumNumber="whitespace-nowrap text-sm leading-[23px] md:text-base md:leading-[23px] xl:text-sm xl:leading-[23px]"
            stylesPaymentWrapper="mb-10 md:mb-[28px] xl:mb-10"
            stylesPaymentNumber="whitespace-nowrap text-lg leading-[23px] md:text-base md:leading-[26px] xl:text-lg xl:leading-[23px]"
            itemsQuantity={itemCount}
            totalPrice={subtotal}
            mode="cart"
            closeModal={closeModal}
            disabled={
              isLoading ||
              hasProductLoadError ||
              hasUnresolvedProducts ||
              cartLines.length !== cartItems.length
            }
          />
        </div>
      )}
    </section>
  );
}
