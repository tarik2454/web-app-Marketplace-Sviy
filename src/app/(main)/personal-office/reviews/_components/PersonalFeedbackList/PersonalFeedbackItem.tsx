'use client';

import { useState } from 'react';
import Link from 'next/link';

import { getRecordErrorMessage } from '@/api/account-records';
import type { AccountReviewRecord } from '@/types/account-records';
import { RecordStatus } from '@/app/(main)/personal-office/_components/AccountRecords';
import { StarIcon, TrashIcon } from '@/assets/icons';
import { ReviewProductImage } from '@/app/(main)/personal-office/_components/AccountRecords';

type Props = {
  review: AccountReviewRecord;
  onDelete: (review: AccountReviewRecord) => Promise<void>;
};

export default function PersonalFeedbackItem({ review, onDelete }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!review.canDelete) return;
    if (!window.confirm('Видалити цей відгук? Дію не можна скасувати.')) return;
    setPending(true);
    setError(null);
    try {
      await onDelete(review);
    } catch (reason) {
      setError(getRecordErrorMessage(reason));
    } finally {
      setPending(false);
    }
  };

  return (
    <li className="w-full">
      <article className="w-full rounded-[20px] border-l-4 border-blue-900 bg-white p-4 shadow">
        <div className="flex min-w-0 gap-4">
          <ReviewProductImage review={review} />
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 md:flex-row md:items-start">
            <div className="min-w-0">
              <p className="break-words text-gray-900">{review.product.name || 'Відгук про товар'}</p>
              <p className="text-sm text-gray-600">
                Оцінка: {review.rating} з 5 · {review.createdAt || 'Дата не вказана'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <RecordStatus status={review.status} />
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`review-details-${encodeURIComponent(String(review.id))}`}
                onClick={() => setIsOpen(value => !value)}
                className="rounded-full px-3 py-2 text-blue-800 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                {isOpen ? 'Згорнути' : 'Деталі'}
              </button>
            </div>
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        {pending && <p role="status" className="mt-3 text-sm">Видаляємо відгук…</p>}
        {isOpen && (
          <div id={`review-details-${encodeURIComponent(String(review.id))}`} className="mt-5 space-y-4 border-t border-gray-200 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                {review.author.name && <p className="font-medium">{review.author.name}</p>}
                <p className="text-sm text-gray-600">{review.direction === 'written' ? 'Залишений відгук' : 'Отриманий відгук'}</p>
              </div>
              <p className="flex" aria-label={`Оцінка ${review.rating} з 5`}>
                {Array.from({ length: 5 }, (_, index) => (
                  <StarIcon
                    key={index}
                    width={16}
                    height={16}
                    className={index < review.rating ? 'text-orange-500' : 'text-gray-300'}
                  />
                ))}
              </p>
            </div>
            <p className="break-words">{review.comment || 'Коментар не додано.'}</p>
            <div className="flex flex-wrap gap-4">
              {review.product.id && (
                <Link className="rounded-full bg-blue-800 px-5 py-3 text-white" href={`/product-card/${review.product.id}`}>
                  Переглянути товар
                </Link>
              )}
              {review.canDelete && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void handleDelete()}
                  className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-gray-700 underline disabled:opacity-50"
                >
                  <TrashIcon />
                  Видалити відгук
                </button>
              )}
            </div>
          </div>
        )}
      </article>
    </li>
  );
}
