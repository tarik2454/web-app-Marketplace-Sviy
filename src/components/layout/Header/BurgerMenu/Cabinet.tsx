import { Dispatch, SetStateAction } from 'react';

import { useRouter } from 'next/navigation';

import { UserIcon } from '@/assets/icons';
import { useAppSelector } from '@/hooks/useAppStore';
import { selectAuth } from '@/stores/auth/authSlice';

type TProps = {
  setDisplayMenu?: Dispatch<SetStateAction<string>>;
};

export default function Cabinet({ setDisplayMenu }: TProps) {
  const { full_name, isLoggedIn } = useAppSelector(selectAuth);

  const router = useRouter();

  const personalOfficePage = '/personal-office/profile';
  const signinPage = '/signin';
  const signupPage = '/signup';

  const signupClick = () => {
    setDisplayMenu?.('hidden');
    router.push(signupPage);
  };

  const signinClick = () => {
    setDisplayMenu?.('hidden');
    router.push(signinPage);
  };

  const handleCloseBurgerMenu = () => {
    if (setDisplayMenu) {
      setDisplayMenu('hidden');
    }
    router.push(personalOfficePage);
  };

  return (
    <div className="flex min-h-[58px] items-center gap-4">
      <div className="grid size-[58px] shrink-0 place-items-center rounded-full bg-blue-200">
        <UserIcon width={32} height={32} />
      </div>
      <div>
        <div className="flex gap-4">
          {isLoggedIn && (
            <button className="text-orange-500" onClick={handleCloseBurgerMenu}>
              {full_name}
            </button>
          )}
          {!isLoggedIn && (
            <>
              <button onClick={signinClick}>Вхід</button>
              <p>|</p>
              <button onClick={signupClick}>Реєстрація</button>
            </>
          )}
        </div>
        <p className="mt-2 text-xs leading-[1.6]">
          Зареєструйся для розширених можливостей
        </p>
      </div>
    </div>
  );
}
