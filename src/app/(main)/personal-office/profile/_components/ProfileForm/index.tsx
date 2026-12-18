import GoogleAuthFeedback from '@/components/common/GoogleAuthFeedback';

import FormLoginPassword from './FormLoginPassword';
import FormPersonalData from './FormPersonalData';
import GoogleAccountLink from '../GoogleAccountLink';

export default function ProfileForm() {
  return (
    <div className="flex flex-col gap-6 pb-8 pt-8 md:py-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-4 xl:gap-[132px]">
        <div className="w-full md:max-w-[344px] md:basis-1/2">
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
