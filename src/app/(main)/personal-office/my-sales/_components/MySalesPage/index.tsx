import SalesHistory from '../SalesHistory';
import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

export function MySalesPage() {
  return (
    <PersonalOfficeScreen
      title="Замовлення моїх клієнтів"
      breadcrumbClassName="xl:mb-[98px]"
      titleClassName="hidden xl:block xl:mb-[88px]"
    >
      <SalesHistory />
    </PersonalOfficeScreen>
  );
}
