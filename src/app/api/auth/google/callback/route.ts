import { isJsonRecord } from '@/utils/json-record';
import { NextRequest } from 'next/server';

import {
  getRefreshToken,
  getStringProperty,
  requestMarketplace,
  setRefreshCookie,
} from '@/lib/auth-session-server';
import {
  clearGoogleAuthFlowCookie,
  getGoogleAuthFlow,
  getSingleQueryValue,
  googleAuthError,
  isGoogleAuthEnabled,
  matchesRefreshTokenHash,
  redirectToGoogleAuthResult,
} from '@/lib/google-auth-server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  if (!isGoogleAuthEnabled()) return googleAuthError();

  const flow = await getGoogleAuthFlow();
  const query = request.nextUrl.searchParams;
  const state = getSingleQueryValue(query, 'state', 1024);
  if (!flow || !state || state !== flow.state) {
    return redirectToGoogleAuthResult(flow, { reason: 'state' });
  }

  if (query.has('error')) {
    const providerError = getSingleQueryValue(query, 'error', 128);
    return redirectToGoogleAuthResult(flow, {
      reason:
        providerError === 'access_denied'
          ? 'cancelled'
          : providerError
            ? 'provider'
            : 'server',
    });
  }

  const code = getSingleQueryValue(query, 'code', 4096);
  if (!code) return redirectToGoogleAuthResult(flow, { reason: 'server' });

  if (flow.mode === 'link') {
    const refresh = await getRefreshToken();
    if (!matchesRefreshTokenHash(flow.refreshHash, refresh)) {
      return redirectToGoogleAuthResult(flow, { reason: 'session' });
    }
  }

  const result = await requestMarketplace('/api/account/user/google/complete/', {
    method: 'POST',
    body: { code, state, transaction: flow.transaction },
  });
  if (!result.ok) {
    return redirectToGoogleAuthResult(flow, {
      reason: result.status === 409 ? 'conflict' : 'server',
    });
  }

  if (!isJsonRecord(result.data) || result.data.mode !== flow.mode) {
    return redirectToGoogleAuthResult(flow, { reason: 'server' });
  }

  if (flow.mode === 'link') {
    return redirectToGoogleAuthResult(flow, { success: true });
  }

  const access = getStringProperty(result.data, 'access');
  const refresh = getStringProperty(result.data, 'refresh');
  if (!access || !refresh) {
    return redirectToGoogleAuthResult(flow, { reason: 'server' });
  }

  const response = redirectToGoogleAuthResult(flow, { success: true });
  if (response.status < 300 || response.status >= 400) {
    clearGoogleAuthFlowCookie(response);
    return response;
  }

  setRefreshCookie(response, refresh);
  return response;
}
