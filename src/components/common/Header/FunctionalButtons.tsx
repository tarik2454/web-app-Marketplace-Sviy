'use client';

import { CartIcon, HeartIcon, SearchIcon, UserIcon } from '@/assets/icons';
import { Dispatch, MouseEventHandler, SetStateAction } from 'react';
import { useRouter } from 'next/navigation';

import { selectAuth } from '@/stores/auth/authSlice';

import Counter from './Counter';
import { useAppSelector } from '@/hooks/useAppStore';
import { useBuyer } from '@/providers/BuyerProvider';

type Props = {
  toggleSearchVisibility: MouseEventHandler<HTMLButtonElement>;
  openModal: () => void;
  setShowCatalog: Dispatch<SetStateAction<boolean>>;
  setShowSearch: Dispatch<SetStateAction<boolean>>;
};

export default function FunctionalButtons({
  toggleSearchVisibility,
  openModal,
  setShowCatalog,
  setShowSearch,
}: Props) {
  const { isLoggedIn } = useAppSelector(selectAuth);
  const { itemCount, favoriteIds } = useBuyer();

  const router = useRouter();

  const signinPage = '/signin';
  const favoritesPage = '/favorites';
  const personalOfficePage = '/personal-office/profile';

  const handleUserClick = () => {
    setShowCatalog(false);
    setShowSearch(false);

    if (isLoggedIn) {
      router.push(personalOfficePage);
    } else {
      router.push(signinPage);
    }
  };

  const handleFavoritesClick = () => {
    setShowCatalog(false);
    setShowSearch(false);
    router.push(favoritesPage);
  };

  return (
    <>
      <div className="flex translate-y-1 gap-4 md:translate-y-0 md:gap-8">
        <button
          aria-label="Пошук товарів"
          onClick={toggleSearchVisibility}
          className="grid size-9 place-items-center text-blue-700 md:size-7 hover:text-neutral-800 active:text-neutral-400"
        >
          <SearchIcon />
        </button>

        <button
          aria-label={isLoggedIn ? "Особистий кабінет" : "Увійти"}
          onClick={handleUserClick}
          className={`hidden size-7 place-items-center md:grid hover:text-neutral-800 active:text-neutral-400
            ${isLoggedIn ? 'text-orange-500' : 'text-blue-700'}`}
        >
          <UserIcon />
        </button>

        <button
          onClick={handleFavoritesClick}
          aria-label={`Обране, товарів: ${favoriteIds.length}`}
          className="relative hidden size-7 place-items-center md:grid text-blue-700 hover:text-neutral-800 active:text-neutral-400"
        >
          <Counter count={favoriteIds.length} />
          <HeartIcon width={28} height={28} />
        </button>

        <button
          onClick={openModal}
          aria-label={`Кошик, товарів: ${itemCount}`}
          className="relative grid size-9 place-items-center text-blue-700 md:size-7 hover:text-neutral-800 active:text-neutral-400"
        >
          <Counter count={itemCount} />
          <CartIcon width={28} height={28} />
        </button>
      </div>
    </>
  );
}
