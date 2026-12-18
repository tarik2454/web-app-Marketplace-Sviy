'use client';
import type { ReactNode } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { twMerge } from 'tailwind-merge';

import { ChevronRightIcon } from '@/assets/icons';
import Container from '@/components/common/Container';
import { ROUTES } from '@/constants/routes';

import { breadcrumbTitles } from './breadcrumb-titles';

type TBreadCrumbProps = {
  currentPageTitle?: string;
  separator?: ReactNode;
  containerClasses?: string;
  linkClasses?: string;
  activeClasses?: string;
};

const Breadcrumbs = ({
  currentPageTitle,
  separator = (
    <span className="flex size-4 items-center justify-center text-neutral-500 md:size-[18px]">
      <ChevronRightIcon className="size-full [&_path]:stroke-[2.67]" />
    </span>
  ),
  containerClasses,
  linkClasses,
  activeClasses,
}: TBreadCrumbProps) => {
  const segments = usePathname().split('/').filter(Boolean);
  const items = segments.flatMap((_, index) => {
    const path = '/' + segments.slice(0, index + 1).join('/');
    const title = breadcrumbTitles[path];
    if (!title) return [];
    const href = path === ROUTES.PERSONAL_OFFICE ? ROUTES.PROFILE : path;
    return [{ path, href, title }];
  });

  return (
    <Container>
      <nav aria-label="Навігаційний шлях">
        <ol
          className={twMerge(
            'flex flex-wrap items-center gap-y-1 text-[14px]/5 md:text-base',
            containerClasses
          )}
        >
          <li className={linkClasses}>
            <Link href={ROUTES.HOME} className="hover:underline">
              Головна
            </Link>
          </li>
          {items.map(({ path, href, title }, index) => (
            <li
              key={path}
              className={twMerge(
                'flex items-center last:min-w-0 last:flex-1',
                linkClasses
              )}
            >
              <span aria-hidden="true">{separator}</span>
              {index === items.length - 1 && !currentPageTitle ? (
                <span
                  aria-current="page"
                  className={twMerge('truncate text-blue-700', activeClasses)}
                >
                  {title}
                </span>
              ) : (
                <Link href={href} className="hover:underline">
                  {title}
                </Link>
              )}
            </li>
          ))}
          {currentPageTitle && (
            <li
              className={twMerge(
                'flex min-w-0 flex-1 items-center',
                linkClasses
              )}
            >
              <span aria-hidden="true">{separator}</span>
              <span
                aria-current="page"
                className={twMerge('truncate text-blue-700', activeClasses)}
              >
                {currentPageTitle}
              </span>
            </li>
          )}
        </ol>
      </nav>
    </Container>
  );
};

export default Breadcrumbs;
