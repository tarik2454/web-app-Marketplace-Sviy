'use client';

import React, { ReactNode, useState } from 'react';

import ReactPaginate from 'react-paginate';

import { PageNextIcon } from '@/assets/icons';

type TPaginationItem = {
  id: number;
};

type TPropsPagination<T> = {
  itemsPerPage: number;
  array: T[];
  renderItemLi: (item: T, index: number) => ReactNode;
  styleUl: string;
  currentPage?: number;
  pageCount?: number;
  isPageData?: boolean;
  onPageChange?: (page: number) => void;
};

export default function Pagination<T extends TPaginationItem>({
  itemsPerPage,
  array,
  renderItemLi,
  styleUl,
  currentPage: controlledPage,
  pageCount: controlledPageCount,
  isPageData = false,
  onPageChange,
}: TPropsPagination<T>) {
  const [requestedPage, setCurrentPage] = useState(0);

  const pageCount =
    controlledPageCount ?? Math.ceil(array.length / itemsPerPage);
  const requestedCurrentPage = controlledPage ?? requestedPage;
  const currentPage = Math.min(
    requestedCurrentPage,
    Math.max(0, pageCount - 1)
  );
  const startIndex = currentPage * itemsPerPage;
  const currentItems = isPageData
    ? array
    : array.slice(startIndex, startIndex + itemsPerPage);

  const handlePageClick = (selectedPage: { selected: number }) => {
    if (onPageChange) {
      onPageChange(selectedPage.selected);
      return;
    }
    setCurrentPage(selectedPage.selected);
  };

  return (
    <div>
      <ul className={styleUl}>
        {currentItems.map((item, index) => renderItemLi(item, index))}
      </ul>

      {pageCount > 1 && (
        <ReactPaginate
          className="flex items-center justify-center gap-5"
          breakLabel="..."
          nextLabel={<PageNextIcon className="text-neutral-400" />}
          nextClassName="flex p-[9px]"
          onPageChange={handlePageClick}
          activeClassName="text-blue-900"
          pageRangeDisplayed={3}
          marginPagesDisplayed={1}
          pageCount={pageCount}
          previousLabel={
            <PageNextIcon className="rotate-180 text-neutral-400" />
          }
          previousClassName="flex p-[9px]"
          forcePage={currentPage}
          renderOnZeroPageCount={null}
        />
      )}
    </div>
  );
}
