import * as Yup from 'yup';
import {
  AUTH_PASSWORD_LETTER_AND_DIGIT_PATTERN,
  AUTH_PASSWORD_MIN_LENGTH,
  isWithinAuthPasswordByteLimit,
} from '@/constants/auth';

const validationLoginPassword = Yup.object().shape({
  email: Yup.string()
    .email('Дані введені некоректно')
    .required("Поле обов'язкове для заповнення"),
  password: Yup.string().required("Поле обов'язкове для заповнення"),
  new_password: Yup.string()
    .min(AUTH_PASSWORD_MIN_LENGTH, 'Пароль має містити не менше 8 символів')
    .matches(
      AUTH_PASSWORD_LETTER_AND_DIGIT_PATTERN,
      'Пароль має містити хоча б одну літеру та цифру'
    )
    .test(
      'bcrypt-byte-limit',
      'Пароль має містити не більше 72 байтів UTF-8',
      isWithinAuthPasswordByteLimit
    )
    .required("Поле обов'язкове для заповнення"),
  repeatPassword: Yup.string()
    .oneOf([Yup.ref('new_password')], 'Паролі повинні співпадати')
    .required("Поле обов'язкове для заповнення"),
});

export default validationLoginPassword;
