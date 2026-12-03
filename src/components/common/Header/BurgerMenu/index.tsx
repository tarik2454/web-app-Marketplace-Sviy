'use client';

import Cabinet from './Cabinet';
import Catalog from '../Catalog';
import CatalogueButton from './CatalogueButton';
import CloseButton from '@/components/ui/Buttons/CloseButton';
import { Dispatch, MouseEventHandler, SetStateAction, useState } from 'react';
import Contacts from '@/components/common/Contacts';
import Container from '@/components/common/Container';
import { twMerge } from 'tailwind-merge';
import type { CatalogCategory } from '@/types/catalogue';

type Props = {
  display: string;
  closeButtonClick: MouseEventHandler<HTMLButtonElement>;
  setDisplayMenu: Dispatch<SetStateAction<string>>;
  catalogData: CatalogCategory[];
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
}: Props) {
  const [displayCategories, setDisplayCategories] = useState('hidden');

  const closeCatalogClick = () => {
    setDisplayCategories('hidden');
  };

  return (
    <div
      className={twMerge(
        display,
        `fixed inset-0 z-10 w-full overflow-y-auto bg-neutral-50 py-5 md:hidden`
      )}
    >
      <Container>
        <div className="flex justify-end mb-5">
          <CloseButton
            closeButtonClick={closeButtonClick}
            closeCatalogClick={closeCatalogClick}
          />
        </div>

        <nav>
          <Cabinet setDisplayMenu={setDisplayMenu} />
          <div className="-mx-4 my-5 border-y py-5">
            <div className="px-4 py-2.5 bg-white">
              <CatalogueButton
                catalogueClick={() => setDisplayCategories('block')}
              />
            </div>
          </div>
          <Contacts
            stylesContactsUl={'flex-col'}
            setDisplayMenu={setDisplayMenu}
          />
        </nav>
      </Container>

      {displayCategories !== 'hidden' && <Catalog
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
      />}
    </div>
  );
}
