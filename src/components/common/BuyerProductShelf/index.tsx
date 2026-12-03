'use client';

import { useEffect, useMemo, useState } from 'react';

import { DEFAULT_PRODUCT_PAGE_SIZE } from '@/constants/marketplace';
import { useBuyer } from '@/providers/BuyerProvider';
import type { Product } from '@/types/marketplace';
import Slider from '@/components/common/Slider';

type BuyerProductShelfProps = {
  productIds?: readonly number[];
  ownerId?: number;
  excludeProductId?: number;
  pageLink?: string;
  emptyMessage?: string;
};

type LoadedShelf = { key: string; products: Product[] } | null;
type FailedShelf = { key: string; message: string } | null;

export default function BuyerProductShelf({
  productIds,
  ownerId,
  excludeProductId,
  pageLink,
  emptyMessage = 'Оголошень поки немає.',
}: BuyerProductShelfProps) {
  const { loadProducts, loadProduct } = useBuyer();
  const [loadedShelf, setLoadedShelf] = useState<LoadedShelf>(null);
  const [failedShelf, setFailedShelf] = useState<FailedShelf>(null);
  const [retryCount, setRetryCount] = useState(0);

  const productIdKey = productIds?.join(',') ?? '';
  const requestKey = useMemo(
    () => JSON.stringify({ productIdKey, ownerId, excludeProductId, retryCount }),
    [excludeProductId, ownerId, productIdKey, retryCount]
  );

  useEffect(() => {
    let active = true;
    const request = productIds !== undefined
      ? Promise.all(productIds.map(id => loadProduct(id)))
      : loadProducts({
          page: 1,
          pageSize: DEFAULT_PRODUCT_PAGE_SIZE,
          ownerId,
          sort: 'newest',
        }).then(page => page.products);

    request
      .then(result => {
        if (!active) return;
        const byId = new Map(
          result
            .filter((product): product is Product => product !== null)
            .map(product => [product.id, product])
        );
        const orderedProducts = productIds !== undefined
          ? productIds.flatMap(id => {
              const product = byId.get(id);
              return product ? [product] : [];
            })
          : [...byId.values()];
        setLoadedShelf({ key: requestKey, products: orderedProducts });
        setFailedShelf(null);
      })
      .catch(error => {
        if (!active) return;
        setFailedShelf({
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
  }, [loadProduct, loadProducts, ownerId, productIdKey, productIds, requestKey]);

  const currentProducts = loadedShelf?.key === requestKey
    ? loadedShelf.products.filter(product => product.id !== excludeProductId)
    : null;
  const currentError = failedShelf?.key === requestKey ? failedShelf.message : null;

  if (currentProducts === null && currentError === null) {
    return <p role="status">Завантажуємо оголошення…</p>;
  }
  if (currentError) {
    return (
      <div role="alert" className="flex items-center gap-4">
        <p>{currentError}</p>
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
  if (!currentProducts?.length) return <p>{emptyMessage}</p>;

  return (
    <div className="relative">
      <Slider data={currentProducts} pageLink={pageLink} />
    </div>
  );
}
