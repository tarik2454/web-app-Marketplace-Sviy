import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

import MyAdverts from '../MyAdverts';

export function MyAdsPage() {
  return (
    <PersonalOfficeScreen
      title="Мої оголошення"
      titleClassName="hidden xl:mb-[77px] xl:block"
    >
      <MyAdverts />
    </PersonalOfficeScreen>
  );
}
