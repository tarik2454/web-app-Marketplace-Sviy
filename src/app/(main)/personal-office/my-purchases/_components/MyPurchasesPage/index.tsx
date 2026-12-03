import PurchaseHistory from '../PurchaseHistory';
import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

export function MyPurchasesPage() {
  return (
    <PersonalOfficeScreen
      title="Мої замовлення"
      breadcrumbClassName="xl:mb-[98px]"
      titleClassName="hidden xl:block xl:mb-[88px]"
    >
      <PurchaseHistory />
    </PersonalOfficeScreen>
  );
}
