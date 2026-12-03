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
}: PageWrapperProps) {
  return (
    <div className="pt-[81px] md:pt-[113px]">
      {showIntro && (
        <>
          {showColorSpot && <ColorSpot />}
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
