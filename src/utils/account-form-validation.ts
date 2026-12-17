import * as Yup from 'yup';

import {
  AUTH_PASSWORD_MIN_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH_MESSAGE,
  AUTH_REQUIRED_FIELD_MESSAGE,
} from '@/constants/auth';
import { INVALID_EMAIL_MESSAGE } from '@/constants/form-validation';

const AUTH_PASSWORD_MAX_UTF8_BYTES = 72;
const AUTH_PASSWORD_LETTER_AND_DIGIT_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).+$/;
const utf8Encoder = new TextEncoder();

function isWithinAuthPasswordByteLimit(password?: string): boolean {
  return (
    password === undefined ||
    utf8Encoder.encode(password).byteLength <= AUTH_PASSWORD_MAX_UTF8_BYTES
  );
}

export const accountEmailSchema = Yup.string()
  .email(INVALID_EMAIL_MESSAGE)
  .required(AUTH_REQUIRED_FIELD_MESSAGE);

export const accountNameSchema = Yup.string()
  .min(2, "Ім'я повинно бути не менше 2 символів")
  .required(AUTH_REQUIRED_FIELD_MESSAGE);

export const accountPhoneSchema = Yup.string()
  .matches(
    /^\+38 \(\d{3}\) \d{3} \d{2}\d{2}$/,
    'Телефон повинен бути у форматі +38 (000) 000 0000'
  )
  .required(AUTH_REQUIRED_FIELD_MESSAGE);

export const newPasswordSchema = Yup.string()
  .min(AUTH_PASSWORD_MIN_LENGTH, AUTH_PASSWORD_MIN_LENGTH_MESSAGE)
  .matches(
    AUTH_PASSWORD_LETTER_AND_DIGIT_PATTERN,
    'Пароль має містити хоча б одну літеру та цифру'
  )
  .test(
    'bcrypt-byte-limit',
    `Пароль має містити не більше ${AUTH_PASSWORD_MAX_UTF8_BYTES} байтів UTF-8`,
    isWithinAuthPasswordByteLimit
  );
