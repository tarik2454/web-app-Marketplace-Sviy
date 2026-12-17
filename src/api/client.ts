import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from 'axios';

import { AuthRequestError, refreshAccessToken } from './auth-session';

type TRetriableRequestConfig = InternalAxiosRequestConfig & {
  _authRetry?: boolean;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || '';

export const API: AxiosInstance = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15_000,
});

let refreshInFlight: Promise<string> | null = null;
let authGeneration = 0;

export const getAuthGeneration = (): number => authGeneration;

export const advanceAuthGeneration = (): number => {
  authGeneration += 1;
  return authGeneration;
};

export const isCurrentAuthGeneration = (generation: number): boolean =>
  generation === authGeneration;

export const clearToken = (): void => {
  delete API.defaults.headers.common.Authorization;
};

export const setToken = (token: string): void => {
  if (!token) {
    clearToken();
    return;
  }

  API.defaults.headers.common.Authorization = `Bearer ${token}`;
};

export const setTokenForGeneration = (
  token: string,
  generation: number
): boolean => {
  if (!isCurrentAuthGeneration(generation)) return false;
  setToken(token);
  return true;
};

export const clearLegacyAuthStorage = (): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem('token');
    window.localStorage.removeItem('persist:auth');
  } catch {
    // Storage can be disabled by browser privacy settings.
  }
};

function hasAuthorizationHeader(config: TRetriableRequestConfig): boolean {
  const headers = config.headers;
  if (typeof headers?.get === 'function') {
    return Boolean(headers.get('Authorization'));
  }

  return Boolean(headers?.Authorization);
}

function announceExpiredSession(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth:expired'));
  }
}

async function getRefreshedAccessToken(): Promise<string> {
  if (!refreshInFlight) {
    refreshInFlight = refreshAccessToken().finally(() => {
      refreshInFlight = null;
    });
  }

  return refreshInFlight;
}

API.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as TRetriableRequestConfig | undefined;
    if (
      error.response?.status !== 401 ||
      !config ||
      config._authRetry ||
      !hasAuthorizationHeader(config)
    ) {
      return Promise.reject(error);
    }

    config._authRetry = true;
    const generation = getAuthGeneration();

    try {
      const access = await getRefreshedAccessToken();
      if (!setTokenForGeneration(access, generation)) {
        return Promise.reject(error);
      }
      config.headers.Authorization = `Bearer ${access}`;
      return API.request(config);
    } catch (refreshError) {
      if (
        isCurrentAuthGeneration(generation) &&
        refreshError instanceof AuthRequestError &&
        refreshError.failure.code === 'unauthenticated'
      ) {
        clearToken();
        announceExpiredSession();
      }
      return Promise.reject(refreshError);
    }
  }
);
