'use client';

import { useMemo, useState } from 'react';

import RecordResults from '@/app/(main)/personal-office/_components/RecordResults';
import { selectVisiblePage } from '@/app/(main)/personal-office/_utils/account-records';
import Dropdown from '@/components/ui/Dropdown';
import { ACCOUNT_RECORD_SORT_OPTIONS } from '@/constants/account-records';
import { useAccountPage } from '@/hooks/useAccountPage';
import { useAccountRecordPagination } from '@/hooks/useAccountRecordPagination';
import { deleteReview, fetchReviews } from '@/server/account-records';
import type {
  TAccountReviewRecord,
  TRecordQuery,
} from '@/types/account-records';

import {
  ACCOUNT_REVIEW_DIRECTION_OPTIONS,
  ALL_REVIEWS_FILTER_OPTION,
} from '../_constants/review-filters';
import PersonalFeedbackItem from './PersonalFeedbackList/PersonalFeedbackItem';

type TAccountReviewDirectionFilter = NonNullable<TRecordQuery['direction']>;

export default function PersonalFeedback() {
  const { page, pageSize, ordering, setPage, resetPage, changeOrdering } =
    useAccountRecordPagination();
  const [direction, setDirection] = useState<TAccountReviewDirectionFilter>(
    ALL_REVIEWS_FILTER_OPTION.value
  );
  const query = useMemo(
    () => ({ page, pageSize, ordering, direction }),
    [direction, ordering, page, pageSize]
  );
  const { data, loading, error, retry } = useAccountPage(fetchReviews, query);

  const visible = useMemo(() => {
    if (!data) return null;
    return selectVisiblePage({
      response: data,
      page,
      pageSize,
      search: '',
      getSearchText: (review) =>
        `${review.product.name} ${review.author.name ?? ''} ${review.comment}`,
      include: (review) =>
        direction === ALL_REVIEWS_FILTER_OPTION.value ||
        review.direction === direction,
      compare: (left, right) => {
        if (ordering === 'number')
          return left.product.name.localeCompare(right.product.name, 'uk');
        if (ordering === 'total') return left.rating - right.rating;
        return Date.parse(right.createdAt) - Date.parse(left.createdAt);
      },
    });
  }, [data, direction, ordering, page, pageSize]);

  const handleDelete = async (review: TAccountReviewRecord) => {
    await deleteReview(review.id);
    retry();
  };

  return (
    <div className="min-w-0 pb-8">
      <div className="mb-5 flex w-full justify-end gap-10 pt-8 md:pt-10 xl:pt-0">
        <Dropdown
          options={[...ACCOUNT_REVIEW_DIRECTION_OPTIONS]}
          value={direction}
          onChange={(option) => {
            if (!option) return;
            setDirection(option.value as TAccountReviewDirectionFilter);
            resetPage();
          }}
          placeholder={ALL_REVIEWS_FILTER_OPTION.label}
          dropdownName="Тип відгуків"
          id="review-direction"
          wrapperClassName="w-[166px] md:w-[193px] [&>label]:sr-only"
          menuClassName="!w-[193px]"
        />
        <Dropdown
          options={[...ACCOUNT_RECORD_SORT_OPTIONS]}
          value={ordering}
          onChange={(option) => changeOrdering(option?.value)}
          placeholder="Сортувати"
          dropdownName="Сортувати відгуки"
          id="review-sort"
          wrapperClassName="w-[166px] md:w-[193px] [&>label]:sr-only"
          menuClassName="!w-[166px] md:!w-[193px]"
        />
      </div>
      <p className="mb-5" aria-live="polite">
        Всього: {visible?.count ?? 0}
      </p>
      <RecordResults
        loading={loading}
        error={error}
        retry={retry}
        page={visible}
        loadingMessage="Завантажуємо відгуки…"
        emptyMessage="Відгуків не знайдено."
        paginationLabel="Сторінки відгуків"
        onPageChange={setPage}
      >
        {visible?.items.map((review) => (
          <PersonalFeedbackItem
            key={review.id}
            review={review}
            onDelete={handleDelete}
          />
        ))}
      </RecordResults>
    </div>
  );
}
