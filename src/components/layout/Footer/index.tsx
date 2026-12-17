'use client';

import Contacts from '@/components/common/Contacts';
import Container from '@/components/common/Container';
import Logo from '@/components/common/Logo';

export default function Footer() {
  return (
    <footer className="site-chrome bg-blue-200">
      <Container>
        <div className="flex min-h-[324px] flex-col gap-7 pb-6 pt-5 md:min-h-[152px] md:gap-4 md:pb-5 md:pt-8 xl:min-h-[182px] xl:pb-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 max-w-[140px] md:max-w-none xl:p-2">
              <Logo placement="footer" />
            </div>

            <Contacts
              stylesContactsWrapper="w-[161px] shrink-0 md:w-auto"
              stylesContactsUl="flex-col md:grid md:grid-cols-3 md:grid-flow-col md:gap-x-4 md:gap-y-5 xl:gap-x-6"
              stylesContactsLi="md:min-w-[164px] xl:min-w-[237px]"
            />
          </div>

          <p className="text-xs/[1.4] md:text-sm/[1.4] xl:text-base">
            @2024 Developed by Dream Team Software Solutions
          </p>
        </div>
      </Container>
    </footer>
  );
}
