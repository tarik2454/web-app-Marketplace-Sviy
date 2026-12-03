import MyAdverts from '../MyAdverts';
import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

export function MyAdsPage() {
  return (
    <PersonalOfficeScreen
      title="Мої оголошення"
      breadcrumbClassName="mb-10 md:mb-[38px] xl:mb-[98px]"
      titleClassName="hidden xl:block xl:mb-[88px]"
    >
      <MyAdverts />
    </PersonalOfficeScreen>
  );
}
