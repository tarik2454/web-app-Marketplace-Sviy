'use client';

import { ArrowLink } from '@/components/ui/Buttons/ArrowButton';
import { ROUTES } from '@/constants/routes';

export default function EmailConfirmation({ email }: { email: string }) {
  return (
    <>
      <h2 className="pb-6 text-center font-['Lato'] text-xl font-normal leading-loose text-blue-700 md:text-2xl">
        Перевірте ваш email
      </h2>
      <div className="flex justify-center pb-10">
        <span className="text-nowrap text-center font-['Lato'] text-base font-normal leading-relaxed text-neutral-800 xl:text-xl">
          якщо адреса зареєстрована, ми надішлемо код <br />
          для відновлення пароля на&nbsp;
          <span className="font-['Lato'] text-base font-normal leading-relaxed text-blue-700">
            {email}
          </span>
        </span>
      </div>
      <div className="flex justify-center">
        <ArrowLink
          href={`${ROUTES.RECOVER_PASSWORD}?email=${encodeURIComponent(email)}`}
        >
          <span className="text-nowrap">Встановити новий пароль</span>
        </ArrowLink>
      </div>
    </>
  );
}
