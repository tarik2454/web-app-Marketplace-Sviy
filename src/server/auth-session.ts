import type { TAuthFailure, TAuthResponse } from '@/types/auth';

export class AuthRequestError extends Error {
  readonly failure: TAuthFailure;

  constructor(failure: TAuthFailure) {
    super(failure.message);
    this.name = 'AuthRequestError';
    this.failure = failure;
  }
}

export async function requestAuthRoute<T>(
  path: string,
  body?: unknown
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(path, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    });
  } catch {
    throw new AuthRequestError({
      code: 'network',
      message:
        'Не вдалося з’єднатися із сервером. Перевірте з’єднання та спробуйте ще раз.',
    });
  }

  const payload = (await response.json().catch(() => null)) as {
    error?: TAuthFailure;
  } | null;

  if (!response.ok) {
    const failure = payload?.error;
    if (failure != null) throw new AuthRequestError(failure);
    if (response.status === 401) {
      throw new AuthRequestError({
        code: 'unauthenticated',
        message: 'Сеанс завершився. Увійдіть знову.',
      });
    }
    throw new AuthRequestError({
      code: 'server',
      message: 'Сталася помилка. Спробуйте ще раз.',
    });
  }

  return payload as T;
}

export async function refreshAccessToken(): Promise<string> {
  const session = await requestAuthRoute<TAuthResponse>('/api/auth/refresh');
  if (!session.access) {
    throw new AuthRequestError({
      code: 'server',
      message: 'Сервер повернув некоректну відповідь авторизації.',
    });
  }

  return session.access;
}
