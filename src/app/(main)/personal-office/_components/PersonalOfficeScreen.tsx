import type { ReactNode } from 'react';

import PageWrapper from '@/components/common/PageWrapper';
import PersonalDynamicSidebar from './PersonalDynamicSidebar';

type PersonalOfficeScreenProps = {
  title: string;
  breadcrumbClassName: string;
  titleClassName?: string;
  children: ReactNode;
  withSidebar?: boolean;
};

export function PersonalOfficeScreen({
  title,
  breadcrumbClassName,
  titleClassName,
  children,
  withSidebar = true,
}: PersonalOfficeScreenProps) {
  return (
    <PageWrapper
      title={title}
      breadcrumbClassName={breadcrumbClassName}
      titleClassName={titleClassName}
      colorSpotClassName="-left-[353px] -top-[168px] xl:-left-[353px] xl:-top-[168px]"
    >
      {withSidebar ? (
        <PersonalDynamicSidebar>{children}</PersonalDynamicSidebar>
      ) : children}
    </PageWrapper>
  );
}
