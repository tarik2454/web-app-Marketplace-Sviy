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
  { path: 'profile', title: 'Профіль', Icon: UserIcon },
  { path: 'my-purchases', title: 'Мої замовлення', Icon: CartIcon },
  { path: 'my-ads', title: 'Мої оголошення', Icon: MegaphoneIcon },
  { path: 'my-sales', title: 'Мої продажі', Icon: PriceTagIcon },
  { path: 'selected', title: 'Обране', Icon: HeartIcon },
  { path: 'reviews', title: 'Відгуки', Icon: MessageIcon },
] as const;

const itemClass = 'flex w-full items-center gap-5 px-4 py-5 text-xl hover:bg-blue-200 xl:col-start-1';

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
        <div className="xl:grid xl:grid-cols-[minmax(220px,302px)_minmax(0,1fr)] xl:grid-rows-[repeat(6,max-content)_1fr] xl:items-start xl:gap-x-6">
          {sections.map(({ path, title, Icon }) => {
            const href = '/personal-office/' + path;
            const active = pathname === href;
            const ChevronIcon = active ? ChevronUpIcon : ChevronDownIcon;
            return (
              <Fragment key={path}>
                <Link href={href} aria-current={active ? 'page' : undefined}
                  className={itemClass + (active ? ' bg-blue-200 text-blue-700' : ' xl:bg-white')}>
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
          <button type="button" className={itemClass + ' rounded-b-default xl:bg-white'} onClick={logout}>
            <LogOutIcon /> Вийти
          </button>
        </div>
      </Container>
    </Section>
  );
}
