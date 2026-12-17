import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import type { TProduct } from '@/types/marketplace';

import ProductDetails from './ProductDetails';
import SliderInfo from './SliderInfo';

export default function ProductInfo({ product }: { product: TProduct }) {
  return (
    <Section className="pt-10 md:pt-[88px] xl:pt-[98px]">
      <Container>
        <div className="flex flex-col gap-[30px] md:flex-row md:items-start md:gap-4 xl:items-stretch xl:gap-6">
          <SliderInfo product={product} />
          <ProductDetails product={product} />
        </div>
      </Container>
    </Section>
  );
}
