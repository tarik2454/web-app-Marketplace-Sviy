import type { AuthFailure, AuthResponse } from '@/types/auth';

export class AuthRequestError extends Error {
  readonly failure: AuthFailure;

  constructor(failure: AuthFailure) {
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
      message: 'Не вдалося з’єднатися із сервером. Перевірте з’єднання та спробуйте ще раз.',
    });
  }

  const payload = (await response.json().catch(() => null)) as
    | { error?: AuthFailure }
    | null;

  if (!response.ok) {
    const failure = payload?.error;
    throw new AuthRequestError(
      failure ?? {
        code: response.status === 401 ? 'unauthenticated' : 'server',
        message:
          response.status === 401
            ? 'Сеанс завершився. Увійдіть знову.'
            : 'Сталася помилка. Спробуйте ще раз.',
      }
    );
  }

  return payload as T;
}

export async function refreshAccessToken(): Promise<string> {
  const session = await requestAuthRoute<AuthResponse>('/api/auth/refresh');
  if (!session.access) {
    throw new AuthRequestError({
      code: 'server',
      message: 'Сервер повернув некоректну відповідь авторизації.',
    });
  }

  return session.access;
}
