import Card from '@/components/common/Card';
import type { TProduct } from '@/types/marketplace';

export default function ProductCardListItem({
  product,
}: {
  product: TProduct;
}) {
  return (
    <li>
      <Card product={product} />
    </li>
  );
}
