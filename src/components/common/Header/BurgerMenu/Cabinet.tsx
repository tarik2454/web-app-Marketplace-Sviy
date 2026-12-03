import { selectAuth } from '@/stores/auth/authSlice';
import { useAppSelector } from '@/hooks/useAppStore';
import { UserIcon } from '@/assets/icons';
import { useRouter } from 'next/navigation';
import { Dispatch, MouseEventHandler, SetStateAction } from 'react';

type Props = {
  setDisplayMenu?: Dispatch<SetStateAction<string>>;
};

export default function Cabinet({ setDisplayMenu }: Props) {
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
    <div className="flex gap-4 mb-[124px]">
      <div className="p-4 bg-blue-200 border-2 rounded-circle border-transparent">
        <UserIcon width={32} height={32} />
      </div>
      <div>
        <div className="flex gap-4">
          {isLoggedIn ? (
            <button className="text-orange-500" onClick={handleCloseBurgerMenu}>
              {full_name}
            </button>
          ) : (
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
