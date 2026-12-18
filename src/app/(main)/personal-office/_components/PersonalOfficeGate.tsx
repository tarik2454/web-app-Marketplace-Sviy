'use client';

import { useEffect } from 'react';

import { useRouter } from 'next/navigation';

import Skeleton from '@/components/ui/Skeleton';
import { ROUTES } from '@/constants/routes';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { selectAuth } from '@/stores/auth/authSlice';
import { refreshThunk } from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';

export default function PersonalOfficeGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { sessionStatus, error, isLoading } = useAppSelector(selectAuth);

  useEffect(() => {
    if (sessionStatus === 'unauthenticated') {
      router.replace(ROUTES.SIGN_IN);
    }
  }, [router, sessionStatus]);

  if (sessionStatus === 'authenticated') return children;

  if (sessionStatus === 'unavailable') {
    return (
      <section className="mx-auto flex min-h-64 max-w-xl flex-col items-center justify-center gap-4 px-4 text-center">
        <p role="alert">
          {getFailureMessage(error, 'Не вдалося перевірити сеанс.')}
        </p>
        <button
          className="rounded-full bg-blue-700 px-6 py-3 text-white disabled:opacity-60"
          disabled={isLoading}
          onClick={() => void dispatch(refreshThunk())}
          type="button"
        >
          {isLoading ? 'Перевіряємо…' : 'Спробувати ще раз'}
        </button>
      </section>
    );
  }

  return (
    <div
      aria-live="polite"
      className="mx-auto flex min-h-64 w-full max-w-xl flex-col justify-center gap-4 px-4"
      role="status"
    >
      <span className="sr-only">Перевіряємо ваш сеанс…</span>
      <Skeleton className="h-8 w-1/2 rounded" />
      <Skeleton className="h-16 w-full rounded-default" />
      <Skeleton className="h-16 w-full rounded-default" />
    </div>
  );
}
