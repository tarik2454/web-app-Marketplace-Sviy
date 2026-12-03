import { notFound } from 'next/navigation';

import Container from '@/components/common/Container';
import PageTitle from '@/components/ui/PageTitle';
import PageWrapper from '@/components/common/PageWrapper';
import Section from '@/components/common/Section';

export default function Home() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <PageWrapper showIntro={false}>
      <Section className={'pb-20'}>
        <Container>
          <PageTitle stylesPageTitle="mb-5" name="Test user redux" />
          <div className="grid md:grid-cols-2 place-items-center">
            <div className="flex gap-4 border border-1 border-black p-20">
              <button
                className="p-4 border border-1 border-black hover:bg-gray-300"
              >
                Log in
              </button>
              <button
                className="p-4 border border-1 border-black hover:bg-gray-300"
              >
                Log out
              </button>
            </div>


          </div>
        </Container>
      </Section>
    </PageWrapper>
  );
}
