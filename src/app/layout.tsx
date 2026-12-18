import type { Metadata } from 'next';

import MainShell from '@/components/layout/MainShell';
import { getSiteOrigin, isIndexableSite } from '@/lib/site-seo';
import AppProviders from '@/providers/AppProviders';

import '@/styles/fonts.css';
import '@/styles/globals.css';

export function generateMetadata(): Metadata {
  const origin = getSiteOrigin();
  return {
    title: 'Маркетплейс Sviy',
    description:
      'Свій — маркетплейс українських товарів від місцевих продавців.',
    metadataBase: origin ? new URL(origin) : undefined,
    robots: isIndexableSite() ? undefined : { index: false, follow: false },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uk">
      <body>
        <AppProviders>
          <MainShell>{children}</MainShell>
        </AppProviders>
      </body>
    </html>
  );
}
