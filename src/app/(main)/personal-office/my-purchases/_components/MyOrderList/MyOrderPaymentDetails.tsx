'use client';

import { useState } from 'react';

import { OrderSummary } from '@/app/(main)/personal-office/_components/AccountRecords';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import { getRecordErrorMessage } from '@/server/account-records';
import type { TAccountOrderRecord } from '@/types/account-records';

import MyOrderFeedback from './MyOrderFeedback';

type TProps = {
  order: TAccountOrderRecord;
  onCancel: (order: TAccountOrderRecord) => Promise<void>;
};

export default function MyOrderPaymentDetails({ order, onCancel }: TProps) {
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isCancelable = !['fulfilled', 'canceled'].includes(
    order.status.toLowerCase()
  );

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
        <OrderSummary order={order} includeComment={false} />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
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
