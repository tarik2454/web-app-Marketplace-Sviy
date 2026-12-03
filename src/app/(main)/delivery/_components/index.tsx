import DeliveryInfo from './DeliveryInfo';
import PayInfo from './PayInfo';
import PageWrapper from '@/components/common/PageWrapper';

export default function DeliveryPage() {
  return (
    <PageWrapper
      title="Доставка та оплата"
      breadcrumbClassName="mt-4 mb-[44px] md:mb-[98px]"
      titleClassName="visually-hidden"
    >
      <DeliveryInfo />
      <PayInfo />
    </PageWrapper>
  );
}
