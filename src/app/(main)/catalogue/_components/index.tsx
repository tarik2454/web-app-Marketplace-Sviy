import PageWrapper from '@/components/common/PageWrapper';

import CatalogueProducts from './CatalogueProducts';

export default function CataloguePage() {
  return (
    <PageWrapper
      title="Каталог"
      breadcrumbClassName="mt-1 mb-10 md:mt-0 md:mb-[38px] xl:mb-[98px]"
    >
      <CatalogueProducts />
    </PageWrapper>
  );
}
