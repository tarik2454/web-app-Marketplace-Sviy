import { MouseEventHandler } from 'react';

import { CloseIcon } from '@/assets/icons';

export default function CloseButton({
  closeButtonClick,
  closeCatalogClick,
  closeForm,
}: {
  closeButtonClick?: MouseEventHandler<HTMLButtonElement>;
  closeCatalogClick?: MouseEventHandler<HTMLButtonElement>;
  closeForm?: MouseEventHandler<HTMLButtonElement>;
}) {
  const handleClick = (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    if (closeButtonClick) {
      closeButtonClick(event);
    }
    if (closeCatalogClick) {
      closeCatalogClick(event);
    }
    if (closeForm) {
      closeForm(event);
    }
  };

  return (
    <button
      type="button"
      aria-label="Закрити"
      className="flex p-2"
      onClick={handleClick}
    >
      <CloseIcon className="text-neutral-400" />
    </button>
  );
}
