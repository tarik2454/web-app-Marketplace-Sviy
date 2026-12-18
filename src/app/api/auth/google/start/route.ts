import { NextRequest } from 'next/server';

import { ROUTES } from '@/constants/routes';
import {
  authJson,
  getStringProperty,
  rejectCrossOriginMutation,
  requestMarketplace,
  upstreamFailure,
} from '@/lib/auth-session-server';
import {
  getGoogleAuthConfig,
  googleAuthError,
  isGoogleAuthEnabled,
  setGoogleAuthFlowCookie,
  validateGoogleAuthorizationUrl,
} from '@/lib/google-auth-server';
import { isJsonRecord } from '@/utils/json-record';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;
  if (!isGoogleAuthEnabled()) return googleAuthError();

  const body: unknown = await request.json().catch(() => null);
  const returnTo =
    isJsonRecord(body) && body.returnTo === ROUTES.SIGN_UP
      ? ROUTES.SIGN_UP
      : ROUTES.SIGN_IN;
  const result = await requestMarketplace('/api/account/user/google/start/', {
    method: 'POST',
  });
  if (!result.ok) return upstreamFailure(result);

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
    return googleAuthError('Сервер повернув некоректну відповідь входу.', 502);
  }

  const validated = validateGoogleAuthorizationUrl(authorizationUrl, config);
  if (!validated) {
    return googleAuthError('Не вдалося перевірити адресу входу Google.', 502);
  }

  const response = authJson({ authorizationUrl: validated.url });
  setGoogleAuthFlowCookie(response, {
    mode: 'login',
    returnTo,
    state: validated.state,
    transaction,
    createdAt: Date.now(),
  });
  return response;
}
