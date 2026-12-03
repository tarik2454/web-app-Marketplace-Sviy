import { isJsonRecord } from '@/utils/json-record';
import { NextRequest } from 'next/server';

import {
  authJson,
  authUserFrom,
  rejectCrossOriginMutation,
  requestMarketplace,
  upstreamFailure,
} from '@/lib/auth-session-server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const originError = rejectCrossOriginMutation(request);
  if (originError) return originError;

  const body: unknown = await request.json().catch(() => null);
  if (
    !isJsonRecord(body) ||
    typeof body.full_name !== 'string' ||
    typeof body.email !== 'string' ||
    typeof body.phone !== 'string' ||
    typeof body.password !== 'string'
  ) {
    return authJson(
      { error: { code: 'validation', message: 'Перевірте дані реєстрації.' } },
      400
    );
  }

  const result = await requestMarketplace('/api/account/user/register/', {
    body: {
      full_name: body.full_name,
      email: body.email,
      phone: body.phone,
      password: body.password,
    },
  });
  if (!result.ok) return upstreamFailure(result);

  return authJson({
    user: authUserFrom(result.data) ?? {
      full_name: body.full_name,
      email: body.email,
      phone: body.phone,
    },
  });
}
