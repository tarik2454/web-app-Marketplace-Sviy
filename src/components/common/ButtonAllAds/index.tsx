import { ReactNode } from 'react';

import Link from 'next/link';

import { ROUTES } from '@/constants/routes';

export default function ButtonAllAds({
  children,
  pageLink = ROUTES.HOME,
}: {
  children?: ReactNode;
  pageLink?: string;
}) {
  const position = children
    ? 'sm:top-[-70px] md:top-[-85px] xl:top-[-139px]'
    : 'sm:top-[-68px] md:top-[-79px] xl:top-[-129px]';

  return (
    <div
      className={`absolute z-0 flex items-center gap-3 xl:gap-5 ${position} right-0`}
    >
      {pageLink && (
        <Link
          href={pageLink}
          className="text-sm leading-[22.4px] text-blue-700 md:text-xl md:leading-8"
        >
          Всі оголошення
        </Link>
      )}
      {children}
    </div>
  );
}
