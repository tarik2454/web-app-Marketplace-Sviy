'use client';

import { useState } from 'react';

import { Provider } from 'react-redux';

import { makeStore } from '@/stores/store';

import { BuyerProvider } from './BuyerProvider';
import GlobalProvider from './GlobalProvider';

export default function AppProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <BuyerProvider>
        <GlobalProvider>{children}</GlobalProvider>
      </BuyerProvider>
    </Provider>
  );
}
