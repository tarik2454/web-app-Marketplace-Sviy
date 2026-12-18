import type { Metadata } from 'next';

import { parseRouteId } from '@/utils/positive-id';

import ProductDetailPage from './[id]/_components/ProductDetailPage';

export const metadata: Metadata = { robots: { index: false, follow: false } };

type TSearchParams = Promise<{
  id?: string | string[];
  productId?: string | string[];
}>;

export default async function LegacyProductCard({
  searchParams,
}: {
  searchParams: TSearchParams;
}) {
  const params = await searchParams;
  const productId = parseRouteId(params.id ?? params.productId);

  if (productId !== null) {
    return <ProductDetailPage key={productId} productId={productId} />;
  }

  return <ProductDetailPage productId={null} />;
}
