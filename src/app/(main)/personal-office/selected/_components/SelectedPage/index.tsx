import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';
import FavoritesSection from '@/components/common/FavoritesSection';

export function SelectedPage() {
  return (
    <PersonalOfficeScreen
      title="Мої обрані оголошення"
      titleClassName="hidden xl:block xl:mb-[88px]"
    >
      <div className="pb-8 pt-6 md:pb-10 md:pt-10 xl:pb-0 xl:pt-0">
        <FavoritesSection isInPersonalOffice />
      </div>
    </PersonalOfficeScreen>
  );
}
