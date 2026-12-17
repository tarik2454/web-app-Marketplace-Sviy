import { notFound } from 'next/navigation';

import { parseRouteId } from '@/utils/positive-id';

import ProductDetailPage from './_components/ProductDetailPage';

export default async function ProductCardById({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = parseRouteId(id);
  if (productId === null) notFound();

  return <ProductDetailPage key={productId} productId={productId} />;
}
