'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { breadcrumbTitles } from './breadcrumb-titles';
import { ChevronRightIcon } from '@/assets/icons';
import Container from '@/components/common/Container';
import { twMerge } from 'tailwind-merge';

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
    <span className="flex items-center justify-center w-[18px] h-[18px]">
      <ChevronRightIcon width={18} height={18} />
    </span>
  ),
  containerClasses,
  linkClasses,
  activeClasses,
}: TBreadCrumbProps) => {
  const segments = usePathname().split('/').filter(Boolean);
  const items = segments.flatMap((segment, index) => {
    const title = breadcrumbTitles[segment];
    if (!title) return [];
    const path = '/' + segments.slice(0, index + 1).join('/');
    const href = path === '/personal-office' ? '/personal-office/profile' : path;
    return [{ path, href, title }];
  });

  return (
    <Container>
      <nav aria-label="Навігаційний шлях">
        <ol className={twMerge('mt-5 flex flex-wrap items-center gap-x-1 text-sm leading-5 md:mt-10 md:text-base', containerClasses)}>
          <li className={linkClasses}><Link href="/" className="hover:underline">Головна</Link></li>
          {items.map(({ path, href, title }, index) => (
            <li key={path} className={twMerge('flex items-center gap-1', linkClasses)}>
              <span aria-hidden="true">{separator}</span>
              {index === items.length - 1 && !currentPageTitle ? (
                <span aria-current="page" className={twMerge('text-blue-700', activeClasses)}>{title}</span>
              ) : (
                <Link href={href} className="hover:underline">{title}</Link>
              )}
            </li>
          ))}
          {currentPageTitle && (
            <li className={twMerge('flex items-center gap-1', linkClasses)}>
              <span aria-hidden="true">{separator}</span>
              <span aria-current="page" className={twMerge('text-blue-700', activeClasses)}>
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
