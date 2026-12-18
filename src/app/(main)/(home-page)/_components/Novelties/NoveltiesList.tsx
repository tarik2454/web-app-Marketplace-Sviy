'use client';

import { useEffect, useMemo, useState } from 'react';

import ProductCardListItem from '@/components/common/ProductCardListItem';
import ProductGridSkeleton from '@/components/common/ProductGridSkeleton';
import { DEFAULT_PRODUCT_PAGE_SIZE } from '@/constants/marketplace';
import useScreenSize from '@/hooks/useMediaQuery';
import { useBuyer } from '@/providers/BuyerProvider';
import type { TProductPage } from '@/types/catalogue';

const GRID_CLASSES =
  'mb-6 grid grid-cols-1 gap-6 md:mb-10 md:grid-cols-2 md:gap-x-4 xl:grid-cols-4 xl:gap-x-6 xl:gap-y-10';

export default function NoveltiesList() {
  const { loadProducts, catalogueRevision } = useBuyer();
  const { isOnMobile } = useScreenSize();
  const [pages, setPages] = useState<TProductPage[]>([]);
  const [requestedPage, setRequestedPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [visibleLimit, setVisibleLimit] = useState(0);
  const [failure, setFailure] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const requestKey = `${requestedPage}:${retryCount}`;

  useEffect(() => {
    let active = true;
    loadProducts({
      page: requestedPage,
      pageSize: DEFAULT_PRODUCT_PAGE_SIZE,
      sort: 'newest',
    })
      .then((page) => {
        if (!active) return;
        setPages((current) => {
          const existingIndex = current.findIndex(
            (item) => item.page === page.page
          );
          if (existingIndex < 0)
            return [...current, page].sort((a, b) => a.page - b.page);
          return current.map((item) => (item.page === page.page ? page : item));
        });
        setFailure(null);
      })
      .catch((error) => {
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
  }, [loadProducts, catalogueRevision, requestKey, requestedPage]);

  const products = useMemo(
    () => pages.flatMap((page) => page.products),
    [pages]
  );
  const totalCount = pages[0]?.count ?? 0;
  const isLoading =
    !pages.some((page) => page.page === requestedPage) &&
    failure?.key !== requestKey;
  const currentFailure = failure?.key === requestKey ? failure.message : null;
  const itemsPerStep = isOnMobile ? 4 : DEFAULT_PRODUCT_PAGE_SIZE;
  const visibleCount = Math.max(visibleLimit, itemsPerStep);
  const visibleProducts = products.slice(0, visibleCount);
  const hasMore =
    visibleProducts.length < Math.max(products.length, totalCount);

  const retryMessage = currentFailure && (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-center gap-4"
    >
      <p>{currentFailure}</p>
      <button
        type="button"
        className="text-blue-700 underline"
        onClick={() => setRetryCount((count) => count + 1)}
      >
        Спробувати ще раз
      </button>
    </div>
  );
  if (pages.length === 0 && isLoading) {
    return (
      <ProductGridSkeleton count={itemsPerStep} className={GRID_CLASSES} />
    );
  }
  if (pages.length === 0 && retryMessage) return retryMessage;
  if (visibleProducts.length === 0) return <p>Оголошень поки немає.</p>;

  return (
    <>
      <ul data-testid="novelties-grid" className={GRID_CLASSES}>
        {visibleProducts.map((product) => (
          <ProductCardListItem key={product.id} product={product} />
        ))}
      </ul>
      {retryMessage}
      {hasMore && !currentFailure && (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              setVisibleLimit(visibleCount + itemsPerStep);
              if (visibleCount >= products.length) {
                setRequestedPage((page) => page + 1);
              }
            }}
            className="min-h-[34px] text-blue-900 disabled:opacity-50 md:min-h-10 md:text-xl"
          >
            {isLoading ? 'Завантаження…' : 'Показати ще'}
          </button>
        </div>
      )}
    </>
  );
}
