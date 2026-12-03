import PersonalNewAd from '../PersonalNewAd';
import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

export function NewAdPage() {
  return (
    <PersonalOfficeScreen
      title="Нове оголошення"
      breadcrumbClassName="mb-10 md:mb-[38px] xl:mb-[98px]"
      titleClassName="text-[24px] block md:hidden xl:block xl:text-[41px] mb-8 xl:mb-[88px]"
      withSidebar={false}
    >
      <PersonalNewAd />
    </PersonalOfficeScreen>
  );
}
