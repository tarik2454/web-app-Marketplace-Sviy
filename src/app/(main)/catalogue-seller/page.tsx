import { parseRouteId } from '@/utils/positive-id';
import CatalogueSellerPage from './_components';

type SearchParams = Promise<{ owner?: string | string[] }>;

export default async function Page({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { owner } = await searchParams;
  return <CatalogueSellerPage sellerId={parseRouteId(owner)} />;
}
