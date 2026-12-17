import type { ReactNode } from 'react';

import PageWrapper from '@/components/common/PageWrapper';

import PersonalDynamicSidebar from './PersonalDynamicSidebar';

type TPersonalOfficeScreenProps = {
  title: string;
  breadcrumbClassName?: string;
  titleClassName?: string;
  children: ReactNode;
  withSidebar?: boolean;
};

export function PersonalOfficeScreen({
  title,
  breadcrumbClassName = 'mb-11 md:mb-[38px] xl:mb-[98px]',
  titleClassName,
  children,
  withSidebar = true,
}: TPersonalOfficeScreenProps) {
  return (
    <PageWrapper
      title={title}
      breadcrumbClassName={breadcrumbClassName}
      titleClassName={titleClassName}
    >
      {withSidebar ? (
        <PersonalDynamicSidebar>{children}</PersonalDynamicSidebar>
      ) : (
        children
      )}
    </PageWrapper>
  );
}
