'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import Logo from '@/components/common/Logo';
import Container from '@/components/common/Container';
import HamburgerButton from './HamburgerButton';
import FunctionalButtons from './FunctionalButtons';
import CatalogButton from './Catalog/CatalogButton';
import useModal from '@/hooks/useModal';
import { fetchCatalog } from '@/queries/categories';
import type { CatalogCategory } from '@/types/catalogue';

const Catalog = dynamic(() => import('./Catalog'));
const BurgerMenu = dynamic(() => import('./BurgerMenu'));
const SearchProducts = dynamic(() => import('./SearchProducts'));
const ModalCart = dynamic(() => import('./Cart'));

export default function Header() {
  const [displayMenu, setDisplayMenu] = useState('hidden');
  const [showCatalog, setShowCatalog] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [catalogData, setCatalogData] = useState<CatalogCategory[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const { isOpenModal, handleOpenModal, handleCloseModal } = useModal();
  const isOverlayOpen = showSearch || showCatalog || displayMenu !== 'hidden';

  function closeBackdrop() {
    setShowSearch(false);
    setShowCatalog(false);
    setDisplayMenu('hidden');
  }

  useEffect(() => {
    if (!isOverlayOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closeBackdrop();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOverlayOpen]);

  function handleBackdropClick(event: React.MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) closeBackdrop();
  }

  async function loadCatalog() {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      setCatalogData(await fetchCatalog());
    } catch {
      setCatalogError('Не вдалося завантажити категорії товарів.');
    } finally {
      setCatalogLoading(false);
    }
  }

  function toggleCatalogVisibility() {
    if (!showCatalog) void loadCatalog();
    setShowCatalog(!showCatalog);
    setShowSearch(false);
    setDisplayMenu('hidden');
  }

  function toggleSearchVisibility() {
    if (!showSearch) void loadCatalog();
    setShowSearch(!showSearch);
    setShowCatalog(false);
    setDisplayMenu('hidden');
  }


  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 bg-neutral-50 shadow-default">
        <Container>
          <div className="relative flex h-[var(--header-height)] items-center justify-between xl:pt-2.5">
            {displayMenu !== 'hidden' && <BurgerMenu
              catalogData={catalogData}
              display={displayMenu}
              setDisplayMenu={setDisplayMenu}
              closeButtonClick={() => setDisplayMenu('hidden')}
              catalogLoading={catalogLoading}
              catalogError={catalogError}
              retryCatalog={() => void loadCatalog()}
            />}

            <CatalogButton
              catalogueClick={toggleCatalogVisibility}
              isClicked={showCatalog}
            />

            <HamburgerButton hamburgerClick={() => { closeBackdrop(); setDisplayMenu('block'); void loadCatalog(); }} />

            <div className="absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0 xl:absolute xl:-translate-x-1/2 xl:-translate-y-0.5">
              <Logo placement="header" />
            </div>

            <FunctionalButtons
              openModal={() => { closeBackdrop(); handleOpenModal(); }}
              toggleSearchVisibility={toggleSearchVisibility}
              setShowCatalog={setShowCatalog}
              setShowSearch={setShowSearch}
            />
          </div>
        </Container>
      </header>

      {showCatalog && (
        <div
          className="fixed inset-0 z-40 bg-black/40"
          onClick={handleBackdropClick}
        >
          <Catalog
            onNavigate={closeBackdrop}
            catalogData={catalogData}
            displayCategories="block"
            closeCatalogClick={closeBackdrop}
            isLoading={catalogLoading}
            error={catalogError}
            onRetry={() => void loadCatalog()}
          />
        </div>
      )}

      {showSearch && (
        <div
          className="fixed inset-0 z-40 bg-black/40"
          onClick={handleBackdropClick}
        >
          <SearchProducts categories={catalogData} toggleSearchVisibility={toggleSearchVisibility} />
        </div>
      )}

      {isOpenModal && <ModalCart
        isModalOpen={isOpenModal}
        closeModal={handleCloseModal}
      />}
    </>
  );
}
