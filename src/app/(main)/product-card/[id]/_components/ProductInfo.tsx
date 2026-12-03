import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import type { Product } from '@/types/marketplace';

import ProductDetails from './ProductDetails';
import SliderInfo from './SliderInfo';

export default function ProductInfo({ product }: { product: Product }) {
  return (
    <Section className="pt-[42px] md:pt-[88px] xl:pt-[98px]">
      <Container>
        <div className="grid items-start gap-6 md:grid-cols-2 xl:items-stretch">
          <SliderInfo product={product} />
          <ProductDetails product={product} />
        </div>
      </Container>
    </Section>
  );
}
