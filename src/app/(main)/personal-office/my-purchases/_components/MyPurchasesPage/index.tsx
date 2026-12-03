import PurchaseHistory from '../PurchaseHistory';
import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

export function MyPurchasesPage() {
  return (
    <PersonalOfficeScreen
      title="Мої замовлення"
      breadcrumbClassName="mb-10 md:mb-[38px] xl:mb-[98px]"
      titleClassName="hidden xl:block xl:mb-[88px]"
    >
      <PurchaseHistory />
    </PersonalOfficeScreen>
  );
}
