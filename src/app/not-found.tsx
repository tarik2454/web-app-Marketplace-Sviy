import MainShell from '@/components/common/MainShell';
import NotFoundPage from '@/components/pages/NotFound';

export { metadata } from '@/components/pages/NotFound';

export default function NotFound() {
  return (
    <MainShell>
      <NotFoundPage />
    </MainShell>
  );
}
