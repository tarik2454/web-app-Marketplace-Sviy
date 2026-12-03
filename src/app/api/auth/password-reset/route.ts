import { isJsonRecord } from '@/utils/json-record';
import { NextRequest } from 'next/server';

import {
  authJson,
  rejectCrossOriginMutation,
  requestMarketplace,
  upstreamFailure,
} from '@/lib/auth-session-server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  const body: unknown = await request.json().catch(() => null);
  if (!isJsonRecord(body) || typeof body.email !== 'string') {
    return authJson(
      { error: { code: 'validation', message: 'Введіть коректний email.' } },
      400
    );
  }

  const result = await requestMarketplace('/api/account/user/reset_password/', {
    body: { email: body.email },
  });
  if (!result.ok) return upstreamFailure(result);

  return authJson({ ok: true });
}
