import Link from 'next/link';

import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import SectionTitle from '@/components/ui/SectionTitle';

export default function SellerData({ sellerId }: { sellerId: number | null }) {
  return (
    <Section className="p-0 pb-8 md:p-0 md:pb-10 xl:p-0 xl:pb-12">
      <Container>
        {sellerId === null ? (
          <div role="alert" className="max-w-2xl">
            <SectionTitle name="Каталог продавця" className="mb-4" />
            <p className="mb-4 text-neutral-700">
              Щоб переглянути оголошення, потрібне посилання з ідентифікатором продавця.
            </p>
            <Link href="/catalogue" className="text-blue-700 underline underline-offset-2">
              Перейти до каталогу
            </Link>
          </div>
        ) : (
          <div>
            <SectionTitle name={`Оголошення продавця №${sellerId}`} className="mb-3" />
            <p className="text-neutral-700">
              Перегляньте товари, опубліковані цим продавцем.
            </p>
          </div>
        )}
      </Container>
    </Section>
  );
}
