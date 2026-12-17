import * as Yup from 'yup';

import {
  AUTH_PASSWORD_MISMATCH_MESSAGE,
  AUTH_REQUIRED_FIELD_MESSAGE,
} from '@/constants/auth';
import {
  accountEmailSchema,
  newPasswordSchema,
} from '@/utils/account-form-validation';

const validationLoginPassword = Yup.object().shape({
  email: accountEmailSchema,
  password: Yup.string().required(AUTH_REQUIRED_FIELD_MESSAGE),
  new_password: newPasswordSchema.required(AUTH_REQUIRED_FIELD_MESSAGE),
  repeatPassword: Yup.string()
    .oneOf([Yup.ref('new_password')], AUTH_PASSWORD_MISMATCH_MESSAGE)
    .required(AUTH_REQUIRED_FIELD_MESSAGE),
});

export default validationLoginPassword;
