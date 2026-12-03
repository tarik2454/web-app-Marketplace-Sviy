'use client';

import { useState } from 'react';

import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import type { AccountOrderRecord } from '@/types/account-records';
import { getRecordErrorMessage } from '@/api/account-records';
import MyOrderFeedback from './MyOrderFeedback';

type Props = {
  order: AccountOrderRecord;
  onCancel: (order: AccountOrderRecord) => Promise<void>;
};

export default function MyOrderPaymentDetails({ order, onCancel }: Props) {
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isCancelable = !['fulfilled', 'canceled'].includes(order.status.toLowerCase());

  const handleCancel = async () => {
    if (!window.confirm(`Скасувати замовлення №${order.number}?`)) return;
    setError(null);
    setIsCanceling(true);
    try {
      await onCancel(order);
    } catch (reason) {
      setError(getRecordErrorMessage(reason));
    } finally {
      setIsCanceling(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="border-t border-gray-200 pt-4">
        <p className="mb-4 text-lg">Деталі оплати та доставки</p>
        <dl className="grid min-w-0 gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-gray-500">Оплата</dt>
            <dd className="break-words">{order.paymentMethod ?? 'Не вказано'}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Доставка</dt>
            <dd className="break-words">{order.delivery?.method ?? 'Не вказано'}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Разом</dt>
            <dd>{order.total === undefined ? '—' : `${order.total} ${order.currency}`}</dd>
          </div>
        </dl>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <OrangeButton
          onClick={handleCancel}
          disabled={!isCancelable || isCanceling}
          cssSettings="px-5 py-2.5"
        >
          {isCanceling ? 'Скасовуємо…' : 'Скасувати замовлення'}
        </OrangeButton>
        <button
          type="button"
          onClick={() => setIsReviewOpen(true)}
          disabled={order.items.length === 0}
          className="rounded-full px-5 py-3 text-blue-800 underline disabled:text-gray-400"
        >
          Залишити відгук
        </button>
      </div>
      <MyOrderFeedback
        order={order}
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
      />
    </div>
  );
}
