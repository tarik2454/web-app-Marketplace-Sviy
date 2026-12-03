'use client';

import { useMemo, useState } from 'react';

import Dropdown from '@/components/ui/Dropdown';
import ScreenSize from '@/hooks/useMediaQuery';
import {
  ACCOUNT_RECORD_SORT_OPTIONS,
  ACCOUNT_REVIEW_DIRECTION_OPTIONS,
} from '@/constants/account-records';
import { deleteReview, fetchReviews } from '@/api/account-records';
import type { AccountReviewRecord } from '@/types/account-records';
import { RecordPagination } from '@/app/(main)/personal-office/_components/AccountRecords';
import { getAccountRecordPageSize, selectVisiblePage } from '@/app/(main)/personal-office/_utils/account-records';
import { useAccountPage } from '@/queries/useAccountPage';
import PersonalFeedbackList from './PersonalFeedbackList';

export default function PersonalFeedback() {
  const { isOnMobile, isOnTablet } = ScreenSize();
  const pageSize = getAccountRecordPageSize(isOnMobile, isOnTablet);
  const [page, setPage] = useState(1);
  const [direction, setDirection] = useState<'all' | 'written' | 'received'>('all');
  const [ordering, setOrdering] = useState<string>('-created_at');
  const query = useMemo(
    () => ({ page, pageSize, ordering, direction }),
    [direction, ordering, page, pageSize]
  );
  const { data, loading, error, retry } = useAccountPage(fetchReviews, query);

  const visible = useMemo(() => {
    if (!data) return null;
    const records: AccountReviewRecord[] = data.results;
    return selectVisiblePage({
      response: data,
      page,
      pageSize,
      search: '',
      getSearchText: review => `${review.product.name} ${review.author.name ?? ''} ${review.comment}`,
      include: review => direction === 'all' || review.direction === direction,
      compare: (left, right) => {
        if (ordering === 'number') return left.product.name.localeCompare(right.product.name, 'uk');
        if (ordering === 'total') return left.rating - right.rating;
        return Date.parse(right.createdAt) - Date.parse(left.createdAt);
      },
    });
  }, [data, direction, ordering, page, pageSize]);

  const handleDelete = async (review: AccountReviewRecord) => {
    await deleteReview(review.id);
    retry();
  };

  return (
    <div className="min-w-0 pb-8">
      <div className="w-full justify-end flex gap-10 mb-5 pt-8 md:pt-10 xl:pt-0">
        <Dropdown
          options={[...ACCOUNT_REVIEW_DIRECTION_OPTIONS]}
          value={direction}
          onChange={option => {
            if (!option) return;
            setDirection(option.value as 'all' | 'written' | 'received');
            setPage(1);
          }}
          placeholder="Всі відгуки"
          dropdownName="Тип відгуків"
          id="review-direction"
          wrapperClassName="w-[166px] md:w-[193px] [&>label]:sr-only"
          menuClassName="!w-[193px]"
        />
        <Dropdown
          options={[...ACCOUNT_RECORD_SORT_OPTIONS]}
          value={ordering}
          onChange={option => {
            if (!option) return;
            setOrdering(option.value);
            setPage(1);
          }}
          placeholder="Сортувати"
          dropdownName="Сортувати відгуки"
          id="review-sort"
          wrapperClassName="w-[166px] md:w-[193px] [&>label]:sr-only"
          menuClassName="!w-[166px] md:!w-[193px]"
        />
      </div>
      <p className="mb-5" aria-live="polite">Всього: {visible?.count ?? 0}</p>
      {loading && <p role="status">Завантажуємо відгуки…</p>}
      {!loading && error && (
        <div role="alert" className="rounded-2xl bg-white p-5 shadow">
          <p>{error}</p>
          <button type="button" className="mt-3 text-blue-800 underline" onClick={retry}>Спробувати ще раз</button>
        </div>
      )}
      {!loading && !error && visible && (
        <>
          {visible.items.length === 0 ? (
            <p className="rounded-2xl bg-white p-5">Відгуків не знайдено.</p>
          ) : (
            <PersonalFeedbackList reviews={visible.items} onDelete={handleDelete} />
          )}
          <RecordPagination
            label="Сторінки відгуків"
            page={visible.page}
            pageCount={visible.pageCount}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
}
