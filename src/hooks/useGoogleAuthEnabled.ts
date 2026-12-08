'use client';

import { useEffect, useState } from 'react';

import { GOOGLE_AUTH_CONFIG_PATH } from '@/constants/google-auth';

export function useGoogleAuthEnabled(): boolean | null {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    void fetch(GOOGLE_AUTH_CONFIG_PATH, { cache: 'no-store' })
      .then(async response => {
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
      .then(value => {
        if (active) setEnabled(value);
      });

    return () => {
      active = false;
    };
  }, []);

  return enabled;
}
