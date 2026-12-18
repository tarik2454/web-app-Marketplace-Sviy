'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import {
  CatalogueCache,
  getProductDetailKey,
  getProductPageKey,
} from '@/cache/catalogue-cache';
import {
  DEFAULT_PRODUCT_PAGE_SIZE,
  MAX_CATALOG_PAGES,
  MAX_PRODUCT_CACHE,
  MAX_RECENTLY_VIEWED,
  isProductPurchasable,
} from '@/constants/marketplace';
import { fetchProductById, fetchProducts } from '@/server/products';
import {
  getBuyerServerSnapshot,
  getBuyerStateSnapshot,
  initializeBuyerState,
  subscribeBuyerState,
  updateBuyerState,
} from '@/stores/buyer';
import type { TProductPage, TProductQuery } from '@/types/catalogue';
import type { TCartItem, TProduct } from '@/types/marketplace';
import {
  addCartItem,
  getCartSummary,
  normalizeCart,
  removeCartItem,
  setCartItemQuantity,
} from '@/utils/cart';

type TBuyerContextValue = {
  products: readonly TProduct[];
  cartItems: readonly TCartItem[];
  favoriteIds: readonly number[];
  recentlyViewedIds: readonly number[];
  cartLines: ReturnType<typeof getCartSummary>['lines'];
  itemCount: number;
  subtotal: number;
  addToCart: (product: TProduct, quantity?: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  toggleFavorite: (product: TProduct) => void;
  markViewed: (product: TProduct) => void;
  loadProducts: (query?: TProductQuery) => Promise<TProductPage>;
  loadProduct: (productId: number) => Promise<TProduct | null>;
  loadCartProducts: () => Promise<number[]>;
  catalogueRevision: number;
  invalidateCatalogue: () => void;
};

const DEFAULT_PRODUCT_QUERY: TProductQuery = {
  page: 1,
  pageSize: DEFAULT_PRODUCT_PAGE_SIZE,
  sort: 'newest',
};

const BuyerContext = createContext<TBuyerContextValue | null>(null);

function mergeProducts(
  current: readonly TProduct[],
  incoming: readonly TProduct[],
  activeIds: readonly number[]
): TProduct[] {
  const productsById = new Map(current.map((product) => [product.id, product]));
  for (const product of incoming) productsById.set(product.id, product);

  const merged = [...productsById.values()];
  if (merged.length <= MAX_PRODUCT_CACHE) return merged;

  const active = new Set(activeIds);
  const activeProducts = merged.filter((product) => active.has(product.id));
  const remainingSlots = MAX_PRODUCT_CACHE - activeProducts.length;
  if (remainingSlots <= 0) return activeProducts;

  const recentProducts = merged
    .filter((product) => !active.has(product.id))
    .slice(-remainingSlots);
  return [...activeProducts, ...recentProducts];
}

export function BuyerProvider({ children }: { children: React.ReactNode }) {
  const persistedState = useSyncExternalStore(
    subscribeBuyerState,
    getBuyerStateSnapshot,
    getBuyerServerSnapshot
  );
  const [products, setProducts] = useState<TProduct[]>([]);
  const [pageCache] = useState(
    () => new CatalogueCache<TProductPage>(MAX_CATALOG_PAGES)
  );
  const [detailCache] = useState(
    () => new CatalogueCache<TProduct | null>(MAX_PRODUCT_CACHE)
  );
  const [catalogueRevision, setCatalogueRevision] = useState(0);
  const catalogueGeneration = useRef(0);
  const productsRef = useRef<TProduct[]>(products);

  useEffect(() => {
    initializeBuyerState();
  }, []);

  const rememberProducts = useCallback((incoming: readonly TProduct[]) => {
    const buyer = getBuyerStateSnapshot();
    const merged = mergeProducts(productsRef.current, incoming, [
      ...buyer.cartItems.map((item) => item.productId),
      ...buyer.favoriteIds,
      ...buyer.recentlyViewedIds,
    ]);
    productsRef.current = merged;
    setProducts(merged);
  }, []);

  const loadProducts = useCallback(
    async (query = DEFAULT_PRODUCT_QUERY) => {
      while (true) {
        const generation = catalogueGeneration.current;
        const page = await pageCache.get(getProductPageKey(query), () =>
          fetchProducts(query)
        );
        if (generation !== catalogueGeneration.current) continue;
        for (const product of page.products) {
          detailCache.setIfFreshAbsent(
            getProductDetailKey(product.id),
            product
          );
        }
        rememberProducts(page.products);
        return page;
      }
    },
    [pageCache, detailCache, rememberProducts]
  );

  const loadProduct = useCallback(
    async (productId: number) => {
      while (true) {
        const generation = catalogueGeneration.current;
        const product = await detailCache.get(
          getProductDetailKey(productId),
          () => fetchProductById(productId)
        );
        if (generation !== catalogueGeneration.current) continue;
        if (product) rememberProducts([product]);
        return product;
      }
    },
    [detailCache, rememberProducts]
  );

  const invalidateCatalogue = useCallback(() => {
    catalogueGeneration.current += 1;
    pageCache.invalidate();
    detailCache.invalidate();
    productsRef.current = [];
    setProducts([]);
    setCatalogueRevision((revision) => revision + 1);
  }, [pageCache, detailCache]);

  const addToCart = useCallback(
    (product: TProduct, quantity = 1) => {
      if (!isProductPurchasable(product.availability)) return;
      rememberProducts([product]);
      updateBuyerState((current) => ({
        ...current,
        cartItems: normalizeCart(
          addCartItem(current.cartItems, product.id, quantity)
        ),
      }));
    },
    [rememberProducts]
  );

  const setQuantity = useCallback((productId: number, quantity: number) => {
    updateBuyerState((current) => ({
      ...current,
      cartItems: setCartItemQuantity(current.cartItems, productId, quantity),
    }));
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    updateBuyerState((current) => ({
      ...current,
      cartItems: removeCartItem(current.cartItems, productId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    updateBuyerState((current) => ({ ...current, cartItems: [] }));
  }, []);

  const toggleFavorite = useCallback(
    (product: TProduct) => {
      rememberProducts([product]);
      updateBuyerState((current) => ({
        ...current,
        favoriteIds: current.favoriteIds.includes(product.id)
          ? current.favoriteIds.filter((id) => id !== product.id)
          : [...current.favoriteIds, product.id],
      }));
    },
    [rememberProducts]
  );

  const markViewed = useCallback(
    (product: TProduct) => {
      rememberProducts([product]);
      updateBuyerState((current) => ({
        ...current,
        recentlyViewedIds: [
          product.id,
          ...current.recentlyViewedIds.filter((id) => id !== product.id),
        ].slice(0, MAX_RECENTLY_VIEWED),
      }));
    },
    [rememberProducts]
  );

  const loadCartProducts = useCallback(async () => {
    const cartIds = getBuyerStateSnapshot()
      .cartItems.map((item) => item.productId)
      .filter((id, index, ids) => ids.indexOf(id) === index);
    const fetchedProducts = await Promise.all(
      cartIds.map((id) => loadProduct(id))
    );
    const loadedIds = new Set([
      ...productsRef.current.map((product) => product.id),
      ...fetchedProducts.flatMap((product) => (product ? [product.id] : [])),
    ]);
    return cartIds.filter((id) => !loadedIds.has(id));
  }, [loadProduct]);

  const summary = useMemo(
    () => getCartSummary(persistedState.cartItems, products),
    [persistedState.cartItems, products]
  );
  const itemCount = persistedState.cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const value = useMemo<TBuyerContextValue>(
    () => ({
      products,
      cartItems: persistedState.cartItems,
      favoriteIds: persistedState.favoriteIds,
      recentlyViewedIds: persistedState.recentlyViewedIds,
      cartLines: summary.lines,
      itemCount,
      subtotal: summary.subtotal,
      addToCart,
      setQuantity,
      removeFromCart,
      clearCart,
      toggleFavorite,
      markViewed,
      loadProducts,
      loadProduct,
      loadCartProducts,
      catalogueRevision,
      invalidateCatalogue,
    }),
    [
      products,
      persistedState,
      summary,
      itemCount,
      addToCart,
      setQuantity,
      removeFromCart,
      clearCart,
      toggleFavorite,
      markViewed,
      loadProducts,
      loadProduct,
      loadCartProducts,
      catalogueRevision,
      invalidateCatalogue,
    ]
  );

  return (
    <BuyerContext.Provider value={value}>{children}</BuyerContext.Provider>
  );
}

export function useBuyer() {
  const value = useContext(BuyerContext);
  if (!value) throw new Error('useBuyer must be used within BuyerProvider');
  return value;
}
