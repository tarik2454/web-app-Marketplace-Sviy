import type { ReactNode } from 'react';

import { ACCOUNT_RECORD_MISSING_DATE } from '@/constants/account-records';
import type { useAccountRecordDetails } from '@/hooks/useAccountRecordDetails';
import type { TAccountOrderRecord } from '@/types/account-records';

import { OrderItemThumbnails } from './AccountRecords';
import RecordDetailsButton from './RecordDetailsButton';

type TProps = {
  order: TAccountOrderRecord;
  kind: 'purchase' | 'sale';
  details: ReturnType<typeof useAccountRecordDetails>;
  children: ReactNode;
};

const HEADER_LAYOUTS = {
  purchase: {
    wrapper: 'min-w-0 md:flex md:items-center md:justify-between',
    date: 'mb-2.5 flex items-center gap-3 md:order-2',
    actions: 'flex items-center justify-between gap-3 md:order-4',
  },
  sale: {
    wrapper:
      'flex min-w-0 flex-col gap-2.5 md:flex-row md:items-center md:justify-between',
    date: 'mb-2.5 flex items-center gap-3 md:order-2 md:mb-0',
    actions:
      'flex min-w-0 items-center justify-between gap-3 md:order-4 md:justify-end',
  },
};

export default function OrderRecordHeader({
  order,
  kind,
  details,
  children,
}: TProps) {
  const isSale = kind === 'sale';
  const layout = HEADER_LAYOUTS[kind];

  return (
    <div className={layout.wrapper}>
      <div className={layout.date}>
        <p className="font-medium">Замовлення №{order.number}</p>
        <time
          className="text-sm text-gray-600 md:text-base"
          dateTime={order.createdAt || undefined}
        >
          {order.createdAt || ACCOUNT_RECORD_MISSING_DATE}
        </time>
      </div>
      <div className="mb-2.5 flex min-w-0 justify-between gap-3 md:order-3 md:mb-0 md:gap-6">
        {isSale && order.items[0] && (
          <p className="min-w-0 break-words md:mb-2.5">{order.items[0].name}</p>
        )}
        <p className="shrink-0 font-medium">
          <span className="mr-2 block text-sm md:mb-2.5 md:inline md:text-base">
            Сума замовлення
          </span>
          {order.total === undefined ? '—' : `${order.total} ${order.currency}`}
        </p>
      </div>
      <div className="mb-2.5 flex items-center md:order-1 md:mb-0">
        <OrderItemThumbnails items={order.items} />
      </div>
      <div className={layout.actions}>
        {children}
        <RecordDetailsButton details={details} shrink={isSale} />
      </div>
    </div>
  );
}
