import PageWrapper from '@/components/common/PageWrapper';
import ContactsInfo from './ContactsInfo';

export default function ContactsPage() {
  return (
    <PageWrapper
      title="Контакти"
      breadcrumbClassName="mt-4 mb-[44px] md:mb-[38px] xl:mb-[98px]"
      titleClassName="text-2xl leading-[38px] md:text-[32px] md:leading-[1.28] xl:text-[40px] xl:leading-[1.28]"
    >
      <ContactsInfo />
    </PageWrapper>
  );
}
