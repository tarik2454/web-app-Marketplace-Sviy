'use client';

import { ArrowLink } from '@/components/ui/Buttons/ArrowButton';

export default function EmailConfirmation({ email }: { email: string }) {
  return (
    <>
      <h2 className="text-center text-blue-700 text-xl font-normal font-['Lato'] leading-loose pb-6 md:text-2xl">
        Перевірте ваш email
      </h2>
      <div className="flex justify-center pb-10">
        <span className="text-center text-neutral-800 text-base font-normal font-['Lato'] leading-relaxed text-nowrap xl:text-xl">
          якщо адреса зареєстрована, ми надішлемо код <br />
          для відновлення пароля на&nbsp;
          <span className="text-blue-700 text-base font-normal font-['Lato'] leading-relaxed">
            {email}
          </span>
        </span>
      </div>
      <div className="flex justify-center">
        <ArrowLink
          href={`/recover-password?email=${encodeURIComponent(email)}`}
        >
          <span className="text-nowrap">Встановити новий пароль</span>
        </ArrowLink>
      </div>
    </>
  );
}
