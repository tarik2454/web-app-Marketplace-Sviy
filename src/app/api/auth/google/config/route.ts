import { authJson } from '@/lib/auth-session-server';
import { isGoogleAuthEnabled } from '@/lib/google-auth-server';

export const dynamic = 'force-dynamic';

export function GET() {
  return authJson({ enabled: isGoogleAuthEnabled() });
}
