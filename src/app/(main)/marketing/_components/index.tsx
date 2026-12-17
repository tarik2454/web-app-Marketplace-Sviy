import PageWrapper from '@/components/common/PageWrapper';

import Marketing from './Marketing';

export default function MarketingPage() {
  return (
    <PageWrapper
      title="Реклама на сайті"
      breadcrumbClassName="mb-11 md:mb-[38px] xl:mb-[98px]"
      titleClassName="max-md:font-lato max-md:text-2xl"
    >
      <Marketing />
    </PageWrapper>
  );
}
