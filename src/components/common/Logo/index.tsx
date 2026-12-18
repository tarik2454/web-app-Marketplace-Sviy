import Image from 'next/image';
import Link from 'next/link';

import logo from '@/assets/images/logo/sviy-logo.svg?url';
import { ROUTES } from '@/constants/routes';

const LOGO_SIZES = {
  header: 'h-[30px] w-[84px] md:h-[45px] md:w-[130px]',
  footer:
    'h-[52px] w-[140px] md:h-[45px] md:w-[130px] xl:h-[52px] xl:w-[150px]',
};

export default function Logo({
  placement,
}: {
  placement: 'header' | 'footer';
}) {
  return (
    <Link href={ROUTES.HOME}>
      <Image
        src={logo}
        alt="Свій — на головну"
        width={130}
        height={45}
        className={`object-contain ${LOGO_SIZES[placement]}`}
        unoptimized
      />
    </Link>
  );
}
