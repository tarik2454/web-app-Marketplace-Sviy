import { useDispatch, useSelector } from 'react-redux';

import type { TAppDispatch, TRootState } from '@/stores/store';

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = useDispatch.withTypes<TAppDispatch>();
export const useAppSelector = useSelector.withTypes<TRootState>();
