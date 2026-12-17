'use client';

import { useState } from 'react';

import { ACCOUNT_RECORD_DEFAULT_ORDERING } from '@/constants/account-records';
import useScreenSize from '@/hooks/useMediaQuery';

const FIRST_PAGE = 1;
const ACCOUNT_RECORD_PAGE_SIZES = {
  mobile: 1,
  tablet: 2,
  desktop: 3,
} as const;

export function useAccountRecordPagination() {
  const { isOnMobile, isOnTablet } = useScreenSize();
  const [page, setPage] = useState(FIRST_PAGE);
  const [ordering, setOrdering] = useState<string>(
    ACCOUNT_RECORD_DEFAULT_ORDERING
  );

  let pageSize: number = ACCOUNT_RECORD_PAGE_SIZES.desktop;
  if (isOnMobile) {
    pageSize = ACCOUNT_RECORD_PAGE_SIZES.mobile;
  } else if (isOnTablet) {
    pageSize = ACCOUNT_RECORD_PAGE_SIZES.tablet;
  }

  const resetPage = () => setPage(FIRST_PAGE);

  const changeOrdering = (value?: string) => {
    if (value === undefined) return;
    setOrdering(value);
    resetPage();
  };

  return { page, pageSize, ordering, setPage, resetPage, changeOrdering };
}
