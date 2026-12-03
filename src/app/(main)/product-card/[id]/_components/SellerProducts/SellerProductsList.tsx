import BuyerProductShelf from '@/components/common/BuyerProductShelf';

export default function SellerProductsList({
  sellerId,
  excludeProductId,
}: {
  sellerId: number;
  excludeProductId: number;
}) {
  return (
    <BuyerProductShelf
      ownerId={sellerId}
      excludeProductId={excludeProductId}
      emptyMessage="У цього продавця поки немає інших оголошень."
    />
  );
}
