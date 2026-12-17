'use client';

import { GoogleSignInIcon } from '@/assets/icons';
import {
  GOOGLE_AUTH_LOGIN_START_PATH,
  GOOGLE_AUTH_STARTING_LABEL,
} from '@/constants/google-auth';
import { useGoogleAuthStart } from '@/hooks/useGoogleAuthStart';
import type { TGoogleAuthLoginReturnPath } from '@/types/auth';

type TGoogleAuthButtonProps = {
  returnTo: TGoogleAuthLoginReturnPath;
  introClassName: string;
};

export default function GoogleAuthButton({
  returnTo,
  introClassName,
}: TGoogleAuthButtonProps) {
  const { enabled, isStarting, error, start } = useGoogleAuthStart();

  if (!enabled) return null;

  return (
    <div className="flex flex-col items-center gap-2 pb-6 md:pb-10">
      <p className={introClassName}>Або увійдіть за допомогою:</p>
      <button
        aria-label="Продовжити з Google"
        className="relative size-11 rounded-default transition-shadow hover:shadow-default focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-60"
        disabled={isStarting}
        onClick={() => void start(GOOGLE_AUTH_LOGIN_START_PATH, { returnTo })}
        type="button"
      >
        <GoogleSignInIcon className="pointer-events-none absolute -left-2.5 -top-2.5" />
      </button>
      {isStarting && (
        <p role="status" className="text-sm">
          {GOOGLE_AUTH_STARTING_LABEL}
        </p>
      )}
      {error && (
        <p
          className="max-w-[400px] text-center text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
