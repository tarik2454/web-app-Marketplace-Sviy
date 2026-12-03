import FavoritesSection from '@/components/common/FavoritesSection';
import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

export function SelectedPage() {
  return (
    <PersonalOfficeScreen
      title="Мої обрані оголошення"
      breadcrumbClassName="xl:mb-[98px]"
      titleClassName="hidden xl:block xl:mb-[88px]"
    >
      <div className="pt-8 pb-8 md:pt-10 md:pb-10 xl:pt-0 xl:pb-0">
        <FavoritesSection isInPersonalOffice />
      </div>
    </PersonalOfficeScreen>
  );
}
