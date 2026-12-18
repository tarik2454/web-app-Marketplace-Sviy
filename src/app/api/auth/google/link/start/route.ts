import { NextRequest, type NextResponse } from 'next/server';

import { ROUTES } from '@/constants/routes';
import {
  authJson,
  clearRefreshCookie,
  getRefreshToken,
  getStringProperty,
  rejectCrossOriginMutation,
  requestMarketplace,
  setRefreshCookie,
  upstreamFailure,
} from '@/lib/auth-session-server';
import {
  getGoogleAuthConfig,
  googleAuthError,
  hashRefreshToken,
  isGoogleAuthEnabled,
  setGoogleAuthFlowCookie,
  validateGoogleAuthorizationUrl,
} from '@/lib/google-auth-server';
import { isJsonRecord } from '@/utils/json-record';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function preserveRefreshRotation(
  response: NextResponse,
  rotatedRefresh: string | undefined,
  currentRefresh: string
): NextResponse {
  if (rotatedRefresh) setRefreshCookie(response, currentRefresh);
  return response;
}

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  if (!isGoogleAuthEnabled()) return googleAuthError();

  const body: unknown = await request.json().catch(() => null);
  if (
    !isJsonRecord(body) ||
    typeof body.password !== 'string' ||
    body.password.length === 0 ||
    body.password.length > 1024
  ) {
    return authJson(
      {
        error: {
          code: 'validation',
          message: 'Введіть поточний пароль для підключення Google.',
        },
      },
      400
    );
  }

  const refresh = await getRefreshToken();
  if (!refresh) {
    return authJson(
      {
        error: {
          code: 'unauthenticated',
          message: 'Сеанс завершився. Увійдіть знову.',
        },
      },
      401
    );
  }

  const sessionResult = await requestMarketplace('/api/account/user/refresh/', {
    body: { refresh },
  });
  if (!sessionResult.ok) {
    if (sessionResult.status === 400 || sessionResult.status === 401) {
      const response = authJson(
        {
          error: {
            code: 'unauthenticated',
            message: 'Сеанс завершився. Увійдіть знову.',
          },
        },
        401
      );
      clearRefreshCookie(response);
      return response;
    }
    return upstreamFailure(sessionResult);
  }

  const access = getStringProperty(sessionResult.data, 'access');
  const rotatedRefresh = getStringProperty(sessionResult.data, 'refresh');
  const currentRefresh = rotatedRefresh ?? refresh;
  if (!access) {
    return preserveRefreshRotation(
      googleAuthError('Сервер повернув некоректну відповідь авторизації.', 502),
      rotatedRefresh,
      currentRefresh
    );
  }

  const result = await requestMarketplace(
    '/api/account/user/google/link/start/',
    {
      method: 'POST',
      access,
      body: { password: body.password },
    }
  );
  if (!result.ok) {
    const response = upstreamFailure(result, {
      invalidCode: 'invalid_credentials',
      invalidMessage: 'Поточний пароль введено неправильно.',
    });
    return preserveRefreshRotation(response, rotatedRefresh, currentRefresh);
  }

  const authorizationUrl = getStringProperty(result.data, 'authorizationUrl');
  const transaction = getStringProperty(result.data, 'transaction');
  const config = getGoogleAuthConfig();
  if (
    !config ||
    !authorizationUrl ||
    authorizationUrl.length > 8192 ||
    !transaction ||
    transaction.length > 2048
  ) {
    return preserveRefreshRotation(
      googleAuthError('Сервер повернув некоректну відповідь підключення.', 502),
      rotatedRefresh,
      currentRefresh
    );
  }

  const validated = validateGoogleAuthorizationUrl(authorizationUrl, config);
  if (!validated) {
    return preserveRefreshRotation(
      googleAuthError('Не вдалося перевірити адресу входу Google.', 502),
      rotatedRefresh,
      currentRefresh
    );
  }

  const response = authJson({ authorizationUrl: validated.url });
  preserveRefreshRotation(response, rotatedRefresh, currentRefresh);
  setGoogleAuthFlowCookie(response, {
    mode: 'link',
    returnTo: ROUTES.PROFILE,
    state: validated.state,
    transaction,
    createdAt: Date.now(),
    refreshHash: hashRefreshToken(currentRefresh),
  });
  return response;
}
