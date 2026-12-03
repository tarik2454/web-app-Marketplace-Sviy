'use client';

import { usePathname, useRouter } from 'next/navigation';

import { useAppSelector } from '@/hooks/useAppStore';
import { selectAuth } from '@/stores/auth/authSlice';

import { ArrowLink } from '@/components/ui/Buttons/ArrowButton';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import { CheckMarkIcon } from '@/assets/icons';

export default function AuthSuccessMessage() {
  const pathname = usePathname();
  const router = useRouter();
  const { email } = useAppSelector(selectAuth);

  const signinPage = '/signin';
  const personalOfficePage = '/personal-office/profile';

  const handleOrangeButtonClick = () => {
    router.push(pathname === signinPage ? '/catalogue' : '/signin');
  };

  return (
    <>
      <h2 className="text-center text-stone-900 text-xl font-normal font-['Lato'] leading-loose md:text-2xl">
        {pathname === signinPage
          ? `Авторизація ${email} пройшла успішно`
          : `Реєстрація ${email} пройшла успішно`}
      </h2>

      <div className="flex justify-center py-10">
        <CheckMarkIcon className="fill-blue-700" />
      </div>

      <div className="flex justify-center items-start gap-3">
        <div className="text-white">
          <OrangeButton onClick={handleOrangeButtonClick}>
            {pathname === signinPage ? (
              <span className="text-nowrap">До каталогу</span>
            ) : (
              <span className="text-nowrap">До сторінки авторизації</span>
            )}
          </OrangeButton>
        </div>

        {pathname === signinPage ? (
          <ArrowLink href={personalOfficePage}>
            <span className="text-nowrap">До профілю</span>
          </ArrowLink>
        ) : null}
      </div>
    </>
  );
}
