'use client';

import Logo from '@/components/common/Logo';
import Container from '@/components/common/Container';

import Contacts from '@/components/common/Contacts';

export default function Footer() {

  return (
    <footer className="bg-blue-200">
      <Container>
        <div className="pt-5 pb-[25px] md:pt-[32px] md:pb-5 xl:pb-6">
          <div className="flex justify-between">
            <Logo placement="footer" />

            <Contacts
              stylesContactsWrapper="mb-7 w-[47%] md:mb-5 md:w-auto xl:mb-4"
              stylesContactsUl="flex-col md:grid md:grid-flow-col md:grid-cols-3 md:gap-x-4 md:gap-y-4 xl:gap-x-6 xl:gap-y-5"
              stylesContactsLi="md:min-w-[164px] xl:min-w-[237px]"
            />
          </div>

          <p className="text-xs md:text-sm leading-[1.4] md:leading-[1.4] xl:text-base">
            @2024 Developed by Dream Team Software Solutions
          </p>
        </div>
      </Container>
    </footer>
  );
}
