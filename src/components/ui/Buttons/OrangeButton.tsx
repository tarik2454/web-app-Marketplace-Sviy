'use client';

import type { ButtonHTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

type Props = Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type' | 'onClick' | 'disabled'> & {
  cssSettings?: string;
};

const OrangeButton = ({
  children,
  cssSettings,
  type = 'button',
  onClick,
  disabled = false,
}: Props) => {
  return (
    <button
      type={type}
      className={twMerge(
        `custom-box-shadow flex items-center justify-center rounded-default px-8 py-2.5 text-sm font-medium leading-[18px] text-white transition-colors md:py-3 md:text-base md:font-normal`,
        disabled
          ? 'bg-gray-300 cursor-not-allowed'
          : 'bg-primary-action from-amber-500 from-[5%] to-orange-300 to-[95%] hover:from-amber-500 hover:to-amber-500 active:from-orange-300 active:to-orange-300',
        cssSettings
      )}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default OrangeButton;
