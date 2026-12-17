'use client';

import { Dispatch, MouseEventHandler, SetStateAction, useState } from 'react';

import { twMerge } from 'tailwind-merge';

import Contacts from '@/components/common/Contacts';
import Container from '@/components/common/Container';
import CloseButton from '@/components/ui/Buttons/CloseButton';
import type { TCatalogCategory } from '@/types/catalogue';

import Cabinet from './Cabinet';
import Catalog from '../Catalog';
import CatalogueButton from './CatalogueButton';

type TProps = {
  display: string;
  closeButtonClick: MouseEventHandler<HTMLButtonElement>;
  setDisplayMenu: Dispatch<SetStateAction<string>>;
  catalogData: TCatalogCategory[];
  catalogLoading: boolean;
  catalogError: string | null;
  retryCatalog: () => void;
};

export default function BurgerMenu({
  display,
  closeButtonClick,
  setDisplayMenu,
  catalogData,
  catalogLoading,
  catalogError,
  retryCatalog,
}: TProps) {
  const [displayCategories, setDisplayCategories] = useState('hidden');

  const closeCatalogClick = () => {
    setDisplayCategories('hidden');
  };

  return (
    <div
      className={twMerge(
        display,
        'fixed inset-0 z-10 w-full overflow-y-auto bg-neutral-50 py-5 md:hidden'
      )}
    >
      <Container>
        <div className="mb-5 flex justify-end">
          <CloseButton
            closeButtonClick={closeButtonClick}
            closeCatalogClick={closeCatalogClick}
          />
        </div>
      </Container>
      <nav>
        <Container>
          <Cabinet setDisplayMenu={setDisplayMenu} />
        </Container>
        <div className="my-5 border-y border-neutral-400 py-5">
          <CatalogueButton
            catalogueClick={() => setDisplayCategories('block')}
          />
        </div>
        <Contacts
          stylesContactsUl="flex-col !gap-0"
          stylesContactsLi="[&>a]:flex [&>a]:min-h-11 [&>a]:items-center [&>a]:px-4 last:mt-4 last:px-4 last:py-3"
          setDisplayMenu={setDisplayMenu}
        />
      </nav>

      {displayCategories !== 'hidden' && (
        <Catalog
          onNavigate={() => {
            closeCatalogClick();
            setDisplayMenu('hidden');
          }}
          catalogData={catalogData}
          displayCategories={displayCategories}
          isLoading={catalogLoading}
          error={catalogError}
          onRetry={retryCatalog}
          closeButtonClick={closeButtonClick}
          closeCatalogClick={closeCatalogClick}
        />
      )}
    </div>
  );
}
