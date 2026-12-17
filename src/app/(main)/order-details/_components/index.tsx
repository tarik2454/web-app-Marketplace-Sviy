import Container from '@/components/common/Container';
import PageWrapper from '@/components/common/PageWrapper';
import Section from '@/components/common/Section';

import Order from './Order';

export default function OrderDetailsPage() {
  return (
    <PageWrapper breadcrumbClassName="mt-1 md:mt-0">
      <Section className="pb-10 pt-10 md:pb-[96px] md:pt-[38px] xl:pb-[164px] xl:pt-[98px]">
        <Container>
          <Order />
        </Container>
      </Section>
    </PageWrapper>
  );
}
