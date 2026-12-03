'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchMyAdverts } from '@/api/products';
import type { ProductPage, ProductQuery } from '@/types/catalogue';
import { BUYER_SORT_OPTIONS, CURRENCY_SYMBOL, DEFAULT_PRODUCT_PAGE_SIZE, type BuyerSortKey } from '@/constants/marketplace';
import { filterAndSortProducts } from '@/utils/filterAndSortProducts';
import type { Product } from '@/types/marketplace';
import Dropdown from '@/components/ui/Dropdown';
import ProductImage from '@/components/common/ProductImage';
import { SearchIcon } from '@/assets/icons';

type Result = { products: Product[]; count: number };
type Query = ProductQuery & { sort: BuyerSortKey; q: string };

function selectPage(result: ProductPage, query: Query): Result {
  if (result.isPaginated) return result;
  const products = filterAndSortProducts(result.products, {
    category: '', area: '', availability: '', minPrice: '', maxPrice: '',
  }, query.q, query.sort);
  const start = (query.page - 1) * query.pageSize;
  return { products: products.slice(start, start + query.pageSize), count: products.length };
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
  query: Query;
  onPageChange: (page: number) => void;
  onCountChange: (count: number) => void;
}) {
  const [result, setResult] = useState<Result | 'error' | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchMyAdverts(query, controller.signal).then(result => {
      if (!controller.signal.aborted) {
        const page = selectPage(result, query);
        setResult(page);
        onCountChange(page.count);
      }
    }).catch(() => {
      if (!controller.signal.aborted) setResult('error');
    });
    return () => controller.abort();
  }, [query, attempt, onCountChange]);

  if (result === null) return <p role="status">Завантажуємо ваші оголошення…</p>;
  if (result === 'error') return (
    <div role="alert">
      <p>Не вдалося завантажити ваші оголошення.</p>
      <button className="text-blue-700 underline" onClick={() => { setResult(null); setAttempt(attempt + 1); }}>
        Спробувати ще раз
      </button>
    </div>
  );

  return (
    <>
      {result.products.length === 0 && <p>Оголошень не знайдено.</p>}
      <ul className="mb-5 flex flex-col gap-5 md:mb-10">
        {result.products.map(product => (
          <li key={product.id} className="relative flex w-full flex-col rounded-[20px] bg-white px-4 py-5">
            <div className="flex flex-col md:flex-row">
              <div className="mb-3 mr-6 flex gap-2 md:flex-col xl:mb-0 xl:gap-3">
                <p>№ {product.id}</p>
                {product.createdAt && (
                  <time className="text-gray-600" dateTime={product.createdAt}>
                    {formatListingDate(product.createdAt)}
                  </time>
                )}
              </div>
              <div className="flex min-w-0">
                <div className="mr-3 h-[64px] w-[62px] shrink-0 overflow-hidden rounded-[10px] md:mr-6">
                  <ProductImage product={product} thumbnail className="!rounded-[10px]" />
                </div>
                <div className="min-w-0">
                  <Link href={'/product-card/' + product.id} className="mb-3 block break-words">
                    {product.name}
                  </Link>
                  <p>{product.price} {CURRENCY_SYMBOL}</p>
                  {product.location && <p className="text-gray-600">{product.location}</p>}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {result.count > query.pageSize && (
        <nav aria-label="Сторінки оголошень" className="mt-5 flex items-center gap-4">
          <button disabled={query.page <= 1} onClick={() => onPageChange(query.page - 1)}>Попередня</button>
          <span>{query.page} / {Math.ceil(result.count / query.pageSize)}</span>
          <button disabled={query.page * query.pageSize >= result.count} onClick={() => onPageChange(query.page + 1)}>Наступна</button>
        </nav>
      )}
    </>
  );
}

export default function MyAdverts() {
  const [query, setQuery] = useState<Query>({ page: 1, pageSize: DEFAULT_PRODUCT_PAGE_SIZE, q: '', sort: 'newest' });
  const [count, setCount] = useState(0);

  return (
    <div className="pb-8 md:pb-10">
      <div className="mb-8 flex w-full flex-col-reverse gap-6 pt-8 md:pt-10 xl:mb-5 xl:flex-row xl:pt-0">
        <form role="search" className="flex h-[50px] flex-1 items-center gap-2 rounded-[20px] border border-blue-500 px-3" onSubmit={event => {
          event.preventDefault();
          const q = String(new FormData(event.currentTarget).get('q') ?? '').trim();
          setCount(0);
          setQuery(previous => ({ ...previous, q, page: 1 }));
        }}>
          <SearchIcon aria-hidden="true" className="shrink-0 text-blue-700" />
          <input type="search" name="q" aria-label="Пошук у моїх оголошеннях" placeholder="Назва оголошення"
            className="h-full min-w-0 flex-1 bg-transparent px-1 outline-none" />
          <button className="text-blue-700" type="submit">Знайти</button>
        </form>
        <Link href="/personal-office/new-ad" className="flex w-full max-w-[215px] items-center justify-center rounded-[20px] bg-gradient-to-r from-amber-500 to-orange-300 px-8 py-3 text-white shadow transition-colors hover:from-amber-500 hover:to-amber-500">
          Додати оголошення
        </Link>
      </div>
      <div className="mb-5 flex items-center justify-between">
        <p className="pt-5 text-sm md:text-base" aria-live="polite">Всього: {count}</p>
        <Dropdown
          options={[...BUYER_SORT_OPTIONS]}
          value={query.sort}
          onChange={option => {
            if (!option) return;
            setCount(0);
            setQuery(previous => ({ ...previous, sort: option.value as BuyerSortKey, page: 1 }));
          }}
          placeholder="Сортувати"
          id="my-ads-sort"
          wrapperClassName="w-[193px]"
          menuClassName="!w-[193px]"
        />
      </div>
      <MyAdsResults key={JSON.stringify(query)} query={query}
        onPageChange={page => setQuery(previous => ({ ...previous, page }))}
        onCountChange={setCount} />
    </div>
  );
}
