import * as Yup from 'yup';

import {
  AUTH_PASSWORD_MIN_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH_MESSAGE,
  AUTH_REQUIRED_FIELD_MESSAGE,
} from '@/constants/auth';
import { accountEmailSchema } from '@/utils/account-form-validation';

const validationSchemaSignin = Yup.object().shape({
  email: accountEmailSchema,
  password: Yup.string()
    .min(AUTH_PASSWORD_MIN_LENGTH, AUTH_PASSWORD_MIN_LENGTH_MESSAGE)
    .matches(/[a-zA-Z]/, 'Пароль має містити хоча б одну літеру')
    .matches(/\d/, 'Пароль має містити хоча б одну цифру')
    .required(AUTH_REQUIRED_FIELD_MESSAGE),
  // chekSignIn: Yup.boolean(),
});

export default validationSchemaSignin;
