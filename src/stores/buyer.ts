import {
  CART_STORAGE_KEY,
  FAVORITES_STORAGE_KEY,
  MAX_RECENTLY_VIEWED,
  RECENTLY_VIEWED_STORAGE_KEY,
} from '@/constants/marketplace';
import type { TCartItem } from '@/types/marketplace';
import { normalizeCart } from '@/utils/cart';

export type TPersistedBuyerState = {
  cartItems: TCartItem[];
  favoriteIds: number[];
  recentlyViewedIds: number[];
  hydrated: boolean;
};

const SERVER_STATE: TPersistedBuyerState = {
  cartItems: [],
  favoriteIds: [],
  recentlyViewedIds: [],
  hydrated: false,
};

let state = SERVER_STATE;
let initialized = false;
const listeners = new Set<() => void>();

function parseStored(key: string): unknown {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as unknown) : undefined;
  } catch {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Storage can be disabled by browser privacy settings.
    }
    return undefined;
  }
}

function normalizeIds(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value.filter((id): id is number => Number.isSafeInteger(id) && id > 0)
    ),
  ];
}

function notify() {
  listeners.forEach((listener) => listener());
}

function persist(nextState: TPersistedBuyerState) {
  if (!nextState.hydrated) return;
  try {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(nextState.cartItems)
    );
    window.localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(nextState.favoriteIds)
    );
    window.localStorage.setItem(
      RECENTLY_VIEWED_STORAGE_KEY,
      JSON.stringify(nextState.recentlyViewedIds)
    );
  } catch {
    // Browser storage is an enhancement; current-session state still works.
  }
}

export function subscribeBuyerState(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getBuyerStateSnapshot() {
  return state;
}

export function getBuyerServerSnapshot() {
  return SERVER_STATE;
}

export function initializeBuyerState() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  const recentIds = normalizeIds(parseStored(RECENTLY_VIEWED_STORAGE_KEY));
  state = {
    cartItems: normalizeCart(parseStored(CART_STORAGE_KEY)),
    favoriteIds: normalizeIds(parseStored(FAVORITES_STORAGE_KEY)),
    recentlyViewedIds: recentIds.slice(0, MAX_RECENTLY_VIEWED),
    hydrated: true,
  };
  persist(state);
  notify();
}

export function updateBuyerState(
  updater: (current: TPersistedBuyerState) => TPersistedBuyerState
) {
  state = updater(state);
  persist(state);
  notify();
}
