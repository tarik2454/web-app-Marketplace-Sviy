'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { ArrowUpRightIcon } from '@/assets/icons';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import { ROUTES } from '@/constants/routes';

export default function ButtonBlock() {
  const router = useRouter();

  return (
    <div className="flex flex-wrap items-center gap-4">
      <OrangeButton
        onClick={() => router.push(ROUTES.CATALOGUE)}
        cssSettings="max-w-[155px]"
      >
        До каталогу
      </OrangeButton>
      <Link
        href={ROUTES.MY_PURCHASES}
        className="flex items-center gap-3 text-blue-700 underline"
      >
        Мої покупки
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-700 text-white">
          <ArrowUpRightIcon />
        </span>
      </Link>
    </div>
  );
}
