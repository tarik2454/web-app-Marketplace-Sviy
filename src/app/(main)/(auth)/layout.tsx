import PageWrapper from '@/components/common/PageWrapper';

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <PageWrapper>{children}</PageWrapper>;
}
