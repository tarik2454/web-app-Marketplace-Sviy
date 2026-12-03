import type { Metadata } from 'next';
import PageWrapper from '@/components/common/PageWrapper';
import NotFoundContent from './NotFoundContent';

export const metadata: Metadata = {
  title: '404 — Сторінку не знайдено | Свій',
};

export default function NotFoundPage() {
  return (
    <PageWrapper breadcrumbCurrentPage="Сторінку не знайдено">
      <NotFoundContent />
    </PageWrapper>
  );
}
