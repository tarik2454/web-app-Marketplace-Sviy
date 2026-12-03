import AboutInfo from './AboutInfo';
import PageWrapper from '@/components/common/PageWrapper';

export default function AboutPage() {
  return (
    <PageWrapper
      title="Про нас"
      breadcrumbClassName="mt-4 mb-11 md:mb-[38px] xl:mb-[98px]"
      titleClassName="text-xl leading-[32px] md:text-[32px] md:leading-[1.28] xl:text-[40px] xl:leading-[1.28]"
    >
      <AboutInfo />
    </PageWrapper>
  );
}
