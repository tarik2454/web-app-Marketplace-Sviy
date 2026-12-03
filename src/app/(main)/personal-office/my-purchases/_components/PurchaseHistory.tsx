'use client';

import { useMemo, useState } from 'react';

import Dropdown from '@/components/ui/Dropdown';
import ScreenSize from '@/hooks/useMediaQuery';
import { ACCOUNT_RECORD_SORT_OPTIONS } from '@/constants/account-records';
import { cancelOrder, fetchPurchases } from '@/api/account-records';
import type { AccountOrderRecord } from '@/types/account-records';
import { RecordPagination } from '@/app/(main)/personal-office/_components/AccountRecords';
import {
  getAccountRecordPageSize,
  selectVisibleOrderPage,
} from '@/app/(main)/personal-office/_utils/account-records';
import { useAccountPage } from '@/queries/useAccountPage';
import MyOrderList from './MyOrderList';

export default function PurchaseHistory() {
  const { isOnMobile, isOnTablet } = ScreenSize();
  const pageSize = getAccountRecordPageSize(isOnMobile, isOnTablet);
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [ordering, setOrdering] = useState<string>('-created_at');
  const [confirmedStatuses, setConfirmedStatuses] = useState<Record<string, string>>({});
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
    setPage(1);
    setSearch(searchText.trim());
  };

  const handleCancel = async (order: AccountOrderRecord) => {
    await cancelOrder(order.id);
    setConfirmedStatuses(previous => ({ ...previous, [String(order.id)]: 'canceled' }));
  };

  return (
    <div className="max-xl:pt-8 pb-8">
      <form role="search" onSubmit={handleSearch} className="mb-5 flex h-[50px] min-w-0 items-center rounded-[20px] border border-blue-500 px-3 py-2">
        <input
          aria-label="Пошук у покупках"
          className="min-w-0 flex-1 bg-transparent px-2 py-1 outline-none"
          type="search"
          placeholder="Номер замовлення або товар"
          value={searchText}
          onChange={event => setSearchText(event.target.value)}
        />
        <button type="submit" className="shrink-0 px-3 text-blue-800">Знайти</button>
      </form>

      <div className="mb-5 flex items-center justify-between">
        <span className="pt-5" aria-live="polite">Всього: {visible?.count ?? 0}</span>
        <Dropdown
          options={[...ACCOUNT_RECORD_SORT_OPTIONS]}
          value={ordering}
          onChange={option => {
            if (!option) return;
            setOrdering(option.value);
            setPage(1);
          }}
          placeholder="Сортувати"
          id="purchase-sort"
          dropdownName="Сортувати покупки"
          wrapperClassName="w-[193px] [&>label]:sr-only"
          menuClassName="!w-[193px]"
        />
      </div>

      {loading && <p role="status">Завантажуємо покупки…</p>}
      {!loading && error && (
        <div role="alert" className="rounded-2xl bg-white p-5 shadow">
          <p>{error}</p>
          <button type="button" className="mt-3 text-blue-800 underline" onClick={retry}>Спробувати ще раз</button>
        </div>
      )}
      {!loading && !error && visible && (
        <>
          {visible.items.length === 0 ? (
            <p className="rounded-2xl bg-white p-5">Покупок не знайдено.</p>
          ) : (
            <ul className="flex flex-col gap-5">
              {visible.items.map(order => (
                <MyOrderList key={order.id} order={order} onCancel={handleCancel} />
              ))}
            </ul>
          )}
          <RecordPagination
            label="Сторінки покупок"
            page={visible.page}
            pageCount={visible.pageCount}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
}
