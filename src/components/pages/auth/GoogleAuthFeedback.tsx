'use client';

import { useAppSelector } from '@/hooks/useAppStore';
import { useLocationSearch } from '@/hooks/useLocationSearch';
import { selectAuth } from '@/stores/auth/authSlice';

const googleErrorMessages: Record<string, string> = {
  cancelled: 'Ви скасували вхід через Google.',
  conflict:
    'Цю адресу Google ще не підключено до профілю. Увійдіть за паролем, потім підключіть Google у профілі.',
  provider: 'Google не завершив вхід. Спробуйте ще раз.',
  server: 'Не вдалося завершити вхід через Google. Спробуйте ще раз.',
  state: 'Не вдалося перевірити запит входу. Почніть вхід ще раз.',
};

export default function GoogleAuthFeedback() {
  const search = useLocationSearch();
  const { sessionStatus } = useAppSelector(selectAuth);
  const query = new URLSearchParams(search);
  const result = query.get('google');
  const reason = query.get('reason') ?? 'server';
  if (!result) return null;

  let message: string | null = null;
  let isSuccess = false;
  if (result === 'success') {
    if (sessionStatus === 'authenticated') {
      message = 'Ви увійшли через Google.';
      isSuccess = true;
    } else if (sessionStatus === 'unauthenticated') {
      message =
        'Не вдалося відновити сеанс після входу через Google. Увійдіть ще раз.';
    } else if (sessionStatus === 'unavailable') {
      message =
        'Сервіс тимчасово недоступний. Спробуйте відкрити сторінку ще раз.';
    }
  } else {
    message = googleErrorMessages[reason] ?? googleErrorMessages.server;
  }

  if (!message) return null;

  return (
    <p
      className={`mx-auto mb-4 max-w-[400px] text-center text-sm ${isSuccess ? 'text-green-800' : 'text-red-700'}`}
      role={isSuccess ? 'status' : 'alert'}
    >
      {message}
    </p>
  );
}
