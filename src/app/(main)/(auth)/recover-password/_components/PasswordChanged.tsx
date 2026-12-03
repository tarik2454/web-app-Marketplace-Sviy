'use client';

import { ArrowLink } from '@/components/ui/Buttons/ArrowButton';

export default function PasswordChanged() {
  return (
    <div>
      <h2 className="text-center text-blue-700 text-2xl font-normal font-['Lato'] leading-[38.40px] pb-6">
        Ваш пароль змінено
      </h2>
      <div className="text-center pb-10">
        <span className="text-nowrap">
          Використовуйте новий пароль для входу
        </span>
      </div>
      <div className="flex justify-center">
        <ArrowLink href="/signin">
          <span>Увійти</span>
        </ArrowLink>
      </div>
    </div>
  );
}
