import PageWrapper from '@/components/common/PageWrapper';

import SellerCatalog from './SellerCatalog';
import SellerData from './SellerData';

export default function CatalogueSellerPage({
  sellerId,
}: {
  sellerId: number | null;
}) {
  return (
    <PageWrapper>
      <SellerData sellerId={sellerId} />
      {sellerId !== null && <SellerCatalog key={sellerId} sellerId={sellerId} />}
    </PageWrapper>
  );
}
