'use client';

import { ArrowLink } from '@/components/ui/Buttons/ArrowButton';
import { ROUTES } from '@/constants/routes';

export default function PasswordChanged() {
  return (
    <div>
      <h2 className="pb-6 text-center font-['Lato'] text-2xl font-normal leading-[38.40px] text-blue-700">
        Ваш пароль змінено
      </h2>
      <div className="pb-10 text-center">
        <span className="text-nowrap">
          Використовуйте новий пароль для входу
        </span>
      </div>
      <div className="flex justify-center">
        <ArrowLink href={ROUTES.SIGN_IN}>
          <span>Увійти</span>
        </ArrowLink>
      </div>
    </div>
  );
}
