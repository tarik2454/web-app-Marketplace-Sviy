import { MenuIcon } from '@/assets/icons';
import { MouseEventHandler } from "react";

export default function HamburgerButton ({ hamburgerClick }: { hamburgerClick: MouseEventHandler<HTMLButtonElement> }) {
  return (
    <button type="button" aria-label="Відкрити меню" className="md:hidden" onClick={hamburgerClick}>
      <MenuIcon />
    </button>
  )
}