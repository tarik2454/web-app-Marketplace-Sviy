import PageWrapper from '@/components/common/PageWrapper';

import ContactsInfo from './ContactsInfo';

export default function ContactsPage() {
  return (
    <PageWrapper
      title="Контакти"
      breadcrumbClassName="mb-11 md:mb-[38px] xl:mb-[98px]"
      titleClassName="max-md:font-lato max-md:text-2xl"
    >
      <ContactsInfo />
    </PageWrapper>
  );
}
