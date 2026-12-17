import FavoritesSection from '@/components/common/FavoritesSection';
import PageWrapper from '@/components/common/PageWrapper';

export default function FavoritesPage() {
  return (
    <PageWrapper
      title="Обране"
      breadcrumbClassName="mb-11 md:mb-[38px] xl:mb-[98px]"
    >
      <FavoritesSection />
    </PageWrapper>
  );
}
