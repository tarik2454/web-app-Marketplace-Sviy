'use client';

import { useEffect, useState } from 'react';

import {
  GOOGLE_AUTH_LINK_START_PATH,
  GOOGLE_AUTH_LOGIN_START_PATH,
} from '@/constants/google-auth';
import { requestAuthRoute } from '@/server/auth-session';
import {
  getFailureMessage,
  type TGoogleAuthLoginReturnPath,
} from '@/types/auth';

const GOOGLE_AUTH_CONFIG_PATH = '/api/auth/google/config';

type TGoogleAuthStartResponse = {
  authorizationUrl: string;
};

type TGoogleAuthStartRequest =
  | [
      path: typeof GOOGLE_AUTH_LOGIN_START_PATH,
      body: { returnTo: TGoogleAuthLoginReturnPath },
    ]
  | [path: typeof GOOGLE_AUTH_LINK_START_PATH, body: { password: string }];

function useGoogleAuthEnabled(): boolean | null {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    void fetch(GOOGLE_AUTH_CONFIG_PATH, { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) return false;
        const result: unknown = await response.json();
        if (
          !result ||
          typeof result !== 'object' ||
          !('enabled' in result) ||
          typeof result.enabled !== 'boolean'
        ) {
          return false;
        }
        return result.enabled;
      })
      .catch(() => false)
      .then((value) => {
        if (active) setEnabled(value);
      });

    return () => {
      active = false;
    };
  }, []);

  return enabled;
}

export function useGoogleAuthStart() {
  const enabled = useGoogleAuthEnabled();
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState('');

  const start = async (...request: TGoogleAuthStartRequest) => {
    const [path, body] = request;
    setError('');
    setIsStarting(true);

    try {
      const { authorizationUrl } =
        await requestAuthRoute<TGoogleAuthStartResponse>(path, body);
      if (new URL(authorizationUrl).protocol !== 'https:') {
        throw new Error('Не вдалося перевірити адресу входу Google.');
      }
      window.location.assign(authorizationUrl);
    } catch (requestError) {
      setError(getFailureMessage(requestError));
      setIsStarting(false);
    }
  };

  return { enabled, isStarting, error, start };
}
