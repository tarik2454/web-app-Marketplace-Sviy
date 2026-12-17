import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

import PersonalNewAd from '../PersonalNewAd';

export function NewAdPage() {
  return (
    <PersonalOfficeScreen
      title="Нове оголошення"
      titleClassName="mb-8 max-md:font-lato max-md:text-2xl md:hidden xl:mb-[88px] xl:block"
      withSidebar={false}
    >
      <PersonalNewAd />
    </PersonalOfficeScreen>
  );
}
