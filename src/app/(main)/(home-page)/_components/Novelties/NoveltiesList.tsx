'use client';

import { useEffect, useMemo, useState } from 'react';

import { DEFAULT_PRODUCT_PAGE_SIZE } from '@/constants/marketplace';
import { useBuyer } from '@/providers/BuyerProvider';
import type { ProductPage } from '@/types/catalogue';
import Card from '@/components/common/Card';

export default function NoveltiesList() {
  const { loadProducts } = useBuyer();
  const [pages, setPages] = useState<ProductPage[]>([]);
  const [requestedPage, setRequestedPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [failure, setFailure] = useState<{ key: string; message: string } | null>(null);
  const requestKey = `${requestedPage}:${retryCount}`;

  useEffect(() => {
    let active = true;
    loadProducts({
      page: requestedPage,
      pageSize: DEFAULT_PRODUCT_PAGE_SIZE,
      sort: 'newest',
    })
      .then(page => {
        if (!active) return;
        setPages(current => {
          const existingIndex = current.findIndex(item => item.page === page.page);
          if (existingIndex < 0) return [...current, page].sort((a, b) => a.page - b.page);
          return current.map(item => (item.page === page.page ? page : item));
        });
        setFailure(null);
      })
      .catch(error => {
        if (!active) return;
        setFailure({
          key: requestKey,
          message:
            error instanceof Error
              ? error.message
              : 'Не вдалося завантажити оголошення.',
        });
      });
    return () => {
      active = false;
    };
  }, [loadProducts, requestKey, requestedPage]);

  const products = useMemo(() => pages.flatMap(page => page.products), [pages]);
  const totalCount = pages[0]?.count ?? 0;
  const isLoading = !pages.some(page => page.page === requestedPage) && failure?.key !== requestKey;
  const currentFailure = failure?.key === requestKey ? failure.message : null;
  const hasMore = pages.length > 0 && products.length < totalCount;

  if (isLoading) return <p role="status">Завантажуємо оголошення…</p>;
  if (currentFailure) {
    return (
      <div role="alert" className="flex items-center gap-4">
        <p>{currentFailure}</p>
        <button
          type="button"
          className="text-blue-700 underline"
          onClick={() => setRetryCount(count => count + 1)}
        >
          Спробувати ще раз
        </button>
      </div>
    );
  }
  if (products.length === 0) return <p>Оголошень поки немає.</p>;

  return (
    <>
      <ul
        data-testid="novelties-grid"
        className="mb-6 grid grid-cols-1 gap-6 md:mb-8 md:grid-cols-2 md:gap-4 xl:mb-10 xl:grid-cols-4 xl:gap-6"
      >
        {products.map(product => (
          <li key={product.id}>
            <Card product={product} />
          </li>
        ))}
      </ul>
      {hasMore && (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              setFailure(null);
              setRequestedPage(page => page + 1);
            }}
            className="text-xs leading-[25.6px] text-blue-900 disabled:opacity-50 md:text-xl md:leading-8"
          >
            {isLoading ? 'Завантаження…' : 'Показати ще'}
          </button>
        </div>
      )}
    </>
  );
}
