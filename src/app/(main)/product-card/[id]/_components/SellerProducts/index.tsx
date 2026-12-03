'use client';

import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import SectionTitle from '@/components/ui/SectionTitle';
import SellerProductsList from './SellerProductsList';

export default function SellerProducts({
  sellerId,
  currentProductId,
}: {
  sellerId?: number;
  currentProductId: number;
}) {
  if (sellerId === undefined) return null;

  return (
    <Section className="pt-[92px] md:pt-[104px] xl:pt-[164px]">
      <Container>
        <SectionTitle name="Інші оголошення продавця" />
        <SellerProductsList
          sellerId={sellerId}
          excludeProductId={currentProductId}
        />
      </Container>
    </Section>
  );
}
