import PageWrapper from '@/components/common/PageWrapper';

import DeliveryInfo from './DeliveryInfo';
import PayInfo from './PayInfo';

export default function DeliveryPage() {
  return (
    <PageWrapper
      title="Доставка та оплата"
      breadcrumbClassName="mb-11 md:mb-[38px] xl:mb-[98px]"
      titleClassName="visually-hidden"
    >
      <DeliveryInfo />
      <PayInfo />
    </PageWrapper>
  );
}
