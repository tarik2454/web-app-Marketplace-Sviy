import ProfileForm from '../ProfileForm';
import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

export function ProfilePage() {
  return (
    <PersonalOfficeScreen
      title="Мої дані"
      breadcrumbClassName="xl:mb-[98px] md:mb-[38px] mb-[47px]"
      titleClassName="hidden xl:text-[40px] xl:block xl:mb-[88px]"
    >
      <ProfileForm />
    </PersonalOfficeScreen>
  );
}
