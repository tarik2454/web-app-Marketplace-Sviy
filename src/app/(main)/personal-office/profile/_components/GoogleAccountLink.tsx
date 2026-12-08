'use client';

import { useState, type FormEvent } from 'react';

import { GoogleSignInIcon } from '@/assets/icons';
import { GOOGLE_AUTH_LINK_START_PATH } from '@/constants/google-auth';
import { useGoogleAuthEnabled } from '@/hooks/useGoogleAuthEnabled';
import { useLocationSearch } from '@/hooks/useLocationSearch';
import { requestAuthRoute } from '@/api/auth-session';
import { useAppSelector } from '@/hooks/useAppStore';
import { selectAuth } from '@/stores/auth/authSlice';
import { getFailureMessage } from '@/types/auth';

type GoogleAuthStartResponse = {
  authorizationUrl: string;
};

const googleLinkErrorMessages: Record<string, string> = {
  cancelled: 'Ви скасували підключення Google.',
  conflict: 'Цей Google-акаунт уже пов’язано з іншим профілем.',
  provider: 'Google не завершив підключення. Спробуйте ще раз.',
  server: 'Не вдалося завершити підключення Google. Спробуйте ще раз.',
  session: 'Сеанс змінився під час підключення. Увійдіть знову та спробуйте ще раз.',
  state: 'Не вдалося перевірити запит. Почніть підключення ще раз.',
};

export default function GoogleAccountLink() {
  const enabled = useGoogleAuthEnabled();
  const search = useLocationSearch();
  const { googleLinked } = useAppSelector(selectAuth);
  const [password, setPassword] = useState('');
  const [isStarting, setIsStarting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageIsError, setMessageIsError] = useState(false);

  const query = new URLSearchParams(search);
  const linkResult = query.get('googleLink');
  const queryReason = query.get('reason') ?? 'server';
  const queryMessage =
    linkResult === 'success'
      ? 'Google підключено до цього профілю.'
      : linkResult === 'error'
        ? googleLinkErrorMessages[queryReason] ?? googleLinkErrorMessages.server
        : '';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setIsStarting(true);

    try {
      const { authorizationUrl } =
        await requestAuthRoute<GoogleAuthStartResponse>(
          GOOGLE_AUTH_LINK_START_PATH,
          { password }
        );
      if (new URL(authorizationUrl).protocol !== 'https:') {
        throw new Error('Не вдалося перевірити адресу входу Google.');
      }
      window.location.assign(authorizationUrl);
    } catch (requestError) {
      setMessage(getFailureMessage(requestError));
      setMessageIsError(true);
      setIsStarting(false);
    }
  };

  if (!enabled) return null;

  if (googleLinked) {
    return (
      <section
        aria-label="Підключення Google"
        className="mt-8 w-full max-w-[560px] border-t border-stone-200 pt-7"
      >
        <h3 className="mb-2 text-2xl">Підключення Google</h3>
        <p className="text-sm text-green-800" role="status">
          Google підключено до цього профілю.
        </p>
      </section>
    );
  }

  const visibleMessage = message || queryMessage;
  const visibleMessageIsError = message ? messageIsError : linkResult === 'error';

  return (
    <section className="mt-8 w-full max-w-[560px] border-t border-stone-200 pt-7">
      <h3 className="mb-2 text-2xl">Підключення Google</h3>
      <p className="mb-5 text-sm text-stone-700">
        Підключіть Google до цього профілю. Для підтвердження введіть поточний
        пароль.
      </p>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-2 text-sm" htmlFor="google-link-password">
          Поточний пароль
          <input
            autoComplete="current-password"
            className="min-h-12 rounded-lg border border-stone-300 px-4 text-base outline-none focus:border-blue-700"
            id="google-link-password"
            onChange={event => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
        </label>
        <button
          className="flex min-h-12 w-fit items-center justify-center gap-2 rounded-full border border-blue-700 px-5 text-sm text-blue-800 transition hover:bg-blue-50 disabled:cursor-wait disabled:opacity-60"
          disabled={isStarting}
          type="submit"
        >
          <GoogleSignInIcon />
          <span>{isStarting ? 'Переходимо до Google…' : 'Під’єднати Google'}</span>
        </button>
      </form>
      {visibleMessage ? (
        <p
          className={`mt-4 text-sm ${visibleMessageIsError ? 'text-red-700' : 'text-green-800'}`}
          role={visibleMessageIsError ? 'alert' : 'status'}
        >
          {visibleMessage}
        </p>
      ) : null}
    </section>
  );
}
