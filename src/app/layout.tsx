import type { Metadata } from 'next';

import MainShell from '@/components/layout/MainShell';
import AppProviders from '@/providers/AppProviders';

import '@/styles/fonts.css';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Маркетплейс Sviy',
  description: 'Свій — маркетплейс українських товарів від місцевих продавців.',
};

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
