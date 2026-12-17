import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import SectionTitle from '@/components/ui/SectionTitle';

import ProductsList from './ProductsList';

export default function ProductsWeek() {
  return (
    <Section>
      <Container>
        <SectionTitle name="Оголошення" />
        <ProductsList />
      </Container>
    </Section>
  );
}
