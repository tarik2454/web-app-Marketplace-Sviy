'use client';

import { useRef, useState } from 'react';

import Link from 'next/link';

import { Form, Formik } from 'formik';

import OrderFinalPrice from '@/components/common/OrderFinalPrice';
import UnavailableCartItems from '@/components/common/UnavailableCartItems';
import SectionTitle from '@/components/ui/SectionTitle';
import { CART_EMPTY_MESSAGE } from '@/constants/cart';
import { ROUTES } from '@/constants/routes';
import { useCartProducts } from '@/hooks/useCartProducts';
import { useBuyer } from '@/providers/BuyerProvider';
import { createOrder, InvalidOrderResponseError } from '@/server/orders';
import type { TCreateOrderRequest } from '@/types/marketplace';

import AfterOrder from './AfterOrder';
import CheckoutSkeleton from './CheckoutSkeleton';
import Delivery from './Delivery';
import OrderCheckout from './OrderCheckout';
import OrderListHeader from './OrderListHeader';
import OrderPaymentDetails from './OrderPaymentDetails';
import { NOVA_POSHTA_DELIVERY } from '../_constants/delivery';
import { orderSchema } from '../_utils/validationSchemaOrder';

import type { TOrderReceipt } from './AfterOrder';
import type { TOrderFormValues } from '../_types/order-form';

const CHECKOUT_TITLE = 'Оформлення замовлення';

function makeIdempotencyKey(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    return [...bytes]
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  throw new Error('Безпечний ключ запиту недоступний. Оновіть сторінку.');
}

function buildOrderPayload(
  values: TOrderFormValues,
  items: TCreateOrderRequest['items']
): TCreateOrderRequest {
  const delivery: TCreateOrderRequest['delivery'] = {
    method: values.deliveryPicked.trim(),
  };

  if (values.deliveryPicked === NOVA_POSHTA_DELIVERY) {
    delivery.city = values.city.trim();
    if (values.deliveryByAddressPicked) {
      delivery.street = values.street.trim();
      delivery.home_address = values.homeAddress.trim();
      if (values.apartmentAddress.trim()) {
        delivery.apartment_address = values.apartmentAddress.trim();
      }
      if (values.exitAddress.trim())
        delivery.entrance = values.exitAddress.trim();
      if (values.floorAddress.trim())
        delivery.floor = values.floorAddress.trim();
    } else {
      delivery.warehouse = values.warehouse.trim();
    }
  }

  return {
    items,
    customer: {
      name: values.name.trim(),
      location: values.location.trim(),
    },
    delivery,
    payment_method: values.picked.trim(),
    comment: values.comment.trim(),
  };
}

function getSubmissionErrorMessage(error: unknown): string {
  if (error instanceof InvalidOrderResponseError) return error.message;
  return 'Не вдалося підтвердити замовлення. Перевірте з’єднання та спробуйте ще раз.';
}

const INITIAL_VALUES: TOrderFormValues = {
  name: '',
  location: '',
  deliveryPicked: '',
  city: '',
  warehouse: '',
  deliveryByAddressPicked: false,
  street: '',
  homeAddress: '',
  apartmentAddress: '',
  exitAddress: '',
  floorAddress: '',
  picked: '',
  comment: '',
};

