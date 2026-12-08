import { createSlice, isAnyOf } from '@reduxjs/toolkit';

import type { RootState } from '../store';
import {
  confirmPasswordResetThunk,
  currentUserThunk,
  deleteProfileThunk,
  loginThunk,
  logoutThunk,
  refreshThunk,
  registerThunk,
  requestPasswordResetThunk,
  updatePasswordThunk,
  updateProfileThunk,
} from './operations';
import type { AuthFailure, AuthUser } from '@/types/auth';

export type SessionStatus =
  | 'checking'
  | 'authenticated'
  | 'unauthenticated'
  | 'unavailable';

interface AuthState extends AuthUser {
  access: string;
  isLoggedIn: boolean;
  isLoading: boolean;
  isRefresh: boolean;
  sessionStatus: SessionStatus;
  error: AuthFailure | null;
}

const emptyAddress = { city: '', street: '', number: '' };

const initialState: AuthState = {
  access: '',
  full_name: '',
  email: '',
  phone: '',
  address: emptyAddress,
  googleLinked: false,
  isLoggedIn: false,
  isLoading: false,
  isRefresh: false,
  sessionStatus: 'checking',
  error: null,
};

function clearUser(state: AuthState): void {
  state.access = '';
  state.full_name = '';
  state.email = '';
  state.phone = '';
  state.address = emptyAddress;
  state.googleLinked = false;
  state.isLoggedIn = false;
  state.isRefresh = false;
}

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionExpired(state) {
      clearUser(state);
      state.sessionStatus = 'unauthenticated';
      state.isLoading = false;
      state.error = {
        code: 'unauthenticated',
        message: 'Сеанс завершився. Увійдіть знову.',
      };
    },
  },
  extraReducers: builder => {
    builder
      .addCase(registerThunk.fulfilled, (state, { payload }) => {
        state.full_name = payload.full_name ?? '';
        state.email = payload.email ?? '';
        state.phone = payload.phone ?? '';
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, { payload }) => {
        state.access = payload.access;
        state.full_name = payload.user.full_name ?? '';
        state.email = payload.user.email ?? '';
        state.phone = payload.user.phone ?? '';
        state.address = payload.user.address ?? emptyAddress;
        state.googleLinked = payload.user.googleLinked ?? false;
        state.isLoggedIn = true;
        state.isRefresh = true;
        state.sessionStatus = 'authenticated';
        state.error = null;
      })
      .addCase(refreshThunk.fulfilled, (state, { payload }) => {
        state.access = payload.access;
        state.full_name = payload.user.full_name ?? '';
        state.email = payload.user.email ?? '';
        state.phone = payload.user.phone ?? '';
        state.address = payload.user.address ?? emptyAddress;
        state.googleLinked = payload.user.googleLinked ?? false;
        state.isLoggedIn = true;
        state.isRefresh = true;
        state.sessionStatus = 'authenticated';
        state.error = null;
      })
      .addCase(refreshThunk.rejected, (state, { payload }) => {
        if (payload?.code === 'superseded') return;

        clearUser(state);
        state.sessionStatus =
          payload?.code === 'network' || payload?.code === 'server'
            ? 'unavailable'
            : 'unauthenticated';
        state.isLoading = false;
        state.error = payload ?? {
          code: 'server',
          message: 'Не вдалося перевірити сеанс.',
        };
      })
      .addCase(logoutThunk.fulfilled, state => {
        clearUser(state);
        state.sessionStatus = 'unauthenticated';
        state.isLoading = false;
        state.error = null;
      })
      .addCase(logoutThunk.rejected, (state, { payload }) => {
        clearUser(state);
        state.sessionStatus = 'unauthenticated';
        state.isLoading = false;
        state.error = payload ?? {
          code: 'network',
          message: 'Не вдалося підтвердити вихід із сервера.',
        };
      })
      .addCase(updateProfileThunk.fulfilled, (state, { payload }) => {
        state.full_name = payload.full_name ?? state.full_name;
        state.email = payload.email ?? state.email;
        state.phone = payload.phone ?? state.phone;
        state.address = payload.address ?? state.address;
        state.googleLinked = payload.googleLinked ?? state.googleLinked;
        state.error = null;
      })
      .addCase(currentUserThunk.fulfilled, (state, { payload }) => {
        state.full_name = payload.full_name ?? '';
        state.email = payload.email ?? '';
        state.phone = payload.phone ?? '';
        state.address = payload.address ?? emptyAddress;
        state.googleLinked = payload.googleLinked ?? false;
        state.error = null;
      })
      .addCase(updatePasswordThunk.fulfilled, state => {
        state.error = null;
      })
      .addCase(deleteProfileThunk.fulfilled, state => {
        clearUser(state);
        state.sessionStatus = 'unauthenticated';
        state.error = null;
      })
      .addMatcher(
        isAnyOf(
          registerThunk.fulfilled,
          loginThunk.fulfilled,
          refreshThunk.fulfilled,
          logoutThunk.fulfilled,
          updateProfileThunk.fulfilled,
          currentUserThunk.fulfilled,
          updatePasswordThunk.fulfilled,
          requestPasswordResetThunk.fulfilled,
          confirmPasswordResetThunk.fulfilled,
          deleteProfileThunk.fulfilled
        ),
        state => {
          state.isLoading = false;
          state.error = null;
        }
      )
      .addMatcher(
        isAnyOf(
          loginThunk.pending,
          registerThunk.pending,
          refreshThunk.pending,
          logoutThunk.pending,
          updateProfileThunk.pending,
          currentUserThunk.pending,
          updatePasswordThunk.pending,
          requestPasswordResetThunk.pending,
          confirmPasswordResetThunk.pending,
          deleteProfileThunk.pending
        ),
        state => {
          state.isLoading = true;
          state.error = null;
        }
      )
      .addMatcher(
        isAnyOf(
          registerThunk.rejected,
          loginThunk.rejected,
          updateProfileThunk.rejected,
          currentUserThunk.rejected,
          updatePasswordThunk.rejected,
          requestPasswordResetThunk.rejected,
          confirmPasswordResetThunk.rejected,
          deleteProfileThunk.rejected
        ),
        (state, { payload }) => {
          state.isLoading = false;
          state.error = payload as AuthFailure | undefined ?? {
            code: 'server',
            message: 'Сталася помилка. Спробуйте ще раз.',
          };
        }
      );
  },
});

export const { sessionExpired } = authSlice.actions;
export const selectAuth = (state: RootState) => state.auth;

export default authSlice.reducer;
