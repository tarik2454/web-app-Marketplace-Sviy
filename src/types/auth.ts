import type { Address } from './profile';

export type AuthUser = {
  full_name?: string;
  email?: string;
  phone?: string;
  address?: Address;
  googleLinked?: boolean;
};

export type AuthFailureCode =
  | 'invalid_credentials'
  | 'validation'
  | 'unauthenticated'
  | 'superseded'
  | 'forbidden'
  | 'conflict'
  | 'network'
  | 'server';

export type AuthFailure = {
  code: AuthFailureCode;
  message: string;
};

export type AuthResponse = {
  access: string;
  user?: AuthUser;
};

export function getFailureMessage(
  failure: unknown,
  fallback = 'Сталася помилка. Спробуйте ще раз.'
): string {
  if (
    failure &&
    typeof failure === 'object' &&
    'message' in failure &&
    typeof failure.message === 'string'
  ) {
    return failure.message;
  }

  return typeof failure === 'string' && failure ? failure : fallback;
}

export interface AuthFormValues {
  full_name?: string;
  email?: string;
  phone?: string;
  password?: string;
  passwordRepeat?: string;
}
