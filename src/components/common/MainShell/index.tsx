import type { ReactNode } from 'react';
import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';

export default function MainShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
