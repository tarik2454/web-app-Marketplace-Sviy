import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { ROUTES } from '@/constants/routes';
import { REFRESH_COOKIE } from '@/lib/auth-session-server';

import PersonalOfficeGate from './_components/PersonalOfficeGate';

export const dynamic = 'force-dynamic';

export default async function PersonalOfficeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  if (!cookieStore.has(REFRESH_COOKIE)) redirect(ROUTES.SIGN_IN);

  return <PersonalOfficeGate>{children}</PersonalOfficeGate>;
}
