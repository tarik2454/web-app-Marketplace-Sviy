'use client';

import { useState } from 'react';

import { StarIcon } from '@/assets/icons';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import Modal from '@/components/ui/Modal';
import {
  createOrderReview,
  getRecordErrorMessage,
} from '@/server/account-records';
import type { TAccountOrderRecord, TRecordId } from '@/types/account-records';

type TProps = {
  order: TAccountOrderRecord;
  isOpen: boolean;
  onClose: () => void;
};

export default function MyOrderFeedback({ order, isOpen, onClose }: TProps) {
  const [itemId, setItemId] = useState<TRecordId | ''>(
    order.items[0]?.id ?? ''
  );
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (itemId === '' || rating < 1 || !comment.trim()) {
      setError('Оберіть товар, оцінку та напишіть коментар.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await createOrderReview({
        orderId: order.id,
        itemId,
        rating,
        comment: comment.trim(),
      });
      setConfirmed(true);
    } catch (reason) {
      setError(getRecordErrorMessage(reason));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Залишити відгук про товар"
      stylesWrapper="!fixed !left-1/2 !top-1/2 !max-h-[calc(100vh-2rem)] !w-[min(96vw,768px)] !max-w-none !-translate-x-1/2 !-translate-y-1/2 !overflow-y-auto !rounded-2xl !px-5 !py-6 md:!px-10"
    >
      <h2 className="mb-5 text-2xl text-gray-900">Залишити відгук</h2>
      {confirmed && (
        <div>
          <p role="status" className="mb-5">
            Відгук збережено сервером.
          </p>
          <OrangeButton onClick={onClose}>Готово</OrangeButton>
        </div>
      )}
      {!confirmed && (
        <form onSubmit={handleSubmit} className="space-y-5">
          {order.items.length > 1 && (
            <label className="block">
              <span className="mb-2 block">Товар</span>
              <select
                className="w-full rounded-xl border border-gray-400 p-3"
                value={String(itemId)}
                onChange={(event) => {
                  const selected = order.items.find(
                    (item) => String(item.id) === event.target.value
                  );
                  setItemId(selected?.id ?? '');
                }}
                required
              >
                {order.items.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <fieldset>
            <legend className="mb-2">Ваша оцінка</legend>
            <div className="flex gap-2">
              {Array.from({ length: 5 }, (_, index) => {
                const value = index + 1;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} з 5 зірок`}
                    aria-pressed={rating === value}
                    onClick={() => setRating(value)}
                    className={`rounded p-1 text-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700 ${value <= rating ? 'text-orange-500' : 'text-gray-400'}`}
                  >
                    <StarIcon />
                  </button>
                );
              })}
            </div>
          </fieldset>
          <label className="block">
            <span className="mb-2 block">Ваш коментар</span>
            <textarea
              className="w-full rounded-2xl border border-gray-400 p-3"
              rows={5}
              required
              value={comment}
              onChange={(event) => setComment(event.target.value)}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-4">
            <OrangeButton type="submit" disabled={submitting}>
              {submitting ? 'Зберігаємо…' : 'Залишити відгук'}
            </OrangeButton>
            <button
              type="button"
              className="rounded-full px-5 py-3 text-gray-700 underline"
              onClick={onClose}
            >
              Скасувати
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
