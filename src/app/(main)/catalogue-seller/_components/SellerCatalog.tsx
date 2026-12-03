'use client';

import { useEffect, useState } from 'react';

import Card from '@/components/common/Card';
import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import { useBuyer } from '@/providers/BuyerProvider';
import type { ProductPage } from '@/types/catalogue';

type CatalogResult =
  | { key: string; status: 'loading' }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'ready'; page: ProductPage };

const PAGE_SIZE = 9;

export default function SellerCatalog({ sellerId }: { sellerId: number }) {
  const { loadProducts } = useBuyer();
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState<CatalogResult>({
    key: `${sellerId}:1:0`,
    status: 'loading',
  });
  const key = `${sellerId}:${page}:${retryCount}`;

  useEffect(() => {
    let active = true;
    void loadProducts({
      page,
      pageSize: PAGE_SIZE,
      ownerId: sellerId,
      sort: 'newest',
    })
      .then(productPage => {
        if (active) setResult({ key, status: 'ready', page: productPage });
      })
      .catch(error => {
        if (!active) return;
        setResult({
          key,
          status: 'error',
          message:
            error instanceof Error
              ? error.message
              : 'Не вдалося завантажити оголошення цього продавця.',
        });
      });

    return () => {
      active = false;
    };
  }, [key, loadProducts, page, sellerId]);

  const currentResult = result.key === key ? result : { key, status: 'loading' as const };
  const products = currentResult.status === 'ready' ? currentResult.page.products : [];
  const pageCount =
    currentResult.status === 'ready' && currentResult.page.isPaginated
      ? Math.ceil(currentResult.page.count / currentResult.page.pageSize)
      : 1;
  const paginationLabel =
    currentResult.status === 'ready'
      ? `Оголошень: ${currentResult.page.count}`
      : '';

  return (
    <Section className="pt-0 md:pt-0 xl:pt-0">
      <Container>
        {currentResult.status === 'loading' && (
          <p role="status" className="py-8">Завантажуємо оголошення продавця…</p>
        )}

        {currentResult.status === 'error' && (
          <div role="alert" className="flex flex-wrap items-center gap-4 py-8">
            <p>{currentResult.message}</p>
            <button
              type="button"
              onClick={() => setRetryCount(count => count + 1)}
              className="text-blue-700 underline underline-offset-2"
            >
              Спробувати ще раз
            </button>
          </div>
        )}

        {currentResult.status === 'ready' && (
          <>
            <p className="mb-6 text-sm text-neutral-600">{paginationLabel}</p>
            {products.length === 0 ? (
              <p>У цього продавця поки немає оголошень.</p>
            ) : (
              <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-x-4 md:gap-y-6 xl:grid-cols-3 xl:gap-x-6 xl:gap-y-10">
                {products.map(product => (
                  <li key={product.id} className="flex justify-center md:justify-start">
                    <Card product={product} />
                  </li>
                ))}
              </ul>
            )}

            {currentResult.page.isPaginated && pageCount > 1 && (
              <nav aria-label="Сторінки оголошень продавця" className="mt-8 flex justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setPage(current => Math.max(1, current - 1))}
                  disabled={page <= 1}
                  className="rounded-full border border-blue-700 px-5 py-2 text-blue-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Попередня
                </button>
                <span aria-live="polite" className="self-center">
                  Сторінка {page} з {pageCount}
                </span>
                <button
                  type="button"
                  onClick={() => setPage(current => Math.min(pageCount, current + 1))}
                  disabled={page >= pageCount}
                  className="rounded-full border border-blue-700 px-5 py-2 text-blue-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Наступна
                </button>
              </nav>
            )}
          </>
        )}
      </Container>
    </Section>
  );
}
