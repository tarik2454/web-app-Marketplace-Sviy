import type { TAuthUser } from '@/types/auth';
import type { TUpdateProfileValues } from '@/types/profile';

import { API } from './client';

const PROFILE_API_PATHS = {
  currentUser: '/api/account/user/retrieve_me/',
  updateUser: '/api/account/user/update_me/',
  updatePassword: '/api/account/user/set_password_me/',
  disableUser: '/api/account/user/disable_me/',
} as const;

export async function getCurrentUser(): Promise<TAuthUser> {
  const response = await API.get<TAuthUser>(PROFILE_API_PATHS.currentUser);
  return response.data;
}

export async function updateProfile(
  values: TUpdateProfileValues
): Promise<TAuthUser> {
  const response = await API.patch<TAuthUser>(
    PROFILE_API_PATHS.updateUser,
    values
  );
  return response.data;
}

export async function updatePassword(
  password: string,
  newPassword: string
): Promise<void> {
  await API.put(PROFILE_API_PATHS.updatePassword, {
    password,
    new_password: newPassword,
  });
}

export async function disableAccount(): Promise<void> {
  await API.post(PROFILE_API_PATHS.disableUser);
}
