'use client';

import { useCallback, useEffect, useState } from 'react';

import { getRecordErrorMessage } from '@/server/account-records';
import type { TRecordPage, TRecordQuery } from '@/types/account-records';

type TFetchPage<T> = (
  query: TRecordQuery,
  signal?: AbortSignal
) => Promise<TRecordPage<T>>;

type TAccountPageState<T> = {
  data: TRecordPage<T> | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
};

export function useAccountPage<T>(
  fetchPage: TFetchPage<T>,
  query: TRecordQuery
): TAccountPageState<T> {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    requestKey: string;
    data: TRecordPage<T> | null;
    error: string | null;
  } | null>(null);
  const requestKey = `${JSON.stringify(query)}:${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    fetchPage(query, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setResult({ requestKey, data: result, error: null });
        }
      })
      .catch((reason) => {
        if (!controller.signal.aborted) {
          setResult({
            requestKey,
            data: null,
            error: getRecordErrorMessage(reason),
          });
        }
      });

    return () => controller.abort();
  }, [fetchPage, query, requestKey]);

  const currentResult = result?.requestKey === requestKey ? result : null;
  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  return {
    data: currentResult?.data ?? null,
    loading: currentResult === null,
    error: currentResult?.error ?? null,
    retry,
  };
}
