import ButtonAllAds from '@/components/common/ButtonAllAds';
import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import SectionTitle from '@/components/ui/SectionTitle';
import { ROUTES } from '@/constants/routes';

import NoveltiesList from './NoveltiesList';

export default function Novelties() {
  return (
    <Section>
      <Container>
        <SectionTitle name="Новинки" />

        <div className="relative">
          <ButtonAllAds pageLink={ROUTES.CATALOGUE} />
          <NoveltiesList />
        </div>
      </Container>
    </Section>
  );
}
