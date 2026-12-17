import { notFound } from 'next/navigation';

import Container from '@/components/common/Container';
import PageWrapper from '@/components/common/PageWrapper';
import Section from '@/components/common/Section';
import PageTitle from '@/components/ui/PageTitle';

export default function Home() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <PageWrapper showIntro={false}>
      <Section className="pb-20">
        <Container>
          <PageTitle stylesPageTitle="mb-5" name="Test user redux" />
          <div className="grid place-items-center md:grid-cols-2">
            <div className="border-1 flex gap-4 border border-black p-20">
              <button className="border-1 border border-black p-4 hover:bg-gray-300">
                Log in
              </button>
              <button className="border-1 border border-black p-4 hover:bg-gray-300">
                Log out
              </button>
            </div>
          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}
