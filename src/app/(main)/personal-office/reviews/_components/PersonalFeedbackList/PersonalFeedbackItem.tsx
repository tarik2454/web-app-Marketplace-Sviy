'use client';

import { useState } from 'react';

import Link from 'next/link';

import {
  RecordStatus,
  ReviewProductImage,
} from '@/app/(main)/personal-office/_components/AccountRecords';
import RecordDetailsButton from '@/app/(main)/personal-office/_components/RecordDetailsButton';
import { TrashIcon } from '@/assets/icons';
import { ACCOUNT_RECORD_MISSING_DATE } from '@/constants/account-records';
import { getProductCardPath } from '@/constants/routes';
import { useAccountRecordDetails } from '@/hooks/useAccountRecordDetails';
import { getRecordErrorMessage } from '@/server/account-records';
import type { TAccountReviewRecord } from '@/types/account-records';

import ReviewRating from './ReviewRating';

type TProps = {
  review: TAccountReviewRecord;
  onDelete: (review: TAccountReviewRecord) => Promise<void>;
};

const REVIEW_DIRECTION_LABELS = {
  written: 'Залишений відгук',
  received: 'Отриманий відгук',
} satisfies Record<TAccountReviewRecord['direction'], string>;

export default function PersonalFeedbackItem({ review, onDelete }: TProps) {
  const details = useAccountRecordDetails(review.id, 'review');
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
      <article
        className={`h-full w-full rounded-[20px] border-l-4 bg-white p-4 px-5 py-2.5 shadow ${review.canDelete ? 'border-orange-500' : 'border-blue-900'}`}
      >
        <div className="flex min-w-0 gap-3">
          <div className="mr-3 h-[81px] max-w-[85px] shrink-0 overflow-hidden rounded-[10px] md:mr-6">
            <ReviewProductImage review={review} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col justify-between py-0 md:flex-row md:py-2.5">
            <div className="min-w-0">
              <p className="mb-3 break-words text-gray-900 md:mb-5">
                {review.product.name || 'Відгук про товар'}
              </p>
              <ReviewRating
                rating={review.rating}
                className="mb-3 flex gap-2 md:mb-0"
              />
            </div>
            <div className="flex shrink-0 items-center justify-between gap-8 md:justify-start">
              <time
                className="text-sm md:text-base"
                dateTime={review.createdAt || undefined}
              >
                {review.createdAt || ACCOUNT_RECORD_MISSING_DATE}
              </time>
              <RecordDetailsButton details={details} />
            </div>
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {pending && (
          <p role="status" className="mt-3 text-sm">
            Видаляємо відгук…
          </p>
        )}
        {details.isOpen && (
          <div id={details.detailsId} className="space-y-4 pt-0 md:pt-5">
            <div className="flex justify-between">
              <div>
                {review.author.name && (
                  <p className="mb-3 hidden text-[20px] md:block">
                    {review.author.name}
                  </p>
                )}
                <ReviewRating
                  rating={review.rating}
                  className="mb-5 hidden gap-2 md:flex"
                />
                <p className="text-sm text-gray-600 md:hidden">
                  {REVIEW_DIRECTION_LABELS[review.direction]}
                </p>
              </div>
              <div className="hidden text-right md:block">
                <time dateTime={review.createdAt || undefined}>
                  {review.createdAt || ACCOUNT_RECORD_MISSING_DATE}
                </time>
                <RecordStatus status={review.status} />
              </div>
            </div>
            <p className="break-words">
              {review.comment || 'Коментар не додано.'}
            </p>
            <div className="flex flex-col justify-between gap-5 md:flex-row">
              {review.product.id && (
                <Link
                  className="inline-flex max-w-[196px] items-center justify-center rounded-[20px] bg-gradient-to-r from-amber-500 to-orange-300 px-8 py-2.5 text-sm text-white shadow transition-colors hover:from-amber-500 hover:to-amber-500 md:max-w-full md:py-3 md:text-base"
                  href={getProductCardPath(review.product.id)}
                >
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
