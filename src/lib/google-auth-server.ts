import { createHash, timingSafeEqual } from 'node:crypto';

import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import { GOOGLE_AUTH_CALLBACK_PATH } from '@/constants/google-auth';
import { ROUTES } from '@/constants/routes';
import { authJson } from '@/lib/auth-session-server';
import type { TAuthFailure, TGoogleAuthLoginReturnPath } from '@/types/auth';

export const GOOGLE_AUTH_FLOW_COOKIE = 'sviy_google_auth_flow';
export const GOOGLE_AUTH_FLOW_MAX_AGE_SECONDS = 5 * 60;
const GOOGLE_AUTH_COOKIE_PATH = '/api/auth/google';

export type TGoogleAuthMode = 'login' | 'link';

export type TGoogleAuthFlow = {
  mode: TGoogleAuthMode;
  returnTo: TGoogleAuthLoginReturnPath | typeof ROUTES.PROFILE;
  state: string;
  transaction: string;
  createdAt: number;
  refreshHash?: string;
};

export type TGoogleAuthConfig = {
  appOrigin: string;
  issuerOrigin: string;
  authorizationPath: string;
  callbackUrl: string;
};

export function getGoogleAuthConfig(): TGoogleAuthConfig | null {
  const issuerValue = process.env.AUTH0_ISSUER_URL?.trim();
  const appOriginValue = process.env.APP_ORIGIN?.trim();
  if (!issuerValue || !appOriginValue) return null;

  try {
    const issuer = new URL(issuerValue);
    if (
      issuer.protocol !== 'https:' ||
      issuer.username ||
      issuer.password ||
      issuer.search ||
      issuer.hash
    ) {
      return null;
    }

    const app = new URL(appOriginValue);
    const isLocalHttpOrigin =
      app.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(app.hostname);
    if (
      (app.protocol !== 'https:' && !isLocalHttpOrigin) ||
      app.username ||
      app.password ||
      app.pathname !== '/' ||
      app.search ||
      app.hash
    ) {
      return null;
    }

    const issuerBasePath = issuer.pathname.replace(/\/+$/, '');
    const authorizationPath = `${issuerBasePath}/authorize` || '/authorize';

    return {
      appOrigin: app.origin,
      issuerOrigin: issuer.origin,
      authorizationPath,
      callbackUrl: new URL(GOOGLE_AUTH_CALLBACK_PATH, app.origin).href,
    };
  } catch {
    return null;
  }
}

export function isGoogleAuthEnabled(): boolean {
  return Boolean(
    getGoogleAuthConfig() && process.env.MARKETPLACE_API_BASE_URL?.trim()
  );
}

export function validateGoogleAuthorizationUrl(
  value: string,
  config: TGoogleAuthConfig
): { url: string; state: string } | null {
  try {
    const url = new URL(value);
    const states = url.searchParams.getAll('state');
    const redirectUris = url.searchParams.getAll('redirect_uri');
    const state = states[0];

    if (
      url.protocol !== 'https:' ||
      url.origin !== config.issuerOrigin ||
      url.pathname !== config.authorizationPath ||
      url.username ||
      url.password ||
      url.hash ||
      states.length !== 1 ||
      !state ||
      state.length > 1024 ||
      redirectUris.length !== 1 ||
      redirectUris[0] !== config.callbackUrl ||
      url.searchParams.get('response_type') !== 'code' ||
      url.searchParams.getAll('client_id').length !== 1 ||
      !url.searchParams.get('client_id')
    ) {
      return null;
    }

    return { url: url.href, state };
  } catch {
    return null;
  }
}

export function makeGoogleAuthFlowCookie(flow: TGoogleAuthFlow): string {
  return Buffer.from(JSON.stringify(flow), 'utf8').toString('base64url');
}

