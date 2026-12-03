'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchMyAdverts } from '@/api/products';
import type { ProductPage, ProductQuery } from '@/types/catalogue';
import { BUYER_SORT_OPTIONS, CURRENCY_SYMBOL, DEFAULT_PRODUCT_PAGE_SIZE, type BuyerSortKey } from '@/constants/marketplace';
import { filterAndSortProducts } from '@/utils/filterAndSortProducts';
import type { Product } from '@/types/marketplace';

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

function MyAdsResults({ query, onPageChange }: { query: Query; onPageChange: (page: number) => void }) {
  const [result, setResult] = useState<Result | 'error' | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchMyAdverts(query, controller.signal).then(result => {
      if (!controller.signal.aborted) setResult(selectPage(result, query));
    }).catch(() => {
      if (!controller.signal.aborted) setResult('error');
    });
    return () => controller.abort();
  }, [query, attempt]);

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
      <p className="mb-5">Всього: {result.count}</p>
      {result.products.length === 0 && <p>Оголошень не знайдено.</p>}
      <ul className="flex flex-col gap-2 md:gap-5">
        {result.products.map(product => (
          <li key={product.id} className="flex min-h-[180px] flex-col justify-center rounded-default bg-white p-5 shadow-sm md:min-h-[104px]">
            <Link href={'/product-card/' + product.id} className="text-lg text-blue-700 underline">{product.name}</Link>
            <p>{product.price} {CURRENCY_SYMBOL}</p>
            {product.location && <p className="text-gray-600">{product.location}</p>}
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

  return (
    <div className="py-8 md:py-0">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <form role="search" className="flex flex-1 items-center gap-2" onSubmit={event => {
          event.preventDefault();
          const q = String(new FormData(event.currentTarget).get('q') ?? '').trim();
          setQuery(previous => ({ ...previous, q, page: 1 }));
        }}>
          <input type="search" name="q" aria-label="Пошук у моїх оголошеннях" placeholder="Назва оголошення"
            className="min-w-0 flex-1 rounded-default border border-blue-500 px-4 py-2" />
          <button className="text-blue-700" type="submit">Знайти</button>
        </form>
        <Link href="/personal-office/new-ad" className="rounded-default bg-orange-600 px-5 py-3 text-white">
          Додати оголошення
        </Link>
      </div>
      <label className="mb-4 flex items-center gap-2">
        Сортувати
        <select value={query.sort} onChange={event => {
          const sort = BUYER_SORT_OPTIONS.find(option => option.value === event.target.value);
          if (sort) setQuery(previous => ({ ...previous, sort: sort.value, page: 1 }));
        }}>
          {BUYER_SORT_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <MyAdsResults key={JSON.stringify(query)} query={query}
        onPageChange={page => setQuery(previous => ({ ...previous, page }))} />
    </div>
  );
}
