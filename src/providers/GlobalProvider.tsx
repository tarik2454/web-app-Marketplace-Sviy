'use client';

import { useEffect } from 'react';
import { Slide, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { clearLegacyAuthStorage } from '@/api/client';
import { useAppDispatch } from '@/hooks/useAppStore';
import { refreshThunk } from '@/stores/auth/operations';
import { sessionExpired } from '@/stores/auth/authSlice';

type GlobalProviderProps = {
  children: React.ReactNode;
};

export default function GlobalProvider({ children }: GlobalProviderProps) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    clearLegacyAuthStorage();

    const handleExpiredSession = () => dispatch(sessionExpired());
    window.addEventListener('auth:expired', handleExpiredSession);
    void dispatch(refreshThunk());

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
