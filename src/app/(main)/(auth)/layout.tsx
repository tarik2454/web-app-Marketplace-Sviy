import Link from 'next/link';

import { CloseIcon } from '@/assets/icons';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import ColorSpot from '@/components/ui/ColorSpot';
import { ROUTES } from '@/constants/routes';

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="auth-screen relative min-h-dvh px-4 md:min-h-0 md:px-0 md:pt-[calc(var(--header-height)+40px)]">
      <Link
        href={ROUTES.HOME}
        aria-label="Закрити форму та повернутися на головну"
        className="absolute right-4 top-5 grid size-10 place-items-center text-neutral-500 hover:text-neutral-800 md:hidden"
      >
        <CloseIcon />
      </Link>
      <div className="hidden md:block">
        <ColorSpot />
        <Breadcrumbs />
      </div>
      {children}
    </div>
  );
}
