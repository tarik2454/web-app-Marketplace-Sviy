import { NextRequest } from 'next/server';

import {
  authJson,
  clearRefreshCookie,
  findUserForAccess,
  getRefreshToken,
  getStringProperty,
  rejectCrossOriginMutation,
  requestMarketplace,
  setRefreshCookie,
  upstreamFailure,
} from '@/lib/auth-session-server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  const refresh = await getRefreshToken();
  if (!refresh) {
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

  const result = await requestMarketplace('/api/account/user/refresh/', {
    body: { refresh },
  });
  if (!result.ok) {
    if (result.networkFailure) return upstreamFailure(result);

    if (result.status === 400 || result.status === 401) {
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

    return upstreamFailure(result);
  }

  const access = getStringProperty(result.data, 'access');
  if (!access) {
    return authJson(
      {
        error: {
          code: 'server',
          message: 'Сервер повернув некоректну відповідь авторизації.',
        },
      },
      502
    );
  }

  const user = await findUserForAccess(result.data, access);
  const response = authJson({ access, user });
  const rotatedRefresh = getStringProperty(result.data, 'refresh');
  if (rotatedRefresh) setRefreshCookie(response, rotatedRefresh);
  return response;
}
