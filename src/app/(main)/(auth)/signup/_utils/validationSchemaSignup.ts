import * as Yup from 'yup';
import {
  AUTH_PASSWORD_LETTER_AND_DIGIT_PATTERN,
  AUTH_PASSWORD_MIN_LENGTH,
  isWithinAuthPasswordByteLimit,
} from '@/constants/auth';

const phoneRegExp =
  /^\+?\s*3\s*8\s*0\s*\d\s*\d\s*\d\s*\d\s*\d\s*\d\s*\d\s*\d\s*\d$/;

const validationSchemaSignup = Yup.object().shape({
  full_name: Yup.string()
    .min(2, "Ім'я повинно бути не менше 2 символів")
    .required("Поле обов'язкове для заповнення"),
  email: Yup.string()
    .email('Дані введені некоректно')
    .required("Поле обов'язкове для заповнення"),
  phone: Yup.string()
    .matches(
      /^\+38 \(\d{3}\) \d{3} \d{2}\d{2}$/,
      'Телефон повинен бути у форматі +38 (000) 000 0000'
    )
    .required("Поле обов'язкове для заповнення"),
  password: Yup.string()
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
  passwordRepeat: Yup.string()
    .oneOf([Yup.ref('password')], 'Паролі повинні співпадати')
    .required("Поле обов'язкове для заповнення"),
  // chekSignUp: Yup.boolean()
  //   .oneOf([true], 'Необхідно підтвердити згоду')
  //   .required('Необхідно підтвердити згоду'),
});

export default validationSchemaSignup;
