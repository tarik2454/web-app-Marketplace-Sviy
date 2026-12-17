import RecoverPasswordForm from './_components/RecoverPasswordForm';

export default async function RecoverPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const { email: emailParam } = await searchParams;
  const initialEmail = Array.isArray(emailParam)
    ? (emailParam[0] ?? '')
    : (emailParam ?? '');

  return <RecoverPasswordForm initialEmail={initialEmail} />;
}
