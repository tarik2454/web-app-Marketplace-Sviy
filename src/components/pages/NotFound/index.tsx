import type { Metadata } from 'next';
import PageWrapper from '@/components/common/PageWrapper';
import NotFoundContent from './NotFoundContent';

export const metadata: Metadata = {
  title: '404 — Сторінку не знайдено | Свій',
};

export default function NotFoundPage() {
  return (
    <div className="relative isolate overflow-clip bg-white md:bg-neutral-50 xl:bg-white">
      <PageWrapper
        breadcrumbCurrentPage="Сторінку не знайдено"
        colorSpotClassName="-top-[436px] xl:-top-[436px]"
        breadcrumbClassName="mt-4 md:mt-10"
      >
        <NotFoundContent />
      </PageWrapper>
    </div>
  );
}
