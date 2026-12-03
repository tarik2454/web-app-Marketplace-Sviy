import PageWrapper from '@/components/common/PageWrapper';
import CatalogueProducts from './CatalogueProducts';

export default function CataloguePage() {
  return (
    <PageWrapper title="Каталог" breadcrumbClassName="mb-10 md:mb-[38px] xl:mb-[98px]">
      <CatalogueProducts />
    </PageWrapper>
  );
}
