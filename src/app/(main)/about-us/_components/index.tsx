import AboutInfo from './AboutInfo';
import PageWrapper from '@/components/common/PageWrapper';

export default function AboutPage() {
  return (
    <PageWrapper
      title="Про нас"
      breadcrumbClassName="mb-11 md:mb-[38px] xl:mb-[98px]"
    >
      <AboutInfo />
    </PageWrapper>
  );
}
