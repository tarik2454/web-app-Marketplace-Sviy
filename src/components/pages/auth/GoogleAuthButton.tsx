'use client';

import { useState } from 'react';

import { GoogleSignInIcon } from '@/assets/icons';
import { GOOGLE_AUTH_LOGIN_START_PATH } from '@/constants/google-auth';
import { useGoogleAuthEnabled } from '@/hooks/useGoogleAuthEnabled';
import { requestAuthRoute } from '@/api/auth-session';
import { getFailureMessage } from '@/types/auth';

type GoogleAuthButtonProps = {
  returnTo: '/signin' | '/signup';
};

type GoogleAuthStartResponse = {
  authorizationUrl: string;
};

export default function GoogleAuthButton({
  returnTo,
}: GoogleAuthButtonProps) {
  const enabled = useGoogleAuthEnabled();
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState('');

  const handleStart = async () => {
    setError('');
    setIsStarting(true);

    try {
      const { authorizationUrl } =
        await requestAuthRoute<GoogleAuthStartResponse>(
          GOOGLE_AUTH_LOGIN_START_PATH,
          { returnTo }
        );
      if (new URL(authorizationUrl).protocol !== 'https:') {
        throw new Error('Не вдалося перевірити адресу входу Google.');
      }
      window.location.assign(authorizationUrl);
    } catch (requestError) {
      setError(getFailureMessage(requestError));
      setIsStarting(false);
    }
  };

  if (!enabled) return null;

  return (
    <div className="flex flex-col items-center gap-2 pb-3">
      <button
        aria-label="Продовжити з Google"
        className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-stone-300 px-5 text-sm text-stone-900 transition hover:border-blue-700 disabled:cursor-wait disabled:opacity-60"
        disabled={isStarting}
        onClick={() => void handleStart()}
        type="button"
      >
        <GoogleSignInIcon />
        <span>{isStarting ? 'Переходимо до Google…' : 'Продовжити з Google'}</span>
      </button>
      {error ? (
        <p className="max-w-[400px] text-center text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
