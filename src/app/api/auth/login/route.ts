import { isJsonRecord } from '@/utils/json-record';
import { NextRequest, NextResponse } from 'next/server';

import {
  authJson,
  findUserForAccess,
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

  const body: unknown = await request.json().catch(() => null);
  if (
    !isJsonRecord(body) ||
    typeof body.email !== 'string' ||
    typeof body.password !== 'string'
  ) {
    return authJson(
      { error: { code: 'validation', message: 'Введіть email і пароль.' } },
      400
    );
  }

  const result = await requestMarketplace('/api/account/user/login/', {
    body: { email: body.email, password: body.password },
  });
  if (!result.ok) {
    return upstreamFailure(result, {
      invalidCode: 'invalid_credentials',
      invalidMessage: 'Некоректний email або пароль.',
    });
  }

  const access = getStringProperty(result.data, 'access');
  const refresh = getStringProperty(result.data, 'refresh');
  if (!access || !refresh) {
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
  const response = NextResponse.json(
    { access, user: user ?? { email: body.email } },
    {
      headers: {
        'Cache-Control': 'private, no-store, max-age=0',
        Pragma: 'no-cache',
        Vary: 'Cookie',
      },
    }
  );
  setRefreshCookie(response, refresh);
  return response;
}
