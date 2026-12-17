import { useSyncExternalStore } from 'react';

const tablet = '(min-width: 768px)';
const desktop = '(min-width: 1440px)';

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(tablet), window.matchMedia(desktop)];
  queries.forEach((query) => query.addEventListener('change', onChange));
  return () =>
    queries.forEach((query) => query.removeEventListener('change', onChange));
}

function getSize() {
  if (window.matchMedia(desktop).matches) return 'desktop';
  if (window.matchMedia(tablet).matches) return 'tablet';
  return 'mobile';
}

export default function useScreenSize() {
  const size = useSyncExternalStore(subscribe, getSize, () => 'desktop');
  return {
    isOnMobile: size === 'mobile',
    isOnTablet: size === 'tablet',
    isOnDesktop: size === 'desktop',
  };
}
