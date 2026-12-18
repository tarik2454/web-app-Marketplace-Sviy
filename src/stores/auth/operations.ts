import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

import { AuthRequestError, requestAuthRoute } from '@/server/auth-session';
import {
  advanceAuthGeneration,
  clearToken,
  getAuthGeneration,
  isCurrentAuthGeneration,
  setTokenForGeneration,
} from '@/server/client';
import {
  disableAccount,
  getCurrentUser,
  updatePassword,
  updateProfile,
} from '@/server/profile';
import type {
  TAuthFailure,
  TAuthFormValues,
  TAuthResponse,
  TAuthUser,
} from '@/types/auth';
import type { TUpdateProfileValues } from '@/types/profile';

import type { TRootState } from '../store';

type TAuthThunkConfig = { state: TRootState; rejectValue: TAuthFailure };

function staleSessionError(): AuthRequestError {
  return new AuthRequestError({
    code: 'superseded',
    message: 'Сеанс завершився. Увійдіть знову.',
  });
}

function failureFromError(
  error: unknown,
  fallback = 'Сталася помилка. Спробуйте ще раз.'
): TAuthFailure {
  if (error instanceof AuthRequestError) return error.failure;

  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return {
        code: 'network',
        message:
          'Не вдалося з’єднатися із сервером. Перевірте з’єднання та спробуйте ще раз.',
      };
    }

    if (error.response.status === 401) {
      return {
        code: 'unauthenticated',
        message: 'Сеанс завершився. Увійдіть знову.',
      };
    }

    if (error.response.status === 400) {
      return { code: 'validation', message: 'Перевірте введені дані.' };
    }
  }

  return { code: 'server', message: fallback };
}

async function resolveUser(user?: TAuthUser): Promise<TAuthUser> {
  if (user && (user.full_name || user.phone || user.address)) return user;
  return getCurrentUser();
}

export const registerThunk = createAsyncThunk<
  TAuthUser,
  TAuthFormValues,
  TAuthThunkConfig
>('auth/register', async (credentials, { rejectWithValue }) => {
  try {
    const response = await requestAuthRoute<{ user?: TAuthUser }>(
      '/api/auth/register',
      credentials
    );
    return (
      response.user ?? {
        full_name: credentials.full_name,
        email: credentials.email,
        phone: credentials.phone,
      }
    );
  } catch (error) {
    return rejectWithValue(failureFromError(error));
  }
});

export const loginThunk = createAsyncThunk<
  { access: string; user: TAuthUser },
  TAuthFormValues,
  TAuthThunkConfig
>('auth/login', async (credentials, { rejectWithValue }) => {
  const generation = advanceAuthGeneration();
  try {
    const response = await requestAuthRoute<TAuthResponse>(
      '/api/auth/login',
      credentials
    );
    if (!response.access) {
      return rejectWithValue({
        code: 'server',
        message: 'Сервер повернув некоректну відповідь авторизації.',
      });
    }

    if (!setTokenForGeneration(response.access, generation)) {
      throw staleSessionError();
    }
    const user = await resolveUser(response.user);
    if (!isCurrentAuthGeneration(generation)) throw staleSessionError();
    return {
      access: response.access,
      user: { ...user, email: user.email ?? credentials.email },
    };
  } catch (error) {
    return rejectWithValue(failureFromError(error));
  }
});

export const refreshThunk = createAsyncThunk<
  { access: string; user: TAuthUser },
  void,
  TAuthThunkConfig
>('auth/refresh', async (_, { rejectWithValue }) => {
  const generation = getAuthGeneration();
  try {
    const response = await requestAuthRoute<TAuthResponse>('/api/auth/refresh');
    if (!response.access) {
      return rejectWithValue({
        code: 'server',
        message: 'Сервер повернув некоректну відповідь авторизації.',
      });
    }

    if (!setTokenForGeneration(response.access, generation)) {
      throw staleSessionError();
    }
    const user = await resolveUser(response.user);
    if (!isCurrentAuthGeneration(generation)) throw staleSessionError();
    return { access: response.access, user };
  } catch (error) {
    const failure = failureFromError(error);
    if (
      isCurrentAuthGeneration(generation) &&
      failure.code === 'unauthenticated'
    ) {
      clearToken();
    }
    return rejectWithValue(failure);
  }
});

export const logoutThunk = createAsyncThunk<void, void, TAuthThunkConfig>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    advanceAuthGeneration();
    clearToken();
    try {
      await requestAuthRoute<{ ok: boolean }>('/api/auth/logout');
      return;
    } catch (error) {
      return rejectWithValue(failureFromError(error));
    }
  }
);

export const updateProfileThunk = createAsyncThunk<
  TAuthUser,
  TUpdateProfileValues,
  TAuthThunkConfig
>('auth/updateProfile', async (credentials, { rejectWithValue }) => {
  try {
    return await updateProfile(credentials);
  } catch (error) {
    return rejectWithValue(failureFromError(error));
  }
});

export const currentUserThunk = createAsyncThunk<
  TAuthUser,
  void,
  TAuthThunkConfig
>('auth/currentUser', async (_, { rejectWithValue }) => {
  try {
    return await getCurrentUser();
  } catch (error) {
    return rejectWithValue(failureFromError(error));
  }
});

export const updatePasswordThunk = createAsyncThunk<
  void,
  { password: string; new_password: string },
  TAuthThunkConfig
>(
  'auth/updatePassword',
  async ({ password, new_password }, { rejectWithValue }) => {
    try {
      await updatePassword(password, new_password);
    } catch (error) {
      return rejectWithValue(
        failureFromError(error, 'Не вдалося змінити пароль.')
      );
    }
  }
);

export const requestPasswordResetThunk = createAsyncThunk<
  void,
  { email: string },
  TAuthThunkConfig
>('auth/requestPasswordReset', async (credentials, { rejectWithValue }) => {
  try {
    await requestAuthRoute('/api/auth/password-reset', credentials);
  } catch (error) {
    return rejectWithValue(
      failureFromError(error, 'Не вдалося надіслати лист.')
    );
  }
});

export const confirmPasswordResetThunk = createAsyncThunk<
  void,
  { email: string; code: string; password: string },
  TAuthThunkConfig
>('auth/confirmPasswordReset', async (credentials, { rejectWithValue }) => {
  try {
    await requestAuthRoute('/api/auth/password-reset-confirm', credentials);
  } catch (error) {
    return rejectWithValue(
      failureFromError(error, 'Не вдалося змінити пароль.')
    );
  }
});

export const deleteProfileThunk = createAsyncThunk<
  void,
  void,
  TAuthThunkConfig
>('auth/deleteProfile', async (_, { rejectWithValue }) => {
  try {
    await disableAccount();
    advanceAuthGeneration();
    clearToken();
    try {
      await requestAuthRoute('/api/auth/logout');
    } catch {
      // The account was disabled; local auth state must still be cleared.
    }
    return;
  } catch (error) {
    return rejectWithValue(
      failureFromError(error, 'Не вдалося видалити профіль.')
    );
  }
});
