import PageWrapper from '@/components/common/PageWrapper';

import AboutInfo from './AboutInfo';

export default function AboutPage() {
  return (
    <PageWrapper
      title="Про нас"
      breadcrumbClassName="mb-11 md:mb-[38px] xl:mb-[98px]"
      titleClassName="max-md:font-lato max-md:text-xl"
    >
      <AboutInfo />
    </PageWrapper>
  );
}
