import { parseRouteId } from '@/utils/positive-id';

import CatalogueSellerPage from './_components';

type TSearchParams = Promise<{ owner?: string | string[] }>;

export default async function Page({
  searchParams,
}: {
  searchParams: TSearchParams;
}) {
  const { owner } = await searchParams;
  return <CatalogueSellerPage sellerId={parseRouteId(owner)} />;
}
