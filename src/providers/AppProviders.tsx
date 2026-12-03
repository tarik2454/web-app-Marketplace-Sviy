'use client';

import GlobalProvider from './GlobalProvider';
import { BuyerProvider } from './BuyerProvider';
import { Provider } from 'react-redux';
import { useState } from 'react';
import { makeStore } from '@/stores/store';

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
