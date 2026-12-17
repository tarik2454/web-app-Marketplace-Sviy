'use client';

import { useEffect, useRef } from 'react';

import { Slide, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { clearLegacyAuthStorage } from '@/api/client';
import { useAppDispatch } from '@/hooks/useAppStore';
import { sessionExpired } from '@/stores/auth/authSlice';
import { refreshThunk } from '@/stores/auth/operations';

type TGlobalProviderProps = {
  children: React.ReactNode;
};

export default function GlobalProvider({ children }: TGlobalProviderProps) {
  const dispatch = useAppDispatch();
  const didStartInitialRefresh = useRef(false);

  useEffect(() => {
    clearLegacyAuthStorage();

    const handleExpiredSession = () => dispatch(sessionExpired());
    window.addEventListener('auth:expired', handleExpiredSession);
    if (!didStartInitialRefresh.current) {
      didStartInitialRefresh.current = true;
      void dispatch(refreshThunk());
    }

    return () => {
      window.removeEventListener('auth:expired', handleExpiredSession);
    };
  }, [dispatch]);

  return (
    <>
      {children}
      <ToastContainer autoClose={2000} transition={Slide} />
    </>
  );
}
