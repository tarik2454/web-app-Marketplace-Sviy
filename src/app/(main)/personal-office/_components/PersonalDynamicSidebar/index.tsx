'use client';

import { Fragment, type ReactNode } from 'react';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { toast } from 'react-toastify';

import {
  CartIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  HeartIcon,
  LogOutIcon,
  MegaphoneIcon,
  MessageIcon,
  PriceTagIcon,
  UserIcon,
} from '@/assets/icons';
import Container from '@/components/common/Container';
import Section from '@/components/common/Section';
import { ROUTES } from '@/constants/routes';
import { useAppDispatch } from '@/hooks/useAppStore';
import { logoutThunk } from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';

const sections = [
  {
    href: ROUTES.PROFILE,
    title: 'Профіль',
    Icon: UserIcon,
    row: 'xl:row-start-1',
  },
  {
    href: ROUTES.MY_PURCHASES,
    title: 'Мої замовлення',
    Icon: CartIcon,
    row: 'xl:row-start-2',
  },
  {
    href: ROUTES.MY_ADS,
    title: 'Мої оголошення',
    Icon: MegaphoneIcon,
    row: 'xl:row-start-3',
  },
  {
    href: ROUTES.MY_SALES,
    title: 'Мої продажі',
    Icon: PriceTagIcon,
    row: 'xl:row-start-4',
  },
  {
    href: ROUTES.SELECTED,
    title: 'Обране',
    Icon: HeartIcon,
    row: 'xl:row-start-5',
  },
  {
    href: ROUTES.REVIEWS,
    title: 'Відгуки',
    Icon: MessageIcon,
    row: 'xl:row-start-6',
  },
] as const;

const itemClass =
  'group relative flex min-h-[72px] w-full cursor-pointer items-center gap-5 px-4 py-4 text-xl hover:bg-blue-200 hover:text-blue-700 xl:col-start-1 xl:z-10';

export default function PersonalDynamicSidebar({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();

  async function logout() {
    try {
      await dispatch(logoutThunk()).unwrap();
      toast.success('Ви вийшли зі свого облікового запису');
    } catch (error) {
      toast.error(getFailureMessage(error));
    } finally {
      router.replace(ROUTES.SIGN_IN);
    }
  }

  return (
    <Section className="pb-[80px] pt-0 md:pb-[104px] md:pt-0 xl:pb-[164px] xl:pt-0">
      <Container>
        <div className="relative xl:grid xl:grid-cols-[302px_minmax(0,1fr)] xl:grid-rows-[repeat(7,max-content)] xl:items-start xl:gap-x-6 xl:before:pointer-events-none xl:before:absolute xl:before:left-0 xl:before:top-0 xl:before:z-0 xl:before:h-[504px] xl:before:w-[302px] xl:before:rounded-default xl:before:bg-white xl:before:shadow-default xl:before:content-['']">
          {sections.map(({ href, title, Icon, row }) => {
            const active = pathname === href;
            const ChevronIcon = active ? ChevronUpIcon : ChevronDownIcon;
            return (
              <Fragment key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`${itemClass} ${row} ${href === ROUTES.PROFILE ? 'rounded-t-[20px]' : ''} ${active ? 'bg-blue-200 text-blue-700' : 'xl:bg-white'}`}
                >
                  <Icon />
                  {title}
                  <span className="ml-auto xl:hidden" aria-hidden="true">
                    <ChevronIcon />
                  </span>
                </Link>
                {active && (
                  <div className="min-w-0 xl:col-start-2 xl:row-span-7 xl:row-start-1">
                    {children}
                  </div>
                )}
              </Fragment>
            );
          })}
          <button
            type="button"
            className={`${itemClass} rounded-b-lg xl:row-start-7 xl:bg-white`}
            onClick={logout}
          >
            <LogOutIcon /> Вийти
          </button>
        </div>
      </Container>
    </Section>
  );
}
