import { Dispatch, SetStateAction } from 'react';

import Link from 'next/link';

import { ROUTES } from '@/constants/routes';

import SocialNetworks from './SocialNetworks';

export default function Contacts({
  setDisplayMenu,
  stylesContactsWrapper = '',
  stylesContactsUl = '',
  stylesContactsLi = '',
}: {
  setDisplayMenu?: Dispatch<SetStateAction<string>>;
  stylesContactsWrapper?: string;
  stylesContactsUl?: string;
  stylesContactsLi?: string;
}) {
  const handleSetDisplayMenu = () => {
    if (setDisplayMenu) {
      setDisplayMenu('hidden');
    }
  };

  return (
    <div className={stylesContactsWrapper}>
      <div className={`flex gap-4 ${stylesContactsUl}`}>
        <div className={`md:col-start-1 md:col-end-2 ${stylesContactsLi}`}>
          <Link
            className="block md:text-sm/[1.4] xl:text-xl"
            href={ROUTES.ABOUT_US}
            onClick={handleSetDisplayMenu}
          >
            Про нас
          </Link>
        </div>
        <div className={`md:col-start-1 md:col-end-2 ${stylesContactsLi}`}>
          <Link
            className="block md:text-sm/[1.4] xl:text-xl"
            href={ROUTES.DELIVERY}
            onClick={handleSetDisplayMenu}
          >
            Доставка та оплата
          </Link>
        </div>
        <div className={`md:col-start-2 md:col-end-3 ${stylesContactsLi}`}>
          <Link
            className="block md:text-sm/[1.4] xl:text-xl"
            href={ROUTES.QUESTIONS_ANSWERS}
            onClick={handleSetDisplayMenu}
          >
            Питання та відповіді
          </Link>
        </div>
        <div className={`md:col-start-2 md:col-end-3 ${stylesContactsLi}`}>
          <Link
            className="block md:text-sm/[1.4] xl:text-xl"
            href={ROUTES.MARKETING}
            onClick={handleSetDisplayMenu}
          >
            Реклама на сайті
          </Link>
        </div>
        <div className={`md:col-start-3 md:col-end-4 ${stylesContactsLi}`}>
          <Link
            className="block md:text-sm/[1.4] xl:text-xl"
            href={ROUTES.CONTACTS}
            onClick={handleSetDisplayMenu}
          >
            Контакти
          </Link>
        </div>
        <div
          className={`md:col-start-3 md:col-end-4 ${stylesContactsLi}`}
          onClick={handleSetDisplayMenu}
        >
          <SocialNetworks styles="md:gap-4 xl:gap-6" />
        </div>
      </div>
    </div>
  );
}
