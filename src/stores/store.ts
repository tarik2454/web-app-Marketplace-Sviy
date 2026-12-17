import { configureStore } from '@reduxjs/toolkit';

import authReducer from './auth/authSlice';

export const makeStore = () =>
  configureStore({
    reducer: { auth: authReducer },
    devTools: process.env.NODE_ENV !== 'production',
  });

type TAppStore = ReturnType<typeof makeStore>;
export type TRootState = ReturnType<TAppStore['getState']>;
export type TAppDispatch = TAppStore['dispatch'];