export function parseGoogleAuthFlowCookie(
  value: string | undefined,
  now = Date.now()
): TGoogleAuthFlow | null {
  if (!value || value.length > 4096) return null;

  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(value, 'base64url').toString('utf8')
    );
    if (!parsed || typeof parsed !== 'object') return null;

    const flow = parsed as Record<string, unknown>;
    if (
      (flow.mode !== 'login' && flow.mode !== 'link') ||
      typeof flow.state !== 'string' ||
      !flow.state ||
      flow.state.length > 1024 ||
      typeof flow.transaction !== 'string' ||
      !flow.transaction ||
      flow.transaction.length > 2048 ||
      typeof flow.createdAt !== 'number' ||
      !Number.isSafeInteger(flow.createdAt) ||
      now - flow.createdAt > GOOGLE_AUTH_FLOW_MAX_AGE_SECONDS * 1000 ||
      flow.createdAt > now + 30_000
    ) {
      return null;
    }

    if (flow.mode === 'login') {
      if (
        flow.returnTo !== ROUTES.SIGN_IN &&
        flow.returnTo !== ROUTES.SIGN_UP
      ) {
        return null;
      }
      if (flow.refreshHash !== undefined) return null;
      return {
        mode: 'login',
        returnTo: flow.returnTo,
        state: flow.state,
        transaction: flow.transaction,
        createdAt: flow.createdAt,
      };
    }

    if (
      flow.returnTo !== ROUTES.PROFILE ||
      typeof flow.refreshHash !== 'string' ||
      !/^[0-9a-f]{64}$/.test(flow.refreshHash)
    ) {
      return null;
    }

    return {
      mode: 'link',
      returnTo: ROUTES.PROFILE,
      state: flow.state,
      transaction: flow.transaction,
      createdAt: flow.createdAt,
      refreshHash: flow.refreshHash,
    };
  } catch {
    return null;
  }
}

export function hashRefreshToken(refreshToken: string): string {
  return createHash('sha256').update(refreshToken).digest('hex');
}

export function matchesRefreshTokenHash(
  expectedHash: string | undefined,
  refreshToken: string | undefined
): boolean {
  if (!expectedHash || !refreshToken || !/^[0-9a-f]{64}$/.test(expectedHash)) {
    return false;
  }

  const expected = Buffer.from(expectedHash, 'hex');
  const actual = Buffer.from(hashRefreshToken(refreshToken), 'hex');
  return timingSafeEqual(expected, actual);
}

export function setGoogleAuthFlowCookie(
  response: NextResponse,
  flow: TGoogleAuthFlow
): void {
  const config = getGoogleAuthConfig();
  response.cookies.set(
    GOOGLE_AUTH_FLOW_COOKIE,
    makeGoogleAuthFlowCookie(flow),
    {
      httpOnly: true,
      secure:
        config?.appOrigin.startsWith('https:') ||
        process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: GOOGLE_AUTH_COOKIE_PATH,
      maxAge: GOOGLE_AUTH_FLOW_MAX_AGE_SECONDS,
    }
  );
}

export function clearGoogleAuthFlowCookie(response: NextResponse): void {
  const config = getGoogleAuthConfig();
  response.cookies.set(GOOGLE_AUTH_FLOW_COOKIE, '', {
    httpOnly: true,
    secure:
      config?.appOrigin.startsWith('https:') ||
      process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: GOOGLE_AUTH_COOKIE_PATH,
    maxAge: 0,
  });
}

export async function getGoogleAuthFlow(): Promise<TGoogleAuthFlow | null> {
  const cookie = (await cookies()).get(GOOGLE_AUTH_FLOW_COOKIE)?.value;
  return parseGoogleAuthFlowCookie(cookie);
}

export function googleAuthError(
  message = 'Вхід через Google тимчасово недоступний.',
  status = 503
): NextResponse {
  const error: TAuthFailure = { code: 'server', message };
  return authJson({ error }, status);
}

export function getSingleQueryValue(
  searchParams: URLSearchParams,
  key: string,
  maxLength: number
): string | null {
  const values = searchParams.getAll(key);
  if (values.length !== 1 || !values[0] || values[0].length > maxLength) {
    return null;
  }
  return values[0];
}

export function redirectToGoogleAuthResult(
  flow: TGoogleAuthFlow | null,
  options: { success?: boolean; reason?: string } = {}
): NextResponse {
  const config = getGoogleAuthConfig();
  if (!config) {
    const response = googleAuthError();
    clearGoogleAuthFlowCookie(response);
    return response;
  }

  const mode = flow?.mode ?? 'login';
  const returnTo = flow?.returnTo ?? ROUTES.SIGN_IN;
  const targetPath =
    mode === 'link' || options.success ? ROUTES.PROFILE : returnTo;
  const destination = new URL(targetPath, config.appOrigin);
  const resultParameter = mode === 'link' ? 'googleLink' : 'google';
  destination.searchParams.set(
    resultParameter,
    options.success ? 'success' : 'error'
  );
  if (!options.success && options.reason) {
    destination.searchParams.set('reason', options.reason);
  }

  const response = NextResponse.redirect(destination, 303);
  response.headers.set('Cache-Control', 'private, no-store, max-age=0');
  response.headers.set('Referrer-Policy', 'no-referrer');
  clearGoogleAuthFlowCookie(response);
  return response;
}
