import { Component, createRef } from 'react';

import ProductCardListItem from '@/components/common/ProductCardListItem';
import Pagination from '@/components/ui/Pagination';
import type { TProduct } from '@/types/marketplace';

export const CATALOGUE_GRID_CLASSES =
  'mb-8 grid grid-cols-1 gap-6 md:mb-10 md:grid-cols-2 md:gap-4 xl:grid-cols-3 xl:gap-6';

type TCataloguePaginationProps = {
  products: TProduct[];
  itemsPerPage: number;
  page: number;
  pageCount: number;
  isPaging: boolean;
  onPageChange: (page: number) => void;
};

type TPaginationPosition = { navigation: HTMLElement; top: number };

export default class CataloguePagination extends Component<TCataloguePaginationProps> {
  private readonly resultsRef = createRef<HTMLDivElement>();

  getSnapshotBeforeUpdate(
    previousProps: TCataloguePaginationProps
  ): TPaginationPosition | null {
    if (previousProps.products.length === this.props.products.length) {
      return null;
    }

    const navigation = this.resultsRef.current?.querySelector<HTMLElement>(
      '[role="navigation"]'
    );
    if (!navigation) return null;

    const { top, bottom } = navigation.getBoundingClientRect();
    if (bottom <= 0 || top >= window.innerHeight) return null;
    return { navigation, top };
  }

  componentDidUpdate(
    _previousProps: TCataloguePaginationProps,
    _previousState: unknown,
    position: TPaginationPosition | null
  ) {
    if (!position?.navigation.isConnected) return;

    const offset =
      position.navigation.getBoundingClientRect().top - position.top;
    if (Math.abs(offset) >= 1)
      window.scrollBy({ top: offset, behavior: 'instant' });
  }

  render() {
    const { products, itemsPerPage, page, pageCount, isPaging, onPageChange } =
      this.props;

    return (
      <div ref={this.resultsRef} aria-busy={isPaging}>
        <Pagination
          itemsPerPage={itemsPerPage}
          array={products}
          currentPage={page - 1}
          isPageData={true}
          onPageChange={(pageIndex) => onPageChange(pageIndex + 1)}
          styleUl={CATALOGUE_GRID_CLASSES}
          renderItemLi={(product) => (
            <ProductCardListItem key={product.id} product={product} />
          )}
          pageCount={pageCount}
        />
      </div>
    );
  }
}
