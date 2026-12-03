'use client';

import { CheckMarkIcon } from '@/assets/icons';
import type { CreatedOrder } from '@/types/marketplace';
import ButtonBlock from './ButtonBlock';

export default function AfterOrder({ order }: { order: CreatedOrder }) {
  const statusLabel = order.status === 'accepted' ? 'Підтверджене' : 'Створене';
  const serverTotal =
    order.total !== undefined && order.currency
      ? `${new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 }).format(order.total)} ${order.currency}`
      : null;

  return (
    <section
      aria-labelledby="order-confirmation-title"
      className="rounded-[20px] bg-white px-4 py-8 shadow-default md:px-10"
      data-testid="order-confirmation"
    >
      <div className="mb-8 flex items-center justify-center gap-4 text-center md:mb-12">
        <CheckMarkIcon className="h-6 w-6 fill-[#038620] md:h-11 md:w-11" />
        <h2 id="order-confirmation-title" className="text-xl md:text-[32px]">
          Дякуємо, замовлення прийнято
        </h2>
      </div>

      <dl className="mb-8 flex flex-col gap-4 border-b border-neutral-300 pb-6 md:mb-10">
        <div className="flex flex-wrap justify-between gap-2">
          <dt>Номер замовлення</dt>
          <dd data-testid="confirmed-order-id" className="font-medium">{order.id}</dd>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <dt>Статус</dt>
          <dd>{statusLabel}</dd>
        </div>
        {serverTotal && (
          <div className="flex flex-wrap justify-between gap-2">
            <dt>Сума за підтвердженням сервера</dt>
            <dd data-testid="confirmed-order-total" className="font-medium">
              {serverTotal}
            </dd>
          </div>
        )}
      </dl>
      <ButtonBlock />
    </section>
  );
}
