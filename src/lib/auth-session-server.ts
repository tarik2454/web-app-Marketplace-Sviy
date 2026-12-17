import 'server-only';

import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

import type { TAuthFailure, TAuthUser } from '@/types/auth';
import { isJsonRecord } from '@/utils/json-record';

export const REFRESH_COOKIE = 'sviy_refresh';
const REFRESH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
const UPSTREAM_TIMEOUT_MS = 10_000;

export type TMarketplaceResult =
  | { ok: true; status: number; data: unknown }
  | {
      ok: false;
      status: number | null;
      data: unknown;
      networkFailure: boolean;
    };

function noStoreHeaders(): HeadersInit {
  return {
    'Cache-Control': 'private, no-store, max-age=0',
    Pragma: 'no-cache',
    Vary: 'Cookie',
  };
}

export function authJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: noStoreHeaders() });
}

export function rejectCrossOriginMutation(
  request: NextRequest
): NextResponse | null {
  const origin = request.headers.get('origin');
  if (!origin) {
    return authJson(
      {
        error: {
          code: 'forbidden',
          message: 'Запит не пройшов перевірку джерела.',
        } satisfies TAuthFailure,
      },
      403
    );
  }

  let expectedOrigin: string;
  try {
    const configured = process.env.APP_ORIGIN?.trim();
    if (configured) {
      expectedOrigin = new URL(configured).origin;
    } else {
      // Next normalizes loopback addresses in nextUrl. Preserve the HTTP authority
      // used by the browser, including its port, for direct standalone requests.
      const host = request.headers.get('host');
      if (!host || /[\s/@?#\\]/.test(host)) throw new Error('Invalid host');
      expectedOrigin = new URL(request.nextUrl.protocol + '//' + host).origin;
    }
  } catch {
    return authJson(
      {
        error: {
          code: 'forbidden',
          message: 'Запит не пройшов перевірку джерела.',
        } satisfies TAuthFailure,
      },
      403
    );
  }

  try {
    if (new URL(origin).origin === expectedOrigin) return null;
  } catch {
    // Invalid Origin values are rejected below.
  }

  return authJson(
    {
      error: {
        code: 'forbidden',
        message: 'Запит не пройшов перевірку джерела.',
      } satisfies TAuthFailure,
    },
    403
  );
}

function marketplaceUrl(path: string): URL | null {
  const baseUrl = process.env.MARKETPLACE_API_BASE_URL;
  if (!baseUrl) return null;

  try {
    const base = new URL(baseUrl);
    const normalizedBasePath = base.pathname.replace(/\/$/, '');
    base.pathname = `${normalizedBasePath}/${path.replace(/^\/+/, '')}`;
    base.search = '';
    base.hash = '';
    return base;
  } catch {
    return null;
  }
}

export async function requestMarketplace(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT';
    body?: unknown;
    access?: string;
  } = {}
): Promise<TMarketplaceResult> {
  const url = marketplaceUrl(path);
  if (!url) {
    return { ok: false, status: null, data: null, networkFailure: true };
  }

  const headers = new Headers({ Accept: 'application/json' });
  if (options.body !== undefined)
    headers.set('Content-Type', 'application/json');
  if (options.access) headers.set('Authorization', `Bearer ${options.access}`);

  try {
    const response = await fetch(url, {
      method: options.method ?? 'POST',
      headers,
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    const data = await response.json().catch(() => null);
    return response.ok
      ? { ok: true, status: response.status, data }
      : { ok: false, status: response.status, data, networkFailure: false };
  } catch {
    return { ok: false, status: null, data: null, networkFailure: true };
  }
}

export function upstreamFailure(
  result: Extract<TMarketplaceResult, { ok: false }>,
  options: {
    invalidCode?: 'invalid_credentials' | 'unauthenticated';
    invalidMessage?: string;
  } = {}
): NextResponse {
  if (result.networkFailure) {
    return authJson(
      {
        error: {
          code: 'network',
          message: 'Сервіс тимчасово недоступний. Спробуйте ще раз.',
        } satisfies TAuthFailure,
      },
      503
    );
  }

  const status = result.status ?? 502;
  let error: TAuthFailure;
  if (status === 400 || status === 401) {
    error = {
      code: options.invalidCode ?? 'validation',
      message: options.invalidMessage ?? 'Перевірте введені дані.',
    };
  } else {
    error = {
      code: 'server',
      message: 'Сталася помилка сервера. Спробуйте ще раз.',
    };
  }
  return authJson({ error }, status);
}

export function authUserFrom(data: unknown): TAuthUser | undefined {
  if (!isJsonRecord(data)) return undefined;
  const source = isJsonRecord(data.user) ? data.user : data;
  const user: TAuthUser = {};

  if (typeof source.full_name === 'string') user.full_name = source.full_name;
  if (typeof source.email === 'string') user.email = source.email;
  if (typeof source.phone === 'string') user.phone = source.phone;
  if (typeof source.googleLinked === 'boolean') {
    user.googleLinked = source.googleLinked;
  }
  if (isJsonRecord(source.address)) {
    const address: NonNullable<TAuthUser['address']> = {};
    if (typeof source.address.city === 'string')
      address.city = source.address.city;
    if (typeof source.address.street === 'string')
      address.street = source.address.street;
    if (typeof source.address.number === 'string')
      address.number = source.address.number;
    user.address = address;
  }

  return Object.keys(user).length > 0 ? user : undefined;
}

export async function findUserForAccess(
  data: unknown,
  access: string
): Promise<TAuthUser | undefined> {
  const user = authUserFrom(data);
  if (user) return user;

  const result = await requestMarketplace('/api/account/user/retrieve_me/', {
    method: 'GET',
    access,
  });
  return result.ok ? authUserFrom(result.data) : undefined;
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: REFRESH_COOKIE_MAX_AGE,
  };
}

export function setRefreshCookie(response: NextResponse, value: string): void {
  response.cookies.set(REFRESH_COOKIE, value, cookieOptions());
}

export function clearRefreshCookie(response: NextResponse): void {
  response.cookies.set(REFRESH_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
}

export async function getRefreshToken(): Promise<string | undefined> {
  return (await cookies()).get(REFRESH_COOKIE)?.value;
}

export function getStringProperty(
  value: unknown,
  key: string
): string | undefined {
  if (!isJsonRecord(value) || typeof value[key] !== 'string') return undefined;
  return value[key] as string;
}
