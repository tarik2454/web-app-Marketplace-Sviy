'use client';

import { useState } from 'react';

import Dropdown from '@/components/ui/Dropdown';
import type { AccountOrderRecord } from '@/types/account-records';
import { getRecordErrorMessage } from '@/api/account-records';
import { ACCOUNT_ORDER_STATUS_OPTIONS } from '@/constants/account-records';
import { RecordStatus } from '@/app/(main)/personal-office/_components/AccountRecords';
import MySalesListOpen from './MySalesListOpen';

type Props = {
  order: AccountOrderRecord;
  onUpdateStatus: (order: AccountOrderRecord, status: string) => Promise<void>;
};

export default function MySalesList({ order, onUpdateStatus }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      <article className="w-full rounded-[20px] border-l-4 border-amber-500 bg-white p-4 shadow">
        <div className="flex min-w-0 flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="font-medium">Замовлення №{order.number}</p>
            <p className="text-sm text-gray-600">{order.createdAt || 'Дата не вказана'}</p>
          </div>
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 md:justify-end">
            <RecordStatus status={order.status} />
            <p className="font-medium">{order.total === undefined ? '—' : `${order.total} ${order.currency}`}</p>
            <Dropdown
              options={[...ACCOUNT_ORDER_STATUS_OPTIONS]}
              value={order.status}
              onChange={option => void handleStatus(option)}
              placeholder="Статус"
              id={`sale-status-${encodeURIComponent(String(order.id))}`}
              dropdownName="Статус замовлення"
              wrapperClassName="w-[180px]"
              menuClassName="!w-[180px]"
            />
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`sale-details-${encodeURIComponent(String(order.id))}`}
              onClick={() => setIsOpen(value => !value)}
              className="rounded-full px-3 py-2 text-blue-800 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              {isOpen ? 'Згорнути' : 'Деталі'}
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
