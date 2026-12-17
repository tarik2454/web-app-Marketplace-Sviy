import type { TAddress } from './profile';

export type TAuthUser = {
  full_name?: string;
  email?: string;
  phone?: string;
  address?: TAddress;
  googleLinked?: boolean;
};

export type TAuthFailureCode =
  | 'invalid_credentials'
  | 'validation'
  | 'unauthenticated'
  | 'superseded'
  | 'forbidden'
  | 'conflict'
  | 'network'
  | 'server';

export type TAuthFailure = {
  code: TAuthFailureCode;
  message: string;
};

export type TAuthResponse = {
  access: string;
  user?: TAuthUser;
};

export type TGoogleAuthLoginReturnPath = '/signin' | '/signup';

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

export type TAuthFormValues = {
  full_name?: string;
  email?: string;
  phone?: string;
  password?: string;
  passwordRepeat?: string;
};
