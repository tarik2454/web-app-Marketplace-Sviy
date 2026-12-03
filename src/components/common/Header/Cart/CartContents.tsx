'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

import OrderFinalPrice from '@/components/common/OrderFinalPrice';
import CartItems from '@/components/common/CartItems';
import { useBuyer } from '@/providers/BuyerProvider';

type CartProps = {
  closeModal: () => void;
};

type CartLoadResult = {
  key: string;
  missingIds: number[];
  error?: string;
};

export default function CartContents({ closeModal }: CartProps) {
  const {
    cartItems,
    cartLines,
    itemCount,
    subtotal,
    removeFromCart,
    loadCartProducts,
  } = useBuyer();
  const [loadResult, setLoadResult] = useState<CartLoadResult | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const cartKey = useMemo(
    () => cartItems.map(item => `${item.productId}:${item.quantity}`).join(','),
    [cartItems]
  );
  const requestKey = `${cartKey}/${retryCount}`;

  useEffect(() => {
    if (cartItems.length === 0) return;
    let active = true;
    loadCartProducts()
      .then(missingIds => {
        if (active) setLoadResult({ key: requestKey, missingIds });
      })
      .catch(error => {
        if (!active) return;
        setLoadResult({
          key: requestKey,
          missingIds: [],
          error:
            error instanceof Error
              ? error.message
              : 'Не вдалося завантажити товари кошика.',
        });
      });
    return () => {
      active = false;
    };
  }, [cartItems.length, loadCartProducts, requestKey]);

  const currentResult = loadResult?.key === requestKey ? loadResult : null;
  const missingIds = currentResult?.missingIds ?? [];
  const isLoading = cartItems.length > 0 && currentResult === null;
  const hasUnresolvedProducts = missingIds.length > 0;
  const hasProductLoadError = Boolean(currentResult?.error);

  return (
    <section aria-labelledby="cart-title">
      <h2
        id="cart-title"
        className="mb-5 font-lora text-[32px] font-normal leading-[1.3] after:mt-6 after:block after:h-px after:w-full after:bg-neutral-400 md:text-2xl md:font-lato xl:text-[32px] xl:font-lora"
      >
        Кошик
      </h2>

      {isLoading && <p role="status">Завантажуємо товари кошика…</p>}
      {hasProductLoadError && (
        <div role="alert" className="mb-4 flex flex-col gap-3">
          <p>{currentResult?.error}</p>
          <button
            type="button"
            className="self-start text-blue-700 underline"
            onClick={() => setRetryCount(count => count + 1)}
          >
            Спробувати ще раз
          </button>
        </div>
      )}

      {missingIds.length > 0 && (
        <div role="alert" className="mb-4 rounded-default bg-white p-4">
          <p className="mb-3">Деякі товари більше недоступні:</p>
          <ul className="flex flex-col gap-2">
            {missingIds.map(id => (
              <li key={id} className="flex items-center justify-between gap-4">
                <span>Оголошення №{id}</span>
                <button
                  type="button"
                  className="text-red-700 underline"
                  aria-label={`Видалити недоступний товар ${id}`}
                  onClick={() => removeFromCart(id)}
                >
                  Видалити
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="rounded-default bg-white p-6 text-center shadow-default">
          <p className="mb-4">Ваш кошик порожній.</p>
          <Link href="/catalogue" onClick={closeModal} className="text-blue-700 underline">
            Перейти до каталогу
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-5 md:flex-row md:gap-4 xl:gap-5">
          {cartLines.length > 0 && <CartItems />}
          <OrderFinalPrice
            stylesWrapper="md:w-[190px] xl:w-[392px] py-10 md:py-5 md:px-[10px] xl:py-10 xl:px-4"
            stylesDelivery="hidden"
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
