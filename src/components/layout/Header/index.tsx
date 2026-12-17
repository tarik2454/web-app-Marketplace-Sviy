'use client';

import { useEffect, useState } from 'react';

import dynamic from 'next/dynamic';

import Container from '@/components/common/Container';
import Logo from '@/components/common/Logo';
import useModal from '@/hooks/useModal';
import { fetchCatalog } from '@/queries/categories';
import type { TCatalogCategory } from '@/types/catalogue';

import CatalogButton from './Catalog/CatalogButton';
import FunctionalButtons from './FunctionalButtons';
import HamburgerButton from './HamburgerButton';

const Catalog = dynamic(() => import('./Catalog'));
const BurgerMenu = dynamic(() => import('./BurgerMenu'));
const SearchProducts = dynamic(() => import('./SearchProducts'));
const ModalCart = dynamic(() => import('./Cart'));

export default function Header() {
  const [displayMenu, setDisplayMenu] = useState('hidden');
  const [showCatalog, setShowCatalog] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [catalogData, setCatalogData] = useState<TCatalogCategory[]>([]);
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
      <header className="site-chrome fixed inset-x-0 top-0 z-50 bg-neutral-50 shadow-default">
        <Container>
          <div className="grid h-[var(--header-height)] grid-cols-[1fr_auto_1fr] items-center md:flex md:justify-between xl:grid">
            {displayMenu !== 'hidden' && (
              <BurgerMenu
                catalogData={catalogData}
                display={displayMenu}
                setDisplayMenu={setDisplayMenu}
                closeButtonClick={() => setDisplayMenu('hidden')}
                catalogLoading={catalogLoading}
                catalogError={catalogError}
                retryCatalog={() => void loadCatalog()}
              />
            )}

            <CatalogButton
              catalogueClick={toggleCatalogVisibility}
              isClicked={showCatalog}
            />

            <HamburgerButton
              hamburgerClick={() => {
                closeBackdrop();
                setDisplayMenu('block');
                void loadCatalog();
              }}
            />

            <Logo placement="header" />

            <FunctionalButtons
              openModal={() => {
                closeBackdrop();
                handleOpenModal();
              }}
              toggleSearchVisibility={toggleSearchVisibility}
              setShowCatalog={setShowCatalog}
              setShowSearch={setShowSearch}
            />
          </div>
        </Container>
      </header>

      {showCatalog && (
        <div
          className="fixed left-0 top-0 z-10 h-full w-full bg-black bg-opacity-40"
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
          className="fixed left-0 top-0 z-10 h-full w-full bg-black bg-opacity-40"
          onClick={handleBackdropClick}
        >
          <SearchProducts
            categories={catalogData}
            toggleSearchVisibility={toggleSearchVisibility}
          />
        </div>
      )}

      {isOpenModal && (
        <ModalCart isModalOpen={isOpenModal} closeModal={handleCloseModal} />
      )}
    </>
  );
}
