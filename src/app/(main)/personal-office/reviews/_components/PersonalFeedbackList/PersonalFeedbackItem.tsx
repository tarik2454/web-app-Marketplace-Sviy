'use client';

import { useState } from 'react';
import Link from 'next/link';

import { getRecordErrorMessage } from '@/api/account-records';
import type { AccountReviewRecord } from '@/types/account-records';
import { RecordStatus } from '@/app/(main)/personal-office/_components/AccountRecords';
import { ChevronDownIcon, ChevronUpIcon, StarIcon, TrashIcon } from '@/assets/icons';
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
      <article className={`h-full w-full rounded-[20px] border-l-4 bg-white p-4 px-5 py-2.5 shadow ${review.canDelete ? 'border-orange-500' : 'border-blue-900'}`}>
        <div className="flex min-w-0 gap-3">
          <div className="mr-3 h-[81px] max-w-[85px] shrink-0 overflow-hidden rounded-[10px] md:mr-6">
            <ReviewProductImage review={review} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-between py-0 md:flex-row md:py-2.5">
            <div className="min-w-0">
              <p className="mb-3 break-words text-gray-900 md:mb-5">{review.product.name || 'Відгук про товар'}</p>
              <ul className="mb-3 flex gap-2 md:mb-0" aria-label={`Оцінка ${review.rating} з 5`}>
                {Array.from({ length: review.rating }, (_, index) => (
                  <li key={index} className="h-[18px] w-[18px]">
                    <StarIcon width={18} height={18} className="text-orange-500" />
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex shrink-0 items-center justify-between gap-8 md:justify-start">
              <time className="text-sm md:text-base" dateTime={review.createdAt || undefined}>
                {review.createdAt || 'Дата не вказана'}
              </time>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`review-details-${encodeURIComponent(String(review.id))}`}
                onClick={() => setIsOpen(value => !value)}
                aria-label={isOpen ? 'Згорнути' : 'Деталі'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                {isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
              </button>
            </div>
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        {pending && <p role="status" className="mt-3 text-sm">Видаляємо відгук…</p>}
        {isOpen && (
          <div id={`review-details-${encodeURIComponent(String(review.id))}`} className="space-y-4 pt-0 md:pt-5">
            <div className="flex justify-between">
              <div>
                {review.author.name && <p className="mb-3 hidden text-[20px] md:block">{review.author.name}</p>}
                <ul className="mb-5 hidden gap-2 md:flex" aria-label={`Оцінка ${review.rating} з 5`}>
                  {Array.from({ length: review.rating }, (_, index) => (
                    <li key={index} className="h-[18px] w-[18px]">
                      <StarIcon width={18} height={18} className="text-orange-500" />
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-gray-600 md:hidden">
                  {review.direction === 'written' ? 'Залишений відгук' : 'Отриманий відгук'}
                </p>
              </div>
              <div className="hidden text-right md:block">
                <time dateTime={review.createdAt || undefined}>{review.createdAt || 'Дата не вказана'}</time>
                <RecordStatus status={review.status} />
              </div>
            </div>
            <p className="break-words">{review.comment || 'Коментар не додано.'}</p>
            <div className="flex flex-col justify-between gap-5 md:flex-row">
              {review.product.id && (
                <Link className="inline-flex max-w-[196px] items-center justify-center rounded-[20px] bg-gradient-to-r from-amber-500 to-orange-300 px-8 py-2.5 text-sm text-white shadow transition-colors hover:from-amber-500 hover:to-amber-500 md:max-w-full md:py-3 md:text-base" href={`/product-card/${review.product.id}`}>
                  Переглянути товар
                </Link>
              )}
              {review.canDelete && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void handleDelete()}
                  className="flex items-center gap-2 text-sm text-gray-500 disabled:opacity-50 md:text-base"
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
