'use client';

import { useState } from 'react';

import type { AccountOrderRecord } from '@/types/account-records';
import { ChevronDownIcon, ChevronUpIcon } from '@/assets/icons';
import {
  getRecordStatusBorderClassName,
  OrderItemThumbnails,
  RecordStatus,
} from '@/app/(main)/personal-office/_components/AccountRecords';
import InfoAboutOrder from './InfoAboutOrder';
import MyOrderItemsList from './MyOrderItemsList';
import MyOrderPaymentDetails from './MyOrderPaymentDetails';

type Props = {
  order: AccountOrderRecord;
  onCancel: (order: AccountOrderRecord) => Promise<void>;
};

export default function MyOrderList({ order, onCancel }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const detailsId = `purchase-details-${encodeURIComponent(String(order.id))}`;
  const detailLabel = isOpen ? 'Згорнути' : 'Деталі';

  return (
    <li className="w-full">
      <article className={`w-full rounded-[20px] border-l-4 ${getRecordStatusBorderClassName(order.status)} bg-white p-4 shadow`}>
        <div className="min-w-0 md:flex md:items-center md:justify-between">
          <div className="mb-2.5 flex items-center gap-3 md:order-2">
            <p className="font-medium">Замовлення №{order.number}</p>
            <time className="text-sm text-gray-600 md:text-base" dateTime={order.createdAt || undefined}>
              {order.createdAt || 'Дата не вказана'}
            </time>
          </div>
          <div className="mb-2.5 flex min-w-0 justify-between gap-3 md:order-3 md:mb-0 md:gap-6">
            <p className="shrink-0 font-medium">
              <span className="mr-2 block text-sm md:mb-2.5 md:inline md:text-base">Сума замовлення</span>
              {order.total === undefined ? '—' : `${order.total} ${order.currency}`}
            </p>
          </div>
          <div className="mb-2.5 flex items-center md:order-1 md:mb-0">
            <OrderItemThumbnails items={order.items} />
          </div>
          <div className="flex items-center justify-between gap-3 md:order-4">
            <RecordStatus status={order.status} />
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={detailsId}
              aria-label={detailLabel}
              onClick={() => setIsOpen(value => !value)}
              className="flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              {isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
            </button>
          </div>
        </div>
        {isOpen && (
          <div id={detailsId} className="mt-5 space-y-6 border-t border-gray-200 pt-5">
            <InfoAboutOrder order={order} />
            <MyOrderItemsList items={order.items} />
            <MyOrderPaymentDetails order={order} onCancel={onCancel} />
          </div>
        )}
      </article>
    </li>
  );
}
