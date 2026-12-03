import PageWrapper from '@/components/common/PageWrapper';

import CatalogueProducts from '../../catalogue/_components/CatalogueProducts';
import SellerData from './SellerData';

export default function CatalogueSellerPage({
  sellerId,
}: {
  sellerId: number | null;
}) {
  return (
    <PageWrapper>
      <SellerData sellerId={sellerId} />
      {sellerId !== null && <CatalogueProducts key={sellerId} ownerId={sellerId} />}
    </PageWrapper>
  );
}
