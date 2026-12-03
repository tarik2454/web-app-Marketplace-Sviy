'use client';

import { ChevronLeftIcon, ChevronRightIcon } from '@/assets/icons';
import React, { ReactNode, useState } from 'react';
import ReactPaginate from 'react-paginate';

type PaginationItem = {
  id: number;
};

type PropsPagination<T> = {
  itemsPerPage: number;
  array: T[];
  renderItemLi: (item: T, index: number) => ReactNode;
  styleUl: string;
  currentPage?: number;
  pageCount?: number;
  isPageData?: boolean;
  onPageChange?: (page: number) => void;
};

export default function Pagination<T extends PaginationItem>({
  itemsPerPage,
  array,
  renderItemLi,
  styleUl,
  currentPage: controlledPage,
  pageCount: controlledPageCount,
  isPageData = false,
  onPageChange,
}: PropsPagination<T>) {
  const [requestedPage, setCurrentPage] = useState(0);

  const pageCount = controlledPageCount ?? Math.ceil(array.length / itemsPerPage);
  const requestedCurrentPage = controlledPage ?? requestedPage;
  const currentPage = Math.min(requestedCurrentPage, Math.max(0, pageCount - 1));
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

      <ReactPaginate
        className="flex justify-center items-center gap-5"
        breakLabel="..."
        nextLabel={<ChevronRightIcon className="text-neutral-400" />}
        nextClassName="flex px-px py-1"
        onPageChange={handlePageClick}
        activeClassName="text-blue-900"
        pageRangeDisplayed={3}
        marginPagesDisplayed={1}
        pageCount={pageCount}
        previousLabel={<ChevronLeftIcon className="text-neutral-400" />}
        previousClassName="flex px-px py-1"
        forcePage={currentPage}
        renderOnZeroPageCount={null}
      />
    </div>
  );
}
