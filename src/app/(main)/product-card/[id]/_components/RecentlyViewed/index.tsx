'use client';

import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import SectionTitle from '@/components/ui/SectionTitle';
import RecentlyViewedList from './RecentlyViewedList';

export default function RecentlyViewed({
  excludeProductId,
}: {
  excludeProductId?: number;
}) {
  return (
    <Section className="pt-20 pb-20 md:pt-[104px] md:pb-[104px] xl:pt-[164px] xl:pb-[164px]">
      <Container>
        <SectionTitle name="Переглянуті раніше" />
        <RecentlyViewedList excludeProductId={excludeProductId} />
      </Container>
    </Section>
  );
}
