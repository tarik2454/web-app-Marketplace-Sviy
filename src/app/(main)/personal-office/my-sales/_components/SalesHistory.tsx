'use client';

import { useMemo, useState } from 'react';

import Dropdown from '@/components/ui/Dropdown';
import ScreenSize from '@/hooks/useMediaQuery';
import {
  ACCOUNT_RECORD_SORT_OPTIONS,
  ACCOUNT_SALES_FILTER_OPTIONS,
} from '@/constants/account-records';
import { fetchSales, updateSaleStatus } from '@/api/account-records';
import type { AccountOrderRecord } from '@/types/account-records';
import { RecordPagination } from '@/app/(main)/personal-office/_components/AccountRecords';
import {
  getAccountRecordPageSize,
  selectVisibleOrderPage,
} from '@/app/(main)/personal-office/_utils/account-records';
import { useAccountPage } from '@/queries/useAccountPage';
import MySalesList from './MySalesList';

export default function SalesHistory() {
  const { isOnMobile, isOnTablet } = ScreenSize();
  const pageSize = getAccountRecordPageSize(isOnMobile, isOnTablet);
  const [page, setPage] = useState(1);
  const [ordering, setOrdering] = useState<string>('-created_at');
  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmedStatuses, setConfirmedStatuses] = useState<Record<string, string>>({});
  const query = useMemo(
    () => ({ page, pageSize, ordering, status: statusFilter }),
    [ordering, page, pageSize, statusFilter]
  );
  const { data, loading, error, retry } = useAccountPage(fetchSales, query);

  const visible = useMemo(() => {
    if (!data) return null;
    return selectVisibleOrderPage({
      response: data,
      page,
      pageSize,
      ordering,
      confirmedStatuses,
      statusFilter,
    });
  }, [confirmedStatuses, data, ordering, page, pageSize, statusFilter]);

  const handleUpdateStatus = async (order: AccountOrderRecord, nextStatus: string) => {
    const confirmedStatus = await updateSaleStatus(order.id, nextStatus);
    setConfirmedStatuses(previous => ({
      ...previous,
      [String(order.id)]: confirmedStatus,
    }));
  };

  return (
    <div className="min-w-0 pb-8">
      <div className="flex mt-5 mb-5 sm:justify-between md:justify-end md:gap-6 xl:mt-0">
        <Dropdown
          options={[...ACCOUNT_RECORD_SORT_OPTIONS]}
          value={ordering}
          onChange={option => {
            if (!option) return;
            setOrdering(option.value);
            setPage(1);
          }}
          placeholder="Сортувати"
          dropdownName="Сортувати продажі"
          id="sales-sort"
          wrapperClassName="w-[164px] md:w-[193px] [&>label]:sr-only"
          menuClassName="!w-[164px] md:!w-[193px]"
        />
        <Dropdown
          options={[...ACCOUNT_SALES_FILTER_OPTIONS]}
          value={statusFilter}
          onChange={option => {
            if (!option) return;
            setStatusFilter(option.value);
            setPage(1);
          }}
          placeholder="Всі замовлення"
          dropdownName="Фільтр за статусом"
          id="sales-status-filter"
          wrapperClassName="w-[165px] md:w-[193px] [&>label]:sr-only"
          menuClassName="!w-[165px] md:!w-[193px]"
        />
      </div>
      <p className="mb-5" aria-live="polite">Всього: {visible?.count ?? 0}</p>
      {loading && <p role="status">Завантажуємо продажі…</p>}
      {!loading && error && (
        <div role="alert" className="rounded-2xl bg-white p-5 shadow">
          <p>{error}</p>
          <button type="button" className="mt-3 text-blue-800 underline" onClick={retry}>Спробувати ще раз</button>
        </div>
      )}
      {!loading && !error && visible && (
        <>
          {visible.items.length === 0 ? (
            <p className="rounded-2xl bg-white p-5">Продажів не знайдено.</p>
          ) : (
            <ul className="flex flex-col gap-5">
              {visible.items.map(order => (
                <MySalesList key={order.id} order={order} onUpdateStatus={handleUpdateStatus} />
              ))}
            </ul>
          )}
          <RecordPagination
            label="Сторінки продажів"
            page={visible.page}
            pageCount={visible.pageCount}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
}
