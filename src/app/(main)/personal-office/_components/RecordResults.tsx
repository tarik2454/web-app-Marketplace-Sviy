import type { ReactNode } from 'react';

import { RecordPagination } from './AccountRecords';
import AccountResultsSkeleton from './AccountResultsSkeleton';

import type { TVisiblePage } from '../_utils/account-records';

type TProps = {
  loading: boolean;
  error: string | null;
  retry: () => void;
  page: TVisiblePage<unknown> | null;
  loadingMessage: string;
  emptyMessage: string;
  paginationLabel: string;
  onPageChange: (page: number) => void;
  children: ReactNode;
};

export default function RecordResults({
  loading,
  error,
  retry,
  page,
  loadingMessage,
  emptyMessage,
  paginationLabel,
  onPageChange,
  children,
}: TProps) {
  if (loading) return <AccountResultsSkeleton message={loadingMessage} />;

  if (error) {
    return (
      <div role="alert" className="rounded-2xl bg-white p-5 shadow">
        <p>{error}</p>
        <button
          type="button"
          className="mt-3 text-blue-800 underline"
          onClick={retry}
        >
          Спробувати ще раз
        </button>
      </div>
    );
  }

  if (!page) return null;

  return (
    <>
      {page.items.length === 0 && (
        <p className="rounded-2xl bg-white p-5">{emptyMessage}</p>
      )}
      {page.items.length > 0 && (
        <ul className="flex flex-col gap-5">{children}</ul>
      )}
      <RecordPagination
        label={paginationLabel}
        page={page.page}
        pageCount={page.pageCount}
        onChange={onPageChange}
      />
    </>
  );
}
