import GoogleAuthFeedback from '@/components/common/GoogleAuthFeedback';
import type { TGoogleAuthLoginReturnPath } from '@/types/auth';

import GoogleAuthButton from './GoogleAuthButton';

export default function GoogleAuthAlternative({
  returnTo,
  introClassName = 'text-center pb-4 text-sm/[20px] md:pb-8',
}: {
  returnTo: TGoogleAuthLoginReturnPath;
  introClassName?: string;
}) {
  return (
    <>
      <GoogleAuthFeedback />
      <GoogleAuthButton returnTo={returnTo} introClassName={introClassName} />
    </>
  );
}
