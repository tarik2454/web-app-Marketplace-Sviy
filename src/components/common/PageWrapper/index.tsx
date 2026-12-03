import { twMerge } from 'tailwind-merge';
import type { ReactNode } from 'react';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import ColorSpot from '@/components/ui/ColorSpot';
import Container from '@/components/common/Container';
import PageTitle from '@/components/ui/PageTitle';

type PageWrapperProps = {
  children: ReactNode;
  title?: string;
  breadcrumbClassName?: string;
  breadcrumbCurrentPage?: string;
  titleClassName?: string;
  colorSpotClassName?: string;
  showIntro?: boolean;
};

export default function PageWrapper({
  children,
  title,
  breadcrumbClassName,
  breadcrumbCurrentPage,
  titleClassName,
  colorSpotClassName,
  showIntro = true,
}: PageWrapperProps) {
  return (
    <div className="relative pt-[var(--header-height)]">
      {showIntro && (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[2] overflow-clip">
            <ColorSpot cssSettings={twMerge(
              'size-[979px] -left-[380px] -top-[435px] blur-[400px] md:size-[729px] md:-left-[289px] md:-top-[329px] md:blur-[150px] xl:size-[979px] xl:-left-[380px] xl:-top-[435px] xl:blur-[400px]',
              colorSpotClassName
            )} />
          </div>
          <Breadcrumbs containerClasses={breadcrumbClassName} currentPageTitle={breadcrumbCurrentPage} />
        </>
      )}
      {title && (
        <Container>
          <PageTitle name={title} stylesPageTitle={titleClassName} />
        </Container>
      )}
      {children}
    </div>
  );
}
