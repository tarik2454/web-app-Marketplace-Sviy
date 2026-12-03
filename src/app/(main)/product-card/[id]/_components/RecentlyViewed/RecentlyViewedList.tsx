'use client';

import BuyerProductShelf from '@/components/common/BuyerProductShelf';
import { useBuyer } from '@/providers/BuyerProvider';

export default function RecentlyViewedList({
  excludeProductId,
}: {
  excludeProductId?: number;
}) {
  const { recentlyViewedIds } = useBuyer();
  return (
    <BuyerProductShelf
      productIds={recentlyViewedIds}
      excludeProductId={excludeProductId}
      emptyMessage="Переглянутих раніше оголошень немає."
    />
  );
}
