import PageWrapper from '@/components/common/PageWrapper';

import SellerData from './SellerData';
import CatalogueProducts from '../../catalogue/_components/CatalogueProducts';

export default function CatalogueSellerPage({
  sellerId,
}: {
  sellerId: number | null;
}) {
  return (
    <PageWrapper breadcrumbClassName="mb-11 md:mb-[38px] xl:mb-[98px]">
      <SellerData sellerId={sellerId} />
      {sellerId !== null && (
        <CatalogueProducts key={sellerId} ownerId={sellerId} />
      )}
    </PageWrapper>
  );
}
