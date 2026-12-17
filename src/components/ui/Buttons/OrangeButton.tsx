'use client';

import type { ButtonHTMLAttributes } from 'react';

import { twMerge } from 'tailwind-merge';

type TProps = Pick<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'type' | 'onClick' | 'disabled'
> & {
  cssSettings?: string;
};

const OrangeButton = ({
  children,
  cssSettings,
  type = 'button',
  onClick,
  disabled = false,
}: TProps) => {
  return (
    <button
      type={type}
      className={twMerge(
        'flex items-center justify-center rounded-default px-8 py-[9px] text-sm/[20px] text-white shadow transition-colors md:py-3 md:text-base xl:py-4',
        disabled
          ? 'cursor-not-allowed bg-gray-300'
          : 'bg-gradient-to-r from-amber-500 to-orange-300 hover:from-amber-500 hover:to-amber-500 active:from-orange-300 active:to-orange-300',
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
