'use client';

import { useEffect, useMemo, useState } from 'react';

import ProductGridSkeleton from '@/components/common/ProductGridSkeleton';
import Slider from '@/components/common/Slider';
import { DEFAULT_PRODUCT_PAGE_SIZE } from '@/constants/marketplace';
import { useBuyer } from '@/providers/BuyerProvider';
import type { TProduct } from '@/types/marketplace';

type TBuyerProductShelfProps = {
  productIds?: readonly number[];
  ownerId?: number;
  excludeProductId?: number;
  pageLink?: string;
  emptyMessage?: string;
};

type TLoadedShelf = { key: string; products: TProduct[] } | null;
type TFailedShelf = { key: string; message: string } | null;

export default function BuyerProductShelf({
  productIds,
  ownerId,
  excludeProductId,
  pageLink,
  emptyMessage = 'Оголошень поки немає.',
}: TBuyerProductShelfProps) {
  const { loadProducts, loadProduct, catalogueRevision } = useBuyer();
  const [loadedShelf, setLoadedShelf] = useState<TLoadedShelf>(null);
  const [failedShelf, setFailedShelf] = useState<TFailedShelf>(null);
  const [retryCount, setRetryCount] = useState(0);

  const productIdKey = productIds?.join(',');
  const requestedIds = useMemo(() => {
    if (productIdKey === undefined) return undefined;
    if (productIdKey === '') return [];
    return productIdKey.split(',').map(Number);
  }, [productIdKey]);
  const requestKey = JSON.stringify({ productIdKey, ownerId, retryCount });

  useEffect(() => {
    let active = true;
    let request: Promise<(TProduct | null)[]>;
    if (requestedIds !== undefined) {
      request = Promise.all(requestedIds.map((id) => loadProduct(id)));
    } else {
      request = loadProducts({
        page: 1,
        pageSize: DEFAULT_PRODUCT_PAGE_SIZE,
        ownerId,
        sort: 'newest',
      }).then((page) => page.products);
    }

    request
      .then((result) => {
        if (!active) return;
        const byId = new Map(
          result
            .filter((product): product is TProduct => product !== null)
            .map((product) => [product.id, product])
        );
        let orderedProducts: TProduct[];
        if (requestedIds !== undefined) {
          orderedProducts = requestedIds.flatMap((id) => {
            const product = byId.get(id);
            return product ? [product] : [];
          });
        } else {
          orderedProducts = [...byId.values()];
        }
        setLoadedShelf({ key: requestKey, products: orderedProducts });
        setFailedShelf(null);
      })
      .catch((error) => {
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
  }, [
    loadProduct,
    loadProducts,
    catalogueRevision,
    ownerId,
    requestedIds,
    requestKey,
  ]);

  const currentProducts =
    loadedShelf?.key === requestKey
      ? loadedShelf.products.filter(
          (product) => product.id !== excludeProductId
        )
      : null;
  const currentError =
    failedShelf?.key === requestKey ? failedShelf.message : null;

  if (currentProducts === null && currentError === null) {
    return (
      <ProductGridSkeleton
        count={Math.min(productIds?.length ?? 4, 4)}
        className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-4 xl:grid-cols-4 xl:gap-6 max-md:[&>li:nth-child(n+2)]:hidden md:max-xl:[&>li:nth-child(n+3)]:hidden"
      />
    );
  }
  if (currentError) {
    return (
      <div role="alert" className="flex items-center gap-4">
        <p>{currentError}</p>
        <button
          type="button"
          className="text-blue-700 underline"
          onClick={() => setRetryCount((count) => count + 1)}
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
