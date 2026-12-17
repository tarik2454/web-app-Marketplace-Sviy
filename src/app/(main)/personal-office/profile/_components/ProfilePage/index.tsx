import { PersonalOfficeScreen } from '@/app/(main)/personal-office/_components/PersonalOfficeScreen';

import ProfileForm from '../ProfileForm';

export function ProfilePage() {
  return (
    <PersonalOfficeScreen
      title="Мої дані"
      titleClassName="hidden xl:mb-[88px] xl:block"
    >
      <ProfileForm />
    </PersonalOfficeScreen>
  );
}
