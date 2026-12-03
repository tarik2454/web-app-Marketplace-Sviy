import Link from 'next/link';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { ArrowUpRightIcon } from '@/assets/icons';

const baseClassName = 'text-general px-[18px] py-3 flex gap-3 rounded-full group hover:bg-blue-200 active:bg-blue-700 active:text-white transition-all';

function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex justify-center items-center text-white bg-blue-700 rounded-full w-7 h-7 group-hover:rotate-[50deg] group-active:bg-white group-active:text-blue-700 transition-all xl:w-[34px] xl:h-[34px] ${className}`}>
      <ArrowUpRightIcon />
    </span>
  );
}

type ArrowButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'className'> & {
  cssSettings?: string;
  svgCssSettings?: string;
};

export default function ArrowButton({
  type = 'button',
  cssSettings = '',
  svgCssSettings,
  children,
  ...buttonProps
}: ArrowButtonProps) {
  return (
    <button className={`${baseClassName} ${cssSettings}`} type={type} {...buttonProps}>
      {children}
      <ArrowIcon className={svgCssSettings} />
    </button>
  );
}

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={baseClassName}>
      {children}
      <ArrowIcon />
    </Link>
  );
}
