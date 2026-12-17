import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

import PurchaseHistory from '../PurchaseHistory';

export function MyPurchasesPage() {
  return (
    <PersonalOfficeScreen
      title="Мої замовлення"
      titleClassName="hidden xl:block xl:mb-[88px]"
    >
      <PurchaseHistory />
    </PersonalOfficeScreen>
  );
}
