import type { ReactNode } from 'react';

import Breadcrumbs from '@/components/common/Breadcrumbs';
import Container from '@/components/common/Container';
import ColorSpot from '@/components/ui/ColorSpot';
import PageTitle from '@/components/ui/PageTitle';

type TPageWrapperProps = {
  children: ReactNode;
  title?: string;
  breadcrumbClassName?: string;
  breadcrumbCurrentPage?: string;
  titleClassName?: string;
  showIntro?: boolean;
  showColorSpot?: boolean;
};

export default function PageWrapper({
  children,
  title,
  breadcrumbClassName,
  breadcrumbCurrentPage,
  titleClassName,
  showIntro = true,
  showColorSpot = true,
}: TPageWrapperProps) {
  return (
    <div className="pt-[calc(var(--header-height)+16px)] md:pt-[calc(var(--header-height)+40px)]">
      {showIntro && (
        <>
          {showColorSpot && <ColorSpot />}
          <Breadcrumbs
            containerClasses={breadcrumbClassName}
            currentPageTitle={breadcrumbCurrentPage}
          />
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
