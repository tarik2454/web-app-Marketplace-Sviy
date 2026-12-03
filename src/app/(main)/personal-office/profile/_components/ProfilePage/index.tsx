import ProfileForm from '../ProfileForm';
import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

export function ProfilePage() {
  return (
    <PersonalOfficeScreen
      title="Мої дані"
      breadcrumbClassName="mb-10 md:mb-[38px] xl:mb-[98px]"
      titleClassName="hidden xl:text-[40px] xl:block xl:mb-[88px]"
    >
      <ProfileForm />
    </PersonalOfficeScreen>
  );
}
