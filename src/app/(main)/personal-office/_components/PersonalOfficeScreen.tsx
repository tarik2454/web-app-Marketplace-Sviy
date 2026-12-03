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
    >
      {withSidebar ? (
        <PersonalDynamicSidebar>{children}</PersonalDynamicSidebar>
      ) : children}
    </PageWrapper>
  );
}
