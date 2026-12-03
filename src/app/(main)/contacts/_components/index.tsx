import PageWrapper from '@/components/common/PageWrapper';
import ContactsInfo from './ContactsInfo';

export default function ContactsPage() {
  return (
    <PageWrapper
      title="Контакти"
      breadcrumbClassName="mb-[44px] md:mb-[98px] xl:mb-[98px]"
      titleClassName="text-2xl xl:text-[40px] md:text-[32px]"
    >
      <ContactsInfo />
    </PageWrapper>
  );
}
