'use client';

import { useState } from 'react';

import Dropdown from '@/components/ui/Dropdown';
import type { AccountOrderRecord } from '@/types/account-records';
import { getRecordErrorMessage } from '@/api/account-records';
import { ACCOUNT_ORDER_STATUS_OPTIONS } from '@/constants/account-records';
import { ChevronDownIcon, ChevronUpIcon } from '@/assets/icons';
import {
  getRecordStatusBorderClassName,
  OrderItemThumbnails,
} from '@/app/(main)/personal-office/_components/AccountRecords';
import MySalesListOpen from './MySalesListOpen';

type Props = {
  order: AccountOrderRecord;
  onUpdateStatus: (order: AccountOrderRecord, status: string) => Promise<void>;
};

export default function MySalesList({ order, onUpdateStatus }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const detailLabel = isOpen ? 'Згорнути' : 'Деталі';

  const handleStatus = async (option: { value: string; label: string } | null) => {
    if (!option || option.value === order.status) return;
    if (!window.confirm(`Змінити статус замовлення №${order.number} на «${option.label}»?`)) return;
    setPending(true);
    setError(null);
    try {
      await onUpdateStatus(order, option.value);
    } catch (reason) {
      setError(getRecordErrorMessage(reason));
    } finally {
      setPending(false);
    }
  };

  return (
    <li className="w-full">
      <article className={`w-full rounded-[20px] border-l-4 ${getRecordStatusBorderClassName(order.status)} bg-white p-4 shadow`}>
        <div className="flex min-w-0 flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
          <div className="mb-2.5 flex items-center gap-3 md:order-2 md:mb-0">
            <p className="font-medium">Замовлення №{order.number}</p>
            <time className="text-sm text-gray-600 md:text-base" dateTime={order.createdAt || undefined}>
              {order.createdAt || 'Дата не вказана'}
            </time>
          </div>
          <div className="mb-2.5 flex min-w-0 justify-between gap-3 md:order-3 md:mb-0 md:gap-6">
            {order.items[0] && (
              <p className="min-w-0 break-words md:mb-2.5">{order.items[0].name}</p>
            )}
            <p className="shrink-0 font-medium">
              <span className="mr-2 block text-sm md:mb-2.5 md:inline md:text-base">Сума замовлення</span>
              {order.total === undefined ? '—' : `${order.total} ${order.currency}`}
            </p>
          </div>
          <div className="mb-2.5 flex items-center md:order-1 md:mb-0">
            <OrderItemThumbnails items={order.items} />
          </div>
          <div className="flex min-w-0 items-center justify-between gap-3 md:order-4 md:justify-end">
            <Dropdown
              options={[...ACCOUNT_ORDER_STATUS_OPTIONS]}
              value={order.status}
              onChange={option => void handleStatus(option)}
              placeholder="Статус"
              id={`sale-status-${encodeURIComponent(String(order.id))}`}
              dropdownName="Статус замовлення"
              wrapperClassName="w-[142px] md:w-[193px] [&>label]:sr-only"
              menuClassName="!w-[142px] md:!w-[193px]"
            />
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`sale-details-${encodeURIComponent(String(order.id))}`}
              aria-label={detailLabel}
              onClick={() => setIsOpen(value => !value)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              {isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
            </button>
          </div>
        </div>
        {pending && <p role="status" className="mt-3 text-sm">Оновлюємо статус…</p>}
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        {isOpen && (
          <MySalesListOpen
            order={order}
            id={`sale-details-${encodeURIComponent(String(order.id))}`}
          />
        )}
      </article>
    </li>
  );
}
