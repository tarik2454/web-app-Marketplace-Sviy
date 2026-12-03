import { NextRequest } from 'next/server';

import {
  authJson,
  clearRefreshCookie,
  getRefreshToken,
  rejectCrossOriginMutation,
  requestMarketplace,
  upstreamFailure,
} from '@/lib/auth-session-server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  const refresh = await getRefreshToken();
  if (!refresh) return authJson({ ok: true });

  const result = await requestMarketplace('/api/account/user/logout/', {
    body: { refresh },
  });

  if (!result.ok && result.networkFailure) {
    const response = upstreamFailure(result);
    clearRefreshCookie(response);
    return response;
  }

  if (!result.ok && result.status !== 400 && result.status !== 401) {
    const response = upstreamFailure(result);
    clearRefreshCookie(response);
    return response;
  }

  const response = authJson({ ok: true });
  clearRefreshCookie(response);
  return response;
}
