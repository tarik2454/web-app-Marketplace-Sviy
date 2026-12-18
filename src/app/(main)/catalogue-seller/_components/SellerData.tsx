import Link from 'next/link';

import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import SectionTitle from '@/components/ui/SectionTitle';
import { ROUTES } from '@/constants/routes';

export default function SellerData({ sellerId }: { sellerId: number | null }) {
  return (
    <Section className="p-0 md:p-0 xl:p-0">
      <Container>
        {sellerId === null && (
          <div role="alert" className="max-w-2xl">
            <SectionTitle name="Каталог продавця" className="mb-4" />
            <p className="mb-4 text-neutral-700">
              Щоб переглянути оголошення, потрібне посилання з ідентифікатором
              продавця.
            </p>
            <Link
              href={ROUTES.CATALOGUE}
              className="text-blue-700 underline underline-offset-2"
            >
              Перейти до каталогу
            </Link>
          </div>
        )}
        {sellerId !== null && (
          <div className="flex flex-col items-start md:flex-row md:justify-between md:gap-6">
            <SectionTitle
              name={`Оголошення продавця №${sellerId}`}
              className="mb-3"
            />
            <p className="text-neutral-700 md:mb-10 md:text-right">
              Перегляньте товари, опубліковані цим продавцем.
            </p>
          </div>
        )}
      </Container>
    </Section>
  );
}
