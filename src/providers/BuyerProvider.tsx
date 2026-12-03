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

import { fetchProductById, fetchProducts } from '@/api/products';
import type { ProductPage, ProductQuery } from '@/types/catalogue';
import {
  addCartItem,
  getCartSummary,
  normalizeCart,
  removeCartItem,
  setCartItemQuantity,
} from '@/utils/cart';
import {
  DEFAULT_PRODUCT_PAGE_SIZE,
  MAX_CATALOG_PAGES,
  MAX_PRODUCT_CACHE,
  MAX_RECENTLY_VIEWED,
  isProductPurchasable,
} from '@/constants/marketplace';
import {
  getBuyerServerSnapshot,
  getBuyerStateSnapshot,
  initializeBuyerState,
  subscribeBuyerState,
  updateBuyerState,
} from '@/stores/buyer';
import type { CartItem, Product } from '@/types/marketplace';

type CatalogStatus = 'idle' | 'loading' | 'ready' | 'error';

type BuyerContextValue = {
  products: readonly Product[];
  catalogStatus: CatalogStatus;
  catalogError: string | null;
  cartItems: readonly CartItem[];
  favoriteIds: readonly number[];
  recentlyViewedIds: readonly number[];
  cartLines: ReturnType<typeof getCartSummary>['lines'];
  itemCount: number;
  subtotal: number;
  addToCart: (product: Product, quantity?: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  toggleFavorite: (product: Product) => void;
  markViewed: (product: Product) => void;
  loadProducts: (query?: ProductQuery) => Promise<ProductPage>;
  loadProduct: (productId: number) => Promise<Product | null>;
  loadCartProducts: () => Promise<number[]>;
};

const DEFAULT_PRODUCT_QUERY: ProductQuery = {
  page: 1,
  pageSize: DEFAULT_PRODUCT_PAGE_SIZE,
  sort: 'newest',
};

const BuyerContext = createContext<BuyerContextValue | null>(null);

function mergeProducts(
  current: readonly Product[],
  incoming: readonly Product[],
  activeIds: readonly number[]
): Product[] {
  const productsById = new Map(current.map(product => [product.id, product]));
  for (const product of incoming) productsById.set(product.id, product);

  const merged = [...productsById.values()];
  if (merged.length <= MAX_PRODUCT_CACHE) return merged;

  const active = new Set(activeIds);
  const activeProducts = merged.filter(product => active.has(product.id));
  const recentProducts = merged
    .filter(product => !active.has(product.id))
    .slice(-(MAX_PRODUCT_CACHE - activeProducts.length));
  return [...activeProducts, ...recentProducts];
}

export function BuyerProvider({ children }: { children: React.ReactNode }) {
  const persistedState = useSyncExternalStore(
    subscribeBuyerState,
    getBuyerStateSnapshot,
    getBuyerServerSnapshot
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogStatus, setCatalogStatus] = useState<CatalogStatus>('idle');
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const productPages = useRef(new Map<string, ProductPage>());
  const productPageRequests = useRef(new Map<string, Promise<ProductPage>>());
  const productRequests = useRef(new Map<number, Promise<Product | null>>());
  const productsRef = useRef<Product[]>(products);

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

    setCatalogStatus('loading');
    setCatalogError(null);
    const request = fetchProducts(query)
      .then(page => {
        setProducts(currentProducts =>
          mergeProducts(currentProducts, page.products, [
            ...getBuyerStateSnapshot().cartItems.map(item => item.productId),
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
        setCatalogStatus('ready');
        return page;
      })
      .catch(error => {
        setCatalogStatus('error');
        setCatalogError(
          error instanceof Error
            ? error.message
            : 'Не вдалося завантажити каталог. Спробуйте ще раз.'
        );
        throw error;
      })
      .finally(() => productPageRequests.current.delete(key));
    productPageRequests.current.set(key, request);
    return request;
  }, []);

  const loadProduct = useCallback(
    async (productId: number) => {
      const currentProduct = productsRef.current.find(product => product.id === productId);
      if (currentProduct) return currentProduct;

      const pendingRequest = productRequests.current.get(productId);
      if (pendingRequest) return pendingRequest;

      const request = fetchProductById(productId)
        .then(product => {
          if (product) {
            setProducts(currentProducts =>
              mergeProducts(currentProducts, [product], [
                ...getBuyerStateSnapshot().cartItems.map(item => item.productId),
                ...getBuyerStateSnapshot().favoriteIds,
                ...getBuyerStateSnapshot().recentlyViewedIds,
                productId,
              ])
            );
          }
          return product;
        })
        .finally(() => productRequests.current.delete(productId));
      productRequests.current.set(productId, request);
      return request;
    }, []
  );

  const addToCart = useCallback((product: Product, quantity = 1) => {
    if (!isProductPurchasable(product.availability)) return;
    setProducts(currentProducts => mergeProducts(currentProducts, [product], [product.id]));
    updateBuyerState(current => ({
      ...current,
      cartItems: normalizeCart(
        addCartItem(current.cartItems, product.id, quantity)
      ),
    }));
  }, []);

  const setQuantity = useCallback((productId: number, quantity: number) => {
    updateBuyerState(current => ({
      ...current,
      cartItems: setCartItemQuantity(current.cartItems, productId, quantity),
    }));
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    updateBuyerState(current => ({
      ...current,
      cartItems: removeCartItem(current.cartItems, productId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    updateBuyerState(current => ({ ...current, cartItems: [] }));
  }, []);

  const toggleFavorite = useCallback((product: Product) => {
    setProducts(currentProducts => mergeProducts(currentProducts, [product], [product.id]));
    updateBuyerState(current => ({
      ...current,
      favoriteIds: current.favoriteIds.includes(product.id)
        ? current.favoriteIds.filter(id => id !== product.id)
        : [...current.favoriteIds, product.id],
    }));
  }, []);

  const markViewed = useCallback((product: Product) => {
    setProducts(currentProducts => mergeProducts(currentProducts, [product], [product.id]));
    updateBuyerState(current => ({
      ...current,
      recentlyViewedIds: [
        product.id,
        ...current.recentlyViewedIds.filter(id => id !== product.id),
      ].slice(0, MAX_RECENTLY_VIEWED),
    }));
  }, []);

  const loadCartProducts = useCallback(async () => {
    const cartIds = getBuyerStateSnapshot().cartItems
      .map(item => item.productId)
      .filter((id, index, ids) => ids.indexOf(id) === index);
    const missingIds = cartIds.filter(
      id => !productsRef.current.some(product => product.id === id)
    );
    const fetchedProducts = await Promise.all(missingIds.map(id => loadProduct(id)));
    const loadedIds = new Set([
      ...productsRef.current.map(product => product.id),
      ...fetchedProducts.flatMap(product => (product ? [product.id] : [])),
    ]);
    return cartIds.filter(id => !loadedIds.has(id));
  }, [loadProduct]);

  const summary = useMemo(
    () => getCartSummary(persistedState.cartItems, products),
    [persistedState.cartItems, products]
  );
  const itemCount = persistedState.cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const value = useMemo<BuyerContextValue>(
    () => ({
      products,
      catalogStatus,
      catalogError,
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
      catalogStatus,
      catalogError,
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

  return <BuyerContext.Provider value={value}>{children}</BuyerContext.Provider>;
}

export function useBuyer() {
  const value = useContext(BuyerContext);
  if (!value) throw new Error('useBuyer must be used within BuyerProvider');
  return value;
}
