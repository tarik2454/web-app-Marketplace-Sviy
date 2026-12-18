'use client';

import { usePathname, useRouter } from 'next/navigation';

import { CheckMarkIcon } from '@/assets/icons';
import { ArrowLink } from '@/components/ui/Buttons/ArrowButton';
import OrangeButton from '@/components/ui/Buttons/OrangeButton';
import { ROUTES } from '@/constants/routes';
import { useAppSelector } from '@/hooks/useAppStore';
import { selectAuth } from '@/stores/auth/authSlice';

const AUTH_SUCCESS_CONTENT = {
  signin: {
    action: 'До каталогу',
    href: ROUTES.CATALOGUE,
    heading: 'Авторизація',
  },
  signup: {
    action: 'До сторінки авторизації',
    href: ROUTES.SIGN_IN,
    heading: 'Реєстрація',
  },
};

export default function AuthSuccessMessage() {
  const pathname = usePathname();
  const router = useRouter();
  const { email } = useAppSelector(selectAuth);

  const isSignIn = pathname === ROUTES.SIGN_IN;
  const content = AUTH_SUCCESS_CONTENT[isSignIn ? 'signin' : 'signup'];

  const handleOrangeButtonClick = () => {
    router.push(content.href);
  };

  return (
    <>
      <h2 className="text-center font-['Lato'] text-xl font-normal leading-loose text-stone-900 md:text-2xl">
        {`${content.heading} ${email} пройшла успішно`}
      </h2>

      <div className="flex justify-center py-10">
        <CheckMarkIcon className="fill-blue-700" />
      </div>

      <div className="flex items-start justify-center gap-3">
        <div className="text-white">
          <OrangeButton onClick={handleOrangeButtonClick}>
            <span className="text-nowrap">{content.action}</span>
          </OrangeButton>
        </div>

        {isSignIn && (
          <ArrowLink href={ROUTES.PROFILE}>
            <span className="text-nowrap">До профілю</span>
          </ArrowLink>
        )}
      </div>
    </>
  );
}
