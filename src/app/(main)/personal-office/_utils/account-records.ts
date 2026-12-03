import { ACCOUNT_RECORD_PAGE_SIZES } from '@/constants/account-records';
import type { AccountOrderRecord, RecordPage } from '@/types/account-records';

export type VisiblePage<T> = {
  items: T[];
  count: number;
  page: number;
  pageCount: number;
};

export function selectVisiblePage<T>(input: {
  response: RecordPage<T>;
  page: number;
  pageSize: number;
  search: string;
  getSearchText: (item: T) => string;
  include?: (item: T) => boolean;
  compare?: (left: T, right: T) => number;
}): VisiblePage<T> {
  const { response, page, pageSize, search, getSearchText, include, compare } = input;
  if (response.paginated) {
    const pageCount = Math.max(1, Math.ceil(response.count / pageSize));
    return {
      items: response.results,
      count: response.count,
      page: Math.min(page, pageCount),
      pageCount,
    };
  }

  const query = search.trim().toLocaleLowerCase();
  const filtered = response.results.filter(item => {
    if (include && !include(item)) return false;
    return !query || getSearchText(item).toLocaleLowerCase().includes(query);
  });
  const sorted = compare ? [...filtered].sort(compare) : filtered;
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  return {
    items: sorted.slice(start, start + pageSize),
    count: sorted.length,
    page: currentPage,
    pageCount,
  };
}

export function getAccountRecordPageSize(
  isOnMobile: boolean,
  isOnTablet: boolean
): number {
  if (isOnMobile) return ACCOUNT_RECORD_PAGE_SIZES.mobile;
  if (isOnTablet) return ACCOUNT_RECORD_PAGE_SIZES.tablet;
  return ACCOUNT_RECORD_PAGE_SIZES.desktop;
}

function compareAccountOrders(ordering: string) {
  return (left: AccountOrderRecord, right: AccountOrderRecord): number => {
    if (ordering === 'number') {
      return left.number.localeCompare(right.number, 'uk');
    }
    if (ordering === 'total') {
      return (left.total ?? 0) - (right.total ?? 0);
    }
    return Date.parse(right.createdAt) - Date.parse(left.createdAt);
  };
}

export function selectVisibleOrderPage(input: {
  response: RecordPage<AccountOrderRecord>;
  page: number;
  pageSize: number;
  ordering: string;
  confirmedStatuses?: Readonly<Record<string, string>>;
  search?: string;
  statusFilter?: string;
}): VisiblePage<AccountOrderRecord> {
  const {
    response,
    page,
    pageSize,
    ordering,
    confirmedStatuses = {},
    search = '',
    statusFilter = 'all',
  } = input;
  const orders = response.results.map(order => ({
    ...order,
    status: confirmedStatuses[String(order.id)] ?? order.status,
  }));

  return selectVisiblePage({
    response: { ...response, results: orders },
    page,
    pageSize,
    search,
    getSearchText: order =>
      `${order.number} ${order.items.map(item => item.name).join(' ')}`,
    include: order => statusFilter === 'all' || order.status === statusFilter,
    compare: compareAccountOrders(ordering),
  });
}