export default function Order() {
  const {
    cartItems,
    cartLines,
    itemCount,
    subtotal,
    clearCart,
    removeFromCart,
    loadCartProducts,
  } = useBuyer();
  const {
    error: cartError,
    isLoading: isCartLoading,
    missingIds,
    retry: retryCart,
  } = useCartProducts(cartItems, loadCartProducts);
  const [receipt, setReceipt] = useState<TOrderReceipt | null>(null);
  const idempotencyKeyRef = useRef<{ fingerprint: string; key: string } | null>(
    null
  );

  if (receipt) return <AfterOrder receipt={receipt} />;

  if (cartItems.length === 0) {
    return (
      <>
        <SectionTitle name={CHECKOUT_TITLE} />
        <div className="rounded-default bg-white p-6 text-center shadow-default">
          <p className="mb-4">{CART_EMPTY_MESSAGE}</p>
          <Link href={ROUTES.CATALOGUE} className="text-blue-700 underline">
            Перейти до каталогу
          </Link>
        </div>
      </>
    );
  }

  if (isCartLoading) {
    return (
      <>
        <SectionTitle name={CHECKOUT_TITLE} />
        <CheckoutSkeleton />
      </>
    );
  }

  if (
    cartError ||
    missingIds.length > 0 ||
    cartLines.length !== cartItems.length
  ) {
    return (
      <>
        <SectionTitle name={CHECKOUT_TITLE} />
        <div
          role="alert"
          className="rounded-default bg-white p-6 shadow-default"
        >
          {cartError && (
            <>
              <p className="mb-4">{cartError}</p>
              <button
                type="button"
                className="text-blue-700 underline"
                onClick={retryCart}
              >
                Спробувати завантажити знову
              </button>
            </>
          )}
          {!cartError && (
            <>
              <p className="mb-4">
                Приберіть недоступні оголошення, щоб продовжити.
              </p>
              <UnavailableCartItems
                productIds={missingIds}
                onRemove={removeFromCart}
                className="flex flex-col gap-3"
              />
            </>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <SectionTitle
        className="md:mb-[64px] xl:mb-[88px]"
        name={CHECKOUT_TITLE}
      />
      <Formik<TOrderFormValues>
        initialValues={INITIAL_VALUES}
        validationSchema={orderSchema}
        onSubmit={async (values, formik) => {
          formik.setStatus(undefined);
          try {
            const payload = buildOrderPayload(
              values,
              cartItems.map((item) => ({
                product_id: item.productId,
                quantity: item.quantity,
              }))
            );
            const fingerprint = JSON.stringify(payload);
            const idempotencyKey =
              idempotencyKeyRef.current?.fingerprint === fingerprint
                ? idempotencyKeyRef.current.key
                : makeIdempotencyKey();
            idempotencyKeyRef.current = { fingerprint, key: idempotencyKey };
            const order = await createOrder(payload, idempotencyKey);
            setReceipt({
              order,
              items: cartLines,
              customer: payload.customer,
              delivery: payload.delivery,
              paymentMethod: payload.payment_method,
            });
            clearCart();
          } catch (error) {
            formik.setStatus(getSubmissionErrorMessage(error));
          }
        }}
      >
        {(formik) => (
          <Form
            id="orderFormSubmit"
            className="grid grid-cols-1 items-start md:grid-cols-2 md:gap-x-4 xl:grid-cols-[minmax(0,845px)_411px] xl:gap-x-6"
          >
            <div className="md:col-start-1 md:row-start-1 xl:col-start-1">
              <OrderCheckout formik={formik} />
            </div>
            <div className="md:col-span-2 xl:col-span-1 xl:col-start-1">
              <OrderListHeader />
            </div>
            <div className="md:col-span-2 xl:col-span-1 xl:col-start-1">
              <Delivery />
            </div>
            <div className="md:col-span-2 xl:col-span-1 xl:col-start-1">
              <OrderPaymentDetails />
            </div>
            {typeof formik.status === 'string' && (
              <p
                role="alert"
                data-testid="order-submit-error"
                className="mb-6 rounded-default border border-red-800 bg-white p-4 text-red-800 md:col-span-2 xl:col-span-1 xl:col-start-1"
              >
                {formik.status}
              </p>
            )}
            <div className="mt-10 h-fit w-full md:col-start-2 md:row-start-1 md:mt-0 xl:sticky xl:top-[calc(var(--header-height)+24px)] xl:row-span-5 xl:row-start-1">
              <OrderFinalPrice
                itemsQuantity={itemCount}
                totalPrice={subtotal}
                mode="checkout"
                isSubmitting={formik.isSubmitting}
              />
            </div>
          </Form>
        )}
      </Formik>
    </>
  );
}
