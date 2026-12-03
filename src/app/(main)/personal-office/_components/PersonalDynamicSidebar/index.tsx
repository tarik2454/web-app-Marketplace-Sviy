'use client';

import { Fragment, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { logoutThunk } from '@/stores/auth/operations';
import { getFailureMessage } from '@/types/auth';
import { useAppDispatch } from '@/hooks/useAppStore';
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

const sections = [
  { path: 'profile', title: 'Профіль', Icon: UserIcon, row: 'xl:row-start-1' },
  { path: 'my-purchases', title: 'Мої замовлення', Icon: CartIcon, row: 'xl:row-start-2' },
  { path: 'my-ads', title: 'Мої оголошення', Icon: MegaphoneIcon, row: 'xl:row-start-3' },
  { path: 'my-sales', title: 'Мої продажі', Icon: PriceTagIcon, row: 'xl:row-start-4' },
  { path: 'selected', title: 'Обране', Icon: HeartIcon, row: 'xl:row-start-5' },
  { path: 'reviews', title: 'Відгуки', Icon: MessageIcon, row: 'xl:row-start-6' },
] as const;

const itemClass = 'group relative flex w-full cursor-pointer items-center gap-5 px-4 py-4 text-xl hover:bg-blue-200 hover:text-blue-700 xl:col-start-1 xl:z-10';

export default function PersonalDynamicSidebar({ children }: { children: ReactNode }) {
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
      router.replace('/signin');
    }
  }

  return (
    <Section className="pt-0 md:pt-0 xl:pt-0 pb-[80px] md:pb-[104px] xl:pb-[164px]">
      <Container>
        <div className="relative xl:grid xl:grid-cols-[minmax(220px,302px)_minmax(0,1fr)] xl:grid-rows-[repeat(7,max-content)] xl:items-start xl:gap-x-6 xl:before:pointer-events-none xl:before:absolute xl:before:left-0 xl:before:top-0 xl:before:z-0 xl:before:h-[448px] xl:before:w-[302px] xl:before:rounded-[20px] xl:before:bg-white xl:before:shadow-md xl:before:content-['']">
          {sections.map(({ path, title, Icon, row }) => {
            const href = '/personal-office/' + path;
            const active = pathname === href;
            const ChevronIcon = active ? ChevronUpIcon : ChevronDownIcon;
            return (
              <Fragment key={path}>
                <Link href={href} aria-current={active ? 'page' : undefined}
                  className={`${itemClass} ${row} ${path === 'profile' ? 'rounded-t-[20px]' : ''}${active ? ' bg-blue-200 text-blue-700' : ' xl:bg-white'}`}>
                  <Icon />
                  {title}
                  <span className="ml-auto xl:hidden" aria-hidden="true">
                    <ChevronIcon />
                  </span>
                </Link>
                {active && <div className="min-w-0 xl:col-start-2 xl:row-start-1 xl:row-span-7">{children}</div>}
              </Fragment>
            );
          })}
          <button type="button" className={`${itemClass} xl:row-start-7 rounded-b-lg xl:bg-white`} onClick={logout}>
            <LogOutIcon /> Вийти
          </button>
        </div>
      </Container>
    </Section>
  );
}
