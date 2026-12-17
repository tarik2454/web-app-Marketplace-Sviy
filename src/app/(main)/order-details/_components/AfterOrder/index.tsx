'use client';

import { CheckMarkIcon } from '@/assets/icons';
import ProductImage from '@/components/common/ProductImage';
import { CURRENCY_SYMBOL, UNIT_LABELS } from '@/constants/marketplace';
import type {
  TCartLine,
  TCreateOrderRequest,
  TCreatedOrder,
} from '@/types/marketplace';
import { formatMoney } from '@/utils/money';

import ButtonBlock from './ButtonBlock';

const ORDER_STATUS_LABELS = {
  accepted: 'Підтверджене',
  created: 'Створене',
} satisfies Record<TCreatedOrder['status'], string>;

export type TOrderReceipt = {
  order: TCreatedOrder;
  items: readonly TCartLine[];
  customer: TCreateOrderRequest['customer'];
  delivery: TCreateOrderRequest['delivery'];
  paymentMethod: TCreateOrderRequest['payment_method'];
};

export default function AfterOrder({ receipt }: { receipt: TOrderReceipt }) {
  const { order, items, customer, delivery, paymentMethod } = receipt;
  const serverTotal =
    order.total !== undefined && order.currency
      ? `${formatMoney(order.total)} ${order.currency}`
      : null;
  const streetAddress = [delivery.street, delivery.home_address]
    .filter(Boolean)
    .join(' ');
  const address = [
    delivery.city || customer.location,
    delivery.warehouse || streetAddress,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <section
      aria-labelledby="order-confirmation-title"
      data-testid="order-confirmation"
    >
      <div className="mb-10 flex min-h-16 items-start gap-4 md:mb-16 md:min-h-0 md:items-center md:justify-center md:gap-6 xl:mb-[60px]">
        <CheckMarkIcon className="size-6 shrink-0 fill-[#038620] md:size-8 xl:size-12" />
        <h1
          id="order-confirmation-title"
          className="text-xl md:text-2xl xl:font-lora xl:text-[32px]/[41px]"
        >
          Дякуємо, Ваше замовлення прийнято!
        </h1>
      </div>

      <div className="rounded-default bg-white px-4 py-5 shadow-default xl:px-10 xl:py-8">
        <p className="mb-10 break-words text-xl">
          № <span data-testid="confirmed-order-id">{order.id}</span>
        </p>
        <div className="grid gap-10 xl:grid-cols-[309px_minmax(0,1fr)] xl:gap-x-[86px]">
          <div className="min-w-0 xl:col-start-2 xl:row-start-1">
            <ul className="mb-5 divide-y divide-neutral-400 border-b border-neutral-400">
              {items.map(({ product, quantity, lineTotal }) => (
                <li
                  key={product.id}
                  className="grid grid-cols-[82px_minmax(0,1fr)] items-center gap-3 py-5 first:pt-0 md:grid-cols-[120px_minmax(0,1fr)_auto]"
                >
                  <ProductImage
                    product={product}
                    thumbnail
                    className="!size-[82px] rounded-default md:!size-[120px]"
                  />
                  <div className="min-w-0 break-words">
                    <p>{product.name}</p>
                    <p className="text-sm text-neutral-600">
                      {quantity} {UNIT_LABELS[product.unit] ?? product.unit} ×{' '}
                      {formatMoney(product.price)} {CURRENCY_SYMBOL}
                    </p>
                    <p className="text-sm md:hidden">
                      {formatMoney(lineTotal)} {CURRENCY_SYMBOL}
                    </p>
                  </div>
                  <p className="hidden whitespace-nowrap md:block">
                    {formatMoney(lineTotal)} {CURRENCY_SYMBOL}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="space-y-3 text-sm md:text-base">
              <div className="flex justify-between gap-4">
                <dt>Оплата</dt>
                <dd className="text-right">{paymentMethod}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Доставка</dt>
                <dd className="text-right">{delivery.method}</dd>
              </div>
              {serverTotal && (
                <div className="flex justify-between gap-4">
                  <dt>Разом</dt>
                  <dd
                    data-testid="confirmed-order-total"
                    className="font-medium"
                  >
                    {serverTotal}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="min-w-0 break-words xl:col-start-1 xl:row-span-2 xl:row-start-1">
            <h2 className="mb-5 text-xl md:text-2xl">
              Інформація про замовлення
            </h2>
            <p className="mb-2">{ORDER_STATUS_LABELS[order.status]}</p>
            <p className="mb-2">{customer.name}</p>
            {address && <p className="text-blue-700">{address}</p>}
          </div>

          <div className="xl:col-start-2 xl:row-start-2">
            <ButtonBlock />
          </div>
        </div>
      </div>
    </section>
  );
}
