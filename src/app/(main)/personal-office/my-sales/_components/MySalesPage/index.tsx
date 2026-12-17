import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

import SalesHistory from '../SalesHistory';

export function MySalesPage() {
  return (
    <PersonalOfficeScreen
      title="Замовлення моїх клієнтів"
      titleClassName="hidden xl:block xl:mb-[88px]"
    >
      <SalesHistory />
    </PersonalOfficeScreen>
  );
}
