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
  const productPages = useRef(new Map<string, TProductPage>());
  const productPageRequests = useRef(new Map<string, Promise<TProductPage>>());
  const productRequests = useRef(new Map<number, Promise<TProduct | null>>());
  const productsRef = useRef<TProduct[]>(products);

  useEffect(() => {
    initializeBuyerState();
  }, []);

  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  const loadProducts = useCallback(async (query = DEFAULT_PRODUCT_QUERY) => {
    const key = JSON.stringify(query);
    const cachedPage = productPages.current.get(key);
    if (cachedPage) return cachedPage;
    const pendingPage = productPageRequests.current.get(key);
    if (pendingPage) return pendingPage;

    const request = fetchProducts(query)
      .then((page) => {
        setProducts((currentProducts) =>
          mergeProducts(currentProducts, page.products, [
            ...getBuyerStateSnapshot().cartItems.map((item) => item.productId),
            ...getBuyerStateSnapshot().favoriteIds,
            ...getBuyerStateSnapshot().recentlyViewedIds,
          ])
        );
        productPages.current.set(key, page);
        while (productPages.current.size > MAX_CATALOG_PAGES) {
          const oldestKey = productPages.current.keys().next().value;
          if (oldestKey === undefined) break;
          productPages.current.delete(oldestKey);
        }
        return page;
      })
      .finally(() => productPageRequests.current.delete(key));
    productPageRequests.current.set(key, request);
    return request;
  }, []);

  const loadProduct = useCallback(async (productId: number) => {
    const currentProduct = productsRef.current.find(
      (product) => product.id === productId
    );
    if (currentProduct) return currentProduct;

    const pendingRequest = productRequests.current.get(productId);
    if (pendingRequest) return pendingRequest;

    const request = fetchProductById(productId)
      .then((product) => {
        if (product) {
          setProducts((currentProducts) =>
            mergeProducts(
              currentProducts,
              [product],
              [
                ...getBuyerStateSnapshot().cartItems.map(
                  (item) => item.productId
                ),
                ...getBuyerStateSnapshot().favoriteIds,
                ...getBuyerStateSnapshot().recentlyViewedIds,
                productId,
              ]
            )
          );
        }
        return product;
      })
      .finally(() => productRequests.current.delete(productId));
    productRequests.current.set(productId, request);
    return request;
  }, []);

  const addToCart = useCallback((product: TProduct, quantity = 1) => {
    if (!isProductPurchasable(product.availability)) return;
    setProducts((currentProducts) =>
      mergeProducts(currentProducts, [product], [product.id])
    );
    updateBuyerState((current) => ({
      ...current,
      cartItems: normalizeCart(
        addCartItem(current.cartItems, product.id, quantity)
      ),
    }));
  }, []);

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

  const toggleFavorite = useCallback((product: TProduct) => {
    setProducts((currentProducts) =>
      mergeProducts(currentProducts, [product], [product.id])
    );
    updateBuyerState((current) => ({
      ...current,
      favoriteIds: current.favoriteIds.includes(product.id)
        ? current.favoriteIds.filter((id) => id !== product.id)
        : [...current.favoriteIds, product.id],
    }));
  }, []);

  const markViewed = useCallback((product: TProduct) => {
    setProducts((currentProducts) =>
      mergeProducts(currentProducts, [product], [product.id])
    );
    updateBuyerState((current) => ({
      ...current,
      recentlyViewedIds: [
        product.id,
        ...current.recentlyViewedIds.filter((id) => id !== product.id),
      ].slice(0, MAX_RECENTLY_VIEWED),
    }));
  }, []);

  const loadCartProducts = useCallback(async () => {
    const cartIds = getBuyerStateSnapshot()
      .cartItems.map((item) => item.productId)
      .filter((id, index, ids) => ids.indexOf(id) === index);
    const missingIds = cartIds.filter(
      (id) => !productsRef.current.some((product) => product.id === id)
    );
    const fetchedProducts = await Promise.all(
      missingIds.map((id) => loadProduct(id))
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
