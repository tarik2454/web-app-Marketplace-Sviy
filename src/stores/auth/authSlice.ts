import { createSlice, isAnyOf } from '@reduxjs/toolkit';

import type { TAuthFailure, TAuthUser } from '@/types/auth';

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

import type { TRootState } from '../store';

export type TSessionStatus =
  'checking' | 'authenticated' | 'unauthenticated' | 'unavailable';

type TAuthState = {
  access: string;
  isLoggedIn: boolean;
  isLoading: boolean;
  isRefresh: boolean;
  sessionStatus: TSessionStatus;
  error: TAuthFailure | null;
} & TAuthUser;

const emptyAddress = { city: '', street: '', number: '' };

const initialState: TAuthState = {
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

function clearUser(state: TAuthState): void {
  state.access = '';
  state.full_name = '';
  state.email = '';
  state.phone = '';
  state.address = emptyAddress;
  state.googleLinked = false;
  state.isLoggedIn = false;
  state.isRefresh = false;
}

function setUser(state: TAuthState, user: TAuthUser): void {
  state.full_name = user.full_name ?? '';
  state.email = user.email ?? '';
  state.phone = user.phone ?? '';
  state.address = user.address ?? emptyAddress;
  state.googleLinked = user.googleLinked ?? false;
}

function setAuthenticatedSession(
  state: TAuthState,
  session: { access: string; user: TAuthUser }
): void {
  state.access = session.access;
  setUser(state, session.user);
  state.isLoggedIn = true;
  state.isRefresh = true;
  state.sessionStatus = 'authenticated';
  state.error = null;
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
  extraReducers: (builder) => {
    builder
      .addCase(registerThunk.fulfilled, (state, { payload }) => {
        state.full_name = payload.full_name ?? '';
        state.email = payload.email ?? '';
        state.phone = payload.phone ?? '';
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, { payload }) => {
        setAuthenticatedSession(state, payload);
      })
      .addCase(refreshThunk.fulfilled, (state, { payload }) => {
        setAuthenticatedSession(state, payload);
      })
      .addCase(refreshThunk.rejected, (state, { payload }) => {
        if (payload?.code === 'superseded') return;

        clearUser(state);
        state.sessionStatus = 'unauthenticated';
        if (payload?.code === 'network' || payload?.code === 'server') {
          state.sessionStatus = 'unavailable';
        }
        state.isLoading = false;
        state.error = payload ?? {
          code: 'server',
          message: 'Не вдалося перевірити сеанс.',
        };
      })
      .addCase(logoutThunk.fulfilled, (state) => {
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
        setUser(state, payload);
        state.error = null;
      })
      .addCase(updatePasswordThunk.fulfilled, (state) => {
        state.error = null;
      })
      .addCase(deleteProfileThunk.fulfilled, (state) => {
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
        (state) => {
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
        (state) => {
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
          state.error = (payload as TAuthFailure | undefined) ?? {
            code: 'server',
            message: 'Сталася помилка. Спробуйте ще раз.',
          };
        }
      );
  },
});

export const { sessionExpired } = authSlice.actions;
export const selectAuth = (state: TRootState) => state.auth;

export default authSlice.reducer;
