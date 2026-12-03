import ButtonAllAds from '@/components/common/ButtonAllAds';
import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import SectionTitle from '@/components/ui/SectionTitle';
import NoveltiesList from './NoveltiesList';

export default function Novelties() {
  const pageLink = '/catalogue';

  return (
    <Section>
      <Container>
        <SectionTitle name="Новинки" />

        <div className="relative ">
          <ButtonAllAds pageLink={pageLink} />
          <NoveltiesList />
        </div>
      </Container>
    </Section>
  );
}
