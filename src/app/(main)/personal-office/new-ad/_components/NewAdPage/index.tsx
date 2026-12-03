import PersonalNewAd from '../PersonalNewAd';
import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

export function NewAdPage() {
  return (
    <PersonalOfficeScreen
      title="Нове оголошення"
      breadcrumbClassName="mb-10 md:mb-[38px] xl:mb-[98px]"
      titleClassName="block mb-8 text-[24px] leading-[38px] md:hidden xl:mb-[88px] xl:block xl:text-[41px] xl:leading-[1.28]"
      withSidebar={false}
    >
      <PersonalNewAd />
    </PersonalOfficeScreen>
  );
}
