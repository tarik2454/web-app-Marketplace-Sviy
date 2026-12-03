import { parseRouteId } from '@/utils/positive-id';
import ProductDetailPage from './[id]/_components/ProductDetailPage';

type SearchParams = Promise<{
  id?: string | string[];
  productId?: string | string[];
}>;

export default async function LegacyProductCard({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const productId = parseRouteId(params.id ?? params.productId);

  if (productId !== null) {
    return <ProductDetailPage key={productId} productId={productId} />;
  }

  return <ProductDetailPage productId={null} />;
}
