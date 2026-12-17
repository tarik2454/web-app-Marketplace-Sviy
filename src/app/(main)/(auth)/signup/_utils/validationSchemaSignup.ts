import * as Yup from 'yup';

import {
  AUTH_PASSWORD_MISMATCH_MESSAGE,
  AUTH_REQUIRED_FIELD_MESSAGE,
} from '@/constants/auth';
import {
  accountEmailSchema,
  accountNameSchema,
  accountPhoneSchema,
  newPasswordSchema,
} from '@/utils/account-form-validation';

const validationSchemaSignup = Yup.object().shape({
  full_name: accountNameSchema,
  email: accountEmailSchema,
  phone: accountPhoneSchema,
  password: newPasswordSchema.required(AUTH_REQUIRED_FIELD_MESSAGE),
  passwordRepeat: Yup.string()
    .oneOf([Yup.ref('password')], AUTH_PASSWORD_MISMATCH_MESSAGE)
    .required(AUTH_REQUIRED_FIELD_MESSAGE),
  // chekSignUp: Yup.boolean()
  //   .oneOf([true], 'Необхідно підтвердити згоду')
  //   .required('Необхідно підтвердити згоду'),
});

export default validationSchemaSignup;
