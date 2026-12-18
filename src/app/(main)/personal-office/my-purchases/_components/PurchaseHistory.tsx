'use client';

import { useMemo, useState } from 'react';

import RecordResults from '@/app/(main)/personal-office/_components/RecordResults';
import { selectVisibleOrderPage } from '@/app/(main)/personal-office/_utils/account-records';
import Dropdown from '@/components/ui/Dropdown';
import { ACCOUNT_RECORD_SORT_OPTIONS } from '@/constants/account-records';
import { useAccountPage } from '@/hooks/useAccountPage';
import { useAccountRecordPagination } from '@/hooks/useAccountRecordPagination';
import { cancelOrder, fetchPurchases } from '@/server/account-records';
import type { TAccountOrderRecord } from '@/types/account-records';

import MyOrderList from './MyOrderList';

export default function PurchaseHistory() {
  const { page, pageSize, ordering, setPage, resetPage, changeOrdering } =
    useAccountRecordPagination();
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [confirmedStatuses, setConfirmedStatuses] = useState<
    Record<string, string>
  >({});
  const query = useMemo(
    () => ({ page, pageSize, search, ordering }),
    [ordering, page, pageSize, search]
  );
  const { data, loading, error, retry } = useAccountPage(fetchPurchases, query);

  const visible = useMemo(() => {
    if (!data) return null;
    return selectVisibleOrderPage({
      response: data,
      page,
      pageSize,
      ordering,
      confirmedStatuses,
      search,
    });
  }, [confirmedStatuses, data, ordering, page, pageSize, search]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    resetPage();
    setSearch(searchText.trim());
  };

  const handleCancel = async (order: TAccountOrderRecord) => {
    await cancelOrder(order.id);
    setConfirmedStatuses((previous) => ({
      ...previous,
      [String(order.id)]: 'canceled',
    }));
  };

  return (
    <div className="pb-8 max-xl:pt-8">
      <form
        role="search"
        onSubmit={handleSearch}
        className="mb-5 flex h-[50px] min-w-0 items-center rounded-[20px] border border-blue-500 px-3 py-2"
      >
        <input
          aria-label="Пошук у покупках"
          className="min-w-0 flex-1 bg-transparent px-2 py-1 outline-none"
          type="search"
          placeholder="Номер замовлення або товар"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <button type="submit" className="shrink-0 px-3 text-blue-800">
          Знайти
        </button>
      </form>

      <div className="mb-5 flex items-center justify-between">
        <span className="pt-5" aria-live="polite">
          Всього: {visible?.count ?? 0}
        </span>
        <Dropdown
          options={[...ACCOUNT_RECORD_SORT_OPTIONS]}
          value={ordering}
          onChange={(option) => changeOrdering(option?.value)}
          placeholder="Сортувати"
          id="purchase-sort"
          dropdownName="Сортувати покупки"
          wrapperClassName="w-[193px] [&>label]:sr-only"
          menuClassName="!w-[193px]"
        />
      </div>

      <RecordResults
        loading={loading}
        error={error}
        retry={retry}
        page={visible}
        loadingMessage="Завантажуємо покупки…"
        emptyMessage="Покупок не знайдено."
        paginationLabel="Сторінки покупок"
        onPageChange={setPage}
      >
        {visible?.items.map((order) => (
          <MyOrderList key={order.id} order={order} onCancel={handleCancel} />
        ))}
      </RecordResults>
    </div>
  );
}
