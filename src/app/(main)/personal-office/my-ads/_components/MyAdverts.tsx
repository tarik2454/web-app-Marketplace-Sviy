'use client';

import { useEffect, useState } from 'react';

import Link from 'next/link';

import AccountResultsSkeleton from '@/app/(main)/personal-office/_components/AccountResultsSkeleton';
import { SearchIcon } from '@/assets/icons';
import ProductImage from '@/components/common/ProductImage';
import Dropdown from '@/components/ui/Dropdown';
import Pagination from '@/components/ui/Pagination';
import {
  BUYER_SORT_OPTIONS,
  CURRENCY_SYMBOL,
  DEFAULT_PRODUCT_PAGE_SIZE,
  EMPTY_CATALOGUE_FILTERS,
  type TBuyerSortKey,
} from '@/constants/marketplace';
import { getProductCardPath, ROUTES } from '@/constants/routes';
import { fetchMyAdverts } from '@/server/products';
import type { TProductPage, TProductQuery } from '@/types/catalogue';
import type { TProduct } from '@/types/marketplace';
import { filterAndSortProducts } from '@/utils/filterAndSortProducts';
import { formatMoney } from '@/utils/money';

type TResult = { products: TProduct[]; count: number };
type TQuery = TProductQuery & { sort: TBuyerSortKey; q: string };

function selectPage(result: TProductPage, query: TQuery): TResult {
  if (result.isPaginated) return result;
  const products = filterAndSortProducts(
    result.products,
    EMPTY_CATALOGUE_FILTERS,
    query.q,
    query.sort
  );
  const start = (query.page - 1) * query.pageSize;
  return {
    products: products.slice(start, start + query.pageSize),
    count: products.length,
  };
}

function formatListingDate(value: string) {
  const date = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return date ? `${date[3]}.${date[2]}.${date[1]}` : value;
}

function MyAdsResults({
  query,
  onPageChange,
  onCountChange,
}: {
  query: TQuery;
  onPageChange: (page: number) => void;
  onCountChange: (count: number) => void;
}) {
  const [result, setResult] = useState<TResult | 'error' | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchMyAdverts(query, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          const page = selectPage(result, query);
          setResult(page);
          onCountChange(page.count);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult('error');
      });
    return () => controller.abort();
  }, [query, attempt, onCountChange]);

  if (result === null)
    return (
      <AccountResultsSkeleton
        message="Завантажуємо ваші оголошення…"
        variant="ads"
      />
    );
  if (result === 'error')
    return (
      <div role="alert">
        <p>Не вдалося завантажити ваші оголошення.</p>
        <button
          className="text-blue-700 underline"
          onClick={() => {
            setResult(null);
            setAttempt(attempt + 1);
          }}
        >
          Спробувати ще раз
        </button>
      </div>
    );

  return (
    <>
      {result.products.length === 0 && <p>Оголошень не знайдено.</p>}
      <Pagination
        itemsPerPage={query.pageSize}
        array={result.products}
        currentPage={query.page - 1}
        pageCount={Math.ceil(result.count / query.pageSize)}
        isPageData
        onPageChange={(page) => onPageChange(page + 1)}
        styleUl="mb-5 flex flex-col gap-2 md:mb-10 md:gap-4 xl:gap-5"
        renderItemLi={(product) => (
          <li
            key={product.id}
            className="relative flex min-h-[180px] w-full flex-col rounded-default bg-white px-4 py-5 shadow-default md:min-h-[104px]"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
              <div className="flex shrink-0 gap-2 md:w-24 md:flex-col md:gap-0 xl:w-32">
                <p>№ {product.id}</p>
                {product.createdAt && (
                  <time
                    className="text-sm text-neutral-500"
                    dateTime={product.createdAt}
                  >
                    {formatListingDate(product.createdAt)}
                  </time>
                )}
              </div>
              <div className="flex min-w-0 flex-1 items-center gap-3 md:gap-6">
                <div className="h-16 w-[62px] shrink-0 overflow-hidden rounded-[10px]">
                  <ProductImage
                    product={product}
                    thumbnail
                    className="!rounded-[10px]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={getProductCardPath(product.id)}
                    className="block break-words hover:text-blue-700"
                  >
                    {product.name}
                  </Link>
                  {product.location && (
                    <p className="text-sm text-neutral-500">
                      {product.location}
                    </p>
                  )}
                </div>
                <p className="shrink-0 whitespace-nowrap">
                  {formatMoney(product.price)} {CURRENCY_SYMBOL}
                </p>
              </div>
            </div>
          </li>
        )}
      />
    </>
  );
}

export default function MyAdverts() {
  const [query, setQuery] = useState<TQuery>({
    page: 1,
    pageSize: DEFAULT_PRODUCT_PAGE_SIZE,
    q: '',
    sort: 'newest',
  });
  const [count, setCount] = useState(0);

  return (
    <div className="pb-8 md:pb-10">
      <div className="mb-8 flex w-full flex-col-reverse gap-6 pt-8 md:pt-10 xl:mb-5 xl:flex-row xl:pt-0">
        <form
          role="search"
          className="flex h-[50px] flex-1 items-center gap-2 rounded-[20px] border border-blue-500 px-3"
          onSubmit={(event) => {
            event.preventDefault();
            const q = String(
              new FormData(event.currentTarget).get('q') ?? ''
            ).trim();
            setCount(0);
            setQuery((previous) => ({ ...previous, q, page: 1 }));
          }}
        >
          <SearchIcon aria-hidden="true" className="shrink-0 text-blue-700" />
          <input
            type="search"
            name="q"
            aria-label="Пошук у моїх оголошеннях"
            placeholder="Назва оголошення"
            className="h-full min-w-0 flex-1 bg-transparent px-1 outline-none"
          />
          <button className="text-blue-700" type="submit">
            Знайти
          </button>
        </form>
        <Link
          href={ROUTES.NEW_AD}
          className="flex min-h-[50px] w-full max-w-[215px] items-center justify-center self-end rounded-default bg-gradient-to-r from-amber-500 to-orange-300 px-4 py-2 text-white shadow transition-colors hover:from-amber-500 hover:to-amber-500"
        >
          Додати оголошення
        </Link>
      </div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm md:self-end md:text-base" aria-live="polite">
          Всього: {count}
        </p>
        <Dropdown
          options={[...BUYER_SORT_OPTIONS]}
          value={query.sort}
          onChange={(option) => {
            if (!option) return;
            setCount(0);
            setQuery((previous) => ({
              ...previous,
              sort: option.value as TBuyerSortKey,
              page: 1,
            }));
          }}
          placeholder="Сортувати"
          id="my-ads-sort"
          wrapperClassName="w-[193px]"
          stylesInput="flex h-11 items-center px-2.5 py-0 md:h-[50px] [&>div]:w-full"
          menuClassName="-left-2.5 w-[calc(100%+20px)]"
        />
      </div>
      <MyAdsResults
        key={JSON.stringify(query)}
        query={query}
        onPageChange={(page) => setQuery((previous) => ({ ...previous, page }))}
        onCountChange={setCount}
      />
    </div>
  );
}
