import FormPersonalData from './FormPersonalData';
import FormLoginPassword from './FormLoginPassword';
import GoogleAccountLink from '../GoogleAccountLink';
import GoogleAuthFeedback from '@/components/pages/auth/GoogleAuthFeedback';

export default function ProfileForm() {
  return (
    <div className="flex flex-col gap-6 pb-8 pt-8 md:py-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-4 xl:gap-[132px]">
        <div className="w-full md:basis-1/2 md:max-w-[344px]">
          <FormPersonalData />
        </div>
        <div className="w-full md:basis-1/2">
          <FormLoginPassword />
        </div>
      </div>
      <GoogleAuthFeedback />
      <GoogleAccountLink />
    </div>
  );
}
