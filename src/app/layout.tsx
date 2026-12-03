import type { Metadata } from 'next';

import AppProviders from '@/providers/AppProviders';

import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Sviy',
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
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
