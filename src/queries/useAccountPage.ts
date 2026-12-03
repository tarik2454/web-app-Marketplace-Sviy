'use client';

import { useCallback, useEffect, useState } from 'react';

import { getRecordErrorMessage } from '@/api/account-records';
import type { RecordPage, RecordQuery } from '@/types/account-records';

type FetchPage<T> = (
  query: RecordQuery,
  signal?: AbortSignal
) => Promise<RecordPage<T>>;

type AccountPageState<T> = {
  data: RecordPage<T> | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
};

export function useAccountPage<T>(
  fetchPage: FetchPage<T>,
  query: RecordQuery
): AccountPageState<T> {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    requestKey: string;
    data: RecordPage<T> | null;
    error: string | null;
  } | null>(null);
  const requestKey = `${JSON.stringify(query)}:${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    fetchPage(query, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setResult({ requestKey, data: result, error: null });
        }
      })
      .catch(reason => {
        if (!controller.signal.aborted) {
          setResult({ requestKey, data: null, error: getRecordErrorMessage(reason) });
        }
      });

    return () => controller.abort();
  }, [fetchPage, query, requestKey]);

  const currentResult = result?.requestKey === requestKey ? result : null;
  const retry = useCallback(() => setAttempt(current => current + 1), []);

  return {
    data: currentResult?.data ?? null,
    loading: currentResult === null,
    error: currentResult?.error ?? null,
    retry,
  };
}
