'use client';

import { useState } from 'react';

import { getRecordStatusBorderClassName } from '@/app/(main)/personal-office/_components/AccountRecords';
import OrderRecordHeader from '@/app/(main)/personal-office/_components/OrderRecordHeader';
import Dropdown from '@/components/ui/Dropdown';
import { ACCOUNT_ORDER_STATUS_LABELS } from '@/constants/account-records';
import { useAccountRecordDetails } from '@/hooks/useAccountRecordDetails';
import { getRecordErrorMessage } from '@/server/account-records';
import type { TAccountOrderRecord } from '@/types/account-records';
import type { TSelectOption } from '@/types/select-option';

import MySalesListOpen from './MySalesListOpen';

const ACCOUNT_ORDER_STATUS_OPTIONS = [
  { value: 'new', label: ACCOUNT_ORDER_STATUS_LABELS.new },
  { value: 'inprogress', label: ACCOUNT_ORDER_STATUS_LABELS.inprogress },
  { value: 'fulfilled', label: ACCOUNT_ORDER_STATUS_LABELS.fulfilled },
  { value: 'canceled', label: ACCOUNT_ORDER_STATUS_LABELS.canceled },
] as const;

type TProps = {
  order: TAccountOrderRecord;
  onUpdateStatus: (order: TAccountOrderRecord, status: string) => Promise<void>;
};

export default function MySalesList({ order, onUpdateStatus }: TProps) {
  const details = useAccountRecordDetails(order.id, 'sale');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStatus = async (option: TSelectOption | null) => {
    if (!option || option.value === order.status) return;
    if (
      !window.confirm(
        `Змінити статус замовлення №${order.number} на «${option.label}»?`
      )
    )
      return;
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
      <article
        className={`w-full rounded-[20px] border-l-4 ${getRecordStatusBorderClassName(order.status)} bg-white p-4 shadow`}
      >
        <OrderRecordHeader order={order} kind="sale" details={details}>
          <Dropdown
            options={[...ACCOUNT_ORDER_STATUS_OPTIONS]}
            value={order.status}
            onChange={(option) => void handleStatus(option)}
            placeholder="Статус"
            id={`sale-status-${encodeURIComponent(String(order.id))}`}
            dropdownName="Статус замовлення"
            wrapperClassName="w-[142px] md:w-[193px] [&>label]:sr-only"
            menuClassName="!w-[142px] md:!w-[193px]"
          />
        </OrderRecordHeader>
        {pending && (
          <p role="status" className="mt-3 text-sm">
            Оновлюємо статус…
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {details.isOpen && (
          <MySalesListOpen order={order} id={details.detailsId} />
        )}
      </article>
    </li>
  );
}
