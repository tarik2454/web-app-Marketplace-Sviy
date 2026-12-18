'use client';

import { useMemo, useState } from 'react';

import RecordResults from '@/app/(main)/personal-office/_components/RecordResults';
import { selectVisibleOrderPage } from '@/app/(main)/personal-office/_utils/account-records';
import Dropdown from '@/components/ui/Dropdown';
import { ACCOUNT_RECORD_SORT_OPTIONS } from '@/constants/account-records';
import { useAccountPage } from '@/hooks/useAccountPage';
import { useAccountRecordPagination } from '@/hooks/useAccountRecordPagination';
import { fetchSales, updateSaleStatus } from '@/server/account-records';
import type { TAccountOrderRecord } from '@/types/account-records';

import MySalesList from './MySalesList';
import {
  ACCOUNT_SALES_FILTER_OPTIONS,
  ALL_SALES_FILTER_OPTION,
} from '../_constants/sales-filters';

export default function SalesHistory() {
  const { page, pageSize, ordering, setPage, resetPage, changeOrdering } =
    useAccountRecordPagination();
  const [statusFilter, setStatusFilter] = useState<string>(
    ALL_SALES_FILTER_OPTION.value
  );
  const [confirmedStatuses, setConfirmedStatuses] = useState<
    Record<string, string>
  >({});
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

  const handleUpdateStatus = async (
    order: TAccountOrderRecord,
    nextStatus: string
  ) => {
    const confirmedStatus = await updateSaleStatus(order.id, nextStatus);
    setConfirmedStatuses((previous) => ({
      ...previous,
      [String(order.id)]: confirmedStatus,
    }));
  };

  return (
    <div className="min-w-0 pb-8">
      <div className="mb-5 mt-5 flex sm:justify-between md:justify-end md:gap-6 xl:mt-0">
        <Dropdown
          options={[...ACCOUNT_RECORD_SORT_OPTIONS]}
          value={ordering}
          onChange={(option) => changeOrdering(option?.value)}
          placeholder="Сортувати"
          dropdownName="Сортувати продажі"
          id="sales-sort"
          wrapperClassName="w-[164px] md:w-[193px] [&>label]:sr-only"
          menuClassName="!w-[164px] md:!w-[193px]"
        />
        <Dropdown
          options={[...ACCOUNT_SALES_FILTER_OPTIONS]}
          value={statusFilter}
          onChange={(option) => {
            if (!option) return;
            setStatusFilter(option.value);
            resetPage();
          }}
          placeholder={ALL_SALES_FILTER_OPTION.label}
          dropdownName="Фільтр за статусом"
          id="sales-status-filter"
          wrapperClassName="w-[165px] md:w-[193px] [&>label]:sr-only"
          menuClassName="!w-[165px] md:!w-[193px]"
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
        loadingMessage="Завантажуємо продажі…"
        emptyMessage="Продажів не знайдено."
        paginationLabel="Сторінки продажів"
        onPageChange={setPage}
      >
        {visible?.items.map((order) => (
          <MySalesList
            key={order.id}
            order={order}
            onUpdateStatus={handleUpdateStatus}
          />
        ))}
      </RecordResults>
    </div>
  );
}
