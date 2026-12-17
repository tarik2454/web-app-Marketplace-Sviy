'use client';

import { useState, type FormEvent } from 'react';

import { GoogleSignInIcon } from '@/assets/icons';
import {
  GOOGLE_AUTH_LINK_START_PATH,
  GOOGLE_AUTH_STARTING_LABEL,
} from '@/constants/google-auth';
import { useAppSelector } from '@/hooks/useAppStore';
import { useGoogleAuthStart } from '@/hooks/useGoogleAuthStart';
import { useLocationSearch } from '@/hooks/useLocationSearch';
import { selectAuth } from '@/stores/auth/authSlice';

const GOOGLE_LINK_SUCCESS_MESSAGE = 'Google підключено до цього профілю.';

const googleLinkErrorMessages: Record<string, string> = {
  cancelled: 'Ви скасували підключення Google.',
  conflict: 'Цей Google-акаунт уже пов’язано з іншим профілем.',
  provider: 'Google не завершив підключення. Спробуйте ще раз.',
  server: 'Не вдалося завершити підключення Google. Спробуйте ще раз.',
  session:
    'Сеанс змінився під час підключення. Увійдіть знову та спробуйте ще раз.',
  state: 'Не вдалося перевірити запит. Почніть підключення ще раз.',
};

export default function GoogleAccountLink() {
  const { enabled, isStarting, error, start } = useGoogleAuthStart();
  const search = useLocationSearch();
  const { googleLinked } = useAppSelector(selectAuth);
  const [password, setPassword] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void start(GOOGLE_AUTH_LINK_START_PATH, { password });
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
          {GOOGLE_LINK_SUCCESS_MESSAGE}
        </p>
      </section>
    );
  }

  const query = new URLSearchParams(search);
  const linkResult = query.get('googleLink');
  let queryMessage = '';
  if (linkResult === 'success') {
    queryMessage = GOOGLE_LINK_SUCCESS_MESSAGE;
  } else if (linkResult === 'error') {
    const reason = query.get('reason') ?? 'server';
    queryMessage =
      googleLinkErrorMessages[reason] ?? googleLinkErrorMessages.server;
  }

  const visibleMessage = error || queryMessage;
  const visibleMessageIsError = Boolean(error) || linkResult === 'error';

  return (
    <section className="mt-8 w-full max-w-[560px] border-t border-stone-200 pt-7">
      <h3 className="mb-2 text-2xl">Підключення Google</h3>
      <p className="mb-5 text-sm text-stone-700">
        Підключіть Google до цього профілю. Для підтвердження введіть поточний
        пароль.
      </p>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <label
          className="flex flex-col gap-2 text-sm"
          htmlFor="google-link-password"
        >
          Поточний пароль
          <input
            autoComplete="current-password"
            className="min-h-12 rounded-lg border border-stone-300 px-4 text-base outline-none focus:border-blue-700"
            id="google-link-password"
            onChange={(event) => setPassword(event.target.value)}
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
          <span>
            {isStarting ? GOOGLE_AUTH_STARTING_LABEL : 'Під’єднати Google'}
          </span>
        </button>
      </form>
      {visibleMessage && (
        <p
          className={`mt-4 text-sm ${visibleMessageIsError ? 'text-red-700' : 'text-green-800'}`}
          role={visibleMessageIsError ? 'alert' : 'status'}
        >
          {visibleMessage}
        </p>
      )}
    </section>
  );
}
