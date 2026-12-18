'use client';

import { useEffect, useMemo, useState } from 'react';

import { useBuyer } from '@/providers/BuyerProvider';
import type { TCartItem } from '@/types/marketplace';

type TCartLoadResult = {
  key: string;
  missingIds: number[];
  error?: string;
};

export function useCartProducts(
  cartItems: readonly TCartItem[],
  loadCartProducts: () => Promise<number[]>
) {
  const { catalogueRevision } = useBuyer();
  const [loadResult, setLoadResult] = useState<TCartLoadResult | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const cartIdsKey = useMemo(
    () => cartItems.map((item) => item.productId).join(','),
    [cartItems]
  );
  const requestKey = `${cartIdsKey}/${retryCount}/${catalogueRevision}`;
  const hasCartItems = cartIdsKey !== '';

  useEffect(() => {
    if (!hasCartItems) return;
    let active = true;
    loadCartProducts()
      .then((missingIds) => {
        if (active) setLoadResult({ key: requestKey, missingIds });
      })
      .catch((error) => {
        if (!active) return;
        setLoadResult({
          key: requestKey,
          missingIds: [],
          error:
            error instanceof Error
              ? error.message
              : 'Не вдалося завантажити товари кошика.',
        });
      });
    return () => {
      active = false;
    };
  }, [hasCartItems, loadCartProducts, requestKey]);

  const currentResult = loadResult?.key === requestKey ? loadResult : null;

  return {
    error: currentResult?.error,
    missingIds: currentResult?.missingIds ?? [],
    isLoading: hasCartItems && currentResult === null,
    retry: () => setRetryCount((count) => count + 1),
  };
}
