import { MouseEventHandler } from 'react';

import { MenuIcon } from '@/assets/icons';

export default function HamburgerButton({
  hamburgerClick,
}: {
  hamburgerClick: MouseEventHandler<HTMLButtonElement>;
}) {
  return (
    <button
      type="button"
      aria-label="Відкрити меню"
      className="translate-y-1 justify-self-start md:hidden"
      onClick={hamburgerClick}
    >
      <MenuIcon />
    </button>
  );
}
