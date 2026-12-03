'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Form, Formik } from 'formik';
import Link from 'next/link';

import { useBuyer } from '@/providers/BuyerProvider';
import { createOrder, InvalidOrderResponseError } from '@/api/orders';
import type {
  CreateOrderRequest,
  CreatedOrder,
  OrderFormValues,
} from '@/types/marketplace';
import Container from '@/components/common/Container';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import OrderFinalPrice from '@/components/common/OrderFinalPrice';
import Section from '@/components/common/Section';
import SectionTitle from '@/components/ui/SectionTitle';

import Delivery from './Delivery';
import OrderCheckout from './OrderCheckout';
import OrderListHeader from './OrderListHeader';
import OrderPaymentDetails from './OrderPaymentDetails';
import { orderSchema } from '../_utils/validationSchemaOrder';
import AfterOrder from './AfterOrder';

type LoadedCart = {
  key: string;
  missingIds: number[];
  error?: string;
};

const NOVA_POSHTA_DELIVERY = 'Доставка на Нову Пошту';

function makeIdempotencyKey(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
  }
  throw new Error('Безпечний ключ запиту недоступний. Оновіть сторінку.');
}

function buildOrderPayload(
  values: OrderFormValues,
  items: CreateOrderRequest['items']
): CreateOrderRequest {
  const delivery: CreateOrderRequest['delivery'] = {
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
      if (values.exitAddress.trim()) delivery.entrance = values.exitAddress.trim();
      if (values.floorAddress.trim()) delivery.floor = values.floorAddress.trim();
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

const INITIAL_VALUES: OrderFormValues = {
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
  const [loadedCart, setLoadedCart] = useState<LoadedCart | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);
  const idempotencyKeyRef = useRef<{ fingerprint: string; key: string } | null>(null);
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
        if (active) setLoadedCart({ key: requestKey, missingIds });
      })
      .catch(error => {
        if (!active) return;
        setLoadedCart({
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

  const currentCart = loadedCart?.key === requestKey ? loadedCart : null;
  const isCartLoading = cartItems.length > 0 && currentCart === null;
  const missingIds = currentCart?.missingIds ?? [];

  if (createdOrder) {
    return (
      <Section className="pt-[43px] pb-10 md:pt-[38px] md:pb-[96px] xl:pt-[98px] xl:pb-[164px]">
        <Container>
          <AfterOrder order={createdOrder} />
        </Container>
      </Section>
    );
  }

  if (cartItems.length === 0) {
    return (
      <Section className="pt-[43px] pb-10 md:pt-[38px] md:pb-[96px] xl:pt-[98px] xl:pb-[164px]">
        <Container>
          <SectionTitle name="Оформлення замовлення" />
          <div className="rounded-default bg-white p-6 text-center shadow-default">
            <p className="mb-4">Ваш кошик порожній.</p>
            <Link href="/catalogue" className="text-blue-700 underline">
              Перейти до каталогу
            </Link>
          </div>
        </Container>
      </Section>
    );
  }

  if (isCartLoading) {
    return (
      <Section className="pt-[43px] pb-10 md:pt-[38px] md:pb-[96px] xl:pt-[98px] xl:pb-[164px]">
        <Container>
          <SectionTitle name="Оформлення замовлення" />
          <p role="status">Завантажуємо товари кошика…</p>
        </Container>
      </Section>
    );
  }

  if (currentCart?.error || missingIds.length > 0 || cartLines.length !== cartItems.length) {
    return (
      <Section className="pt-[43px] pb-10 md:pt-[38px] md:pb-[96px] xl:pt-[98px] xl:pb-[164px]">
        <Container>
          <SectionTitle name="Оформлення замовлення" />
          <div role="alert" className="rounded-default bg-white p-6 shadow-default">
            {currentCart?.error ? (
              <>
                <p className="mb-4">{currentCart.error}</p>
                <button
                  type="button"
                  className="text-blue-700 underline"
                  onClick={() => setRetryCount(count => count + 1)}
                >
                  Спробувати завантажити знову
                </button>
              </>
            ) : (
              <>
                <p className="mb-4">Приберіть недоступні оголошення, щоб продовжити.</p>
                <ul className="flex flex-col gap-3">
                  {missingIds.map(id => (
                    <li key={id} className="flex items-center justify-between gap-4">
                      <span>Оголошення №{id}</span>
                      <button
                        type="button"
                        className="text-red-700 underline"
                        onClick={() => removeFromCart(id)}
                      >
                        Видалити
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </Container>
      </Section>
    );
  }

  return (
    <Section className="pt-[43px] pb-10 md:pt-[38px] md:pb-[96px] xl:pt-[98px] xl:pb-[164px]">
      <Container>
        <SectionTitle
          className="md:mb-[64px] xl:mb-[88px]"
          name="Оформлення замовлення"
        />
        <Formik<OrderFormValues>
          initialValues={INITIAL_VALUES}
          validationSchema={orderSchema}
          onSubmit={async (values, formik) => {
            formik.setStatus(undefined);
            try {
              const payload = buildOrderPayload(
                values,
                cartItems.map(item => ({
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
              setCreatedOrder(order);
              clearCart();
            } catch (error) {
              formik.setStatus(getSubmissionErrorMessage(error));
            }
          }}
        >
          {formik => (
            <Form
              id="orderFormSubmit"
              className="grid grid-cols-1 items-start md:grid-cols-[minmax(0,1fr)_190px] md:gap-x-4 xl:grid-cols-[minmax(0,845px)_392px] xl:gap-x-6"
            >
              <div className="md:col-start-1 md:row-start-1 xl:col-start-1">
                <OrderCheckout formik={formik} />
              </div>
              <div className="md:col-span-2 xl:col-start-1 xl:col-span-1">
                <OrderListHeader />
              </div>
              <div className="md:col-span-2 xl:col-start-1 xl:col-span-1">
                <Delivery />
              </div>
              <div className="md:col-span-2 xl:col-start-1 xl:col-span-1">
                <OrderPaymentDetails />
              </div>
              {typeof formik.status === 'string' && (
                <p
                  role="alert"
                  data-testid="order-submit-error"
                  className="mb-6 rounded-default border border-red-800 bg-white p-4 text-red-800 md:col-span-2 xl:col-start-1 xl:col-span-1"
                >
                  {formik.status}
                </p>
              )}
              <div className="mt-10 h-fit w-full md:col-start-2 md:row-start-1 md:mt-0 md:w-[190px] xl:sticky xl:top-[137px] xl:col-start-2 xl:row-start-1 xl:row-span-5 xl:w-[392px]">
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
      </Container>
    </Section>
  );
}
