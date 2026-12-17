import * as Yup from 'yup';

import { AUTH_REQUIRED_FIELD_MESSAGE } from '@/constants/auth';
import {
  accountNameSchema,
  accountPhoneSchema,
} from '@/utils/account-form-validation';

const profileValidationSchema = Yup.object().shape({
  full_name: accountNameSchema,
  lastName: Yup.string()
    .min(2, 'Прізвище повинно бути не менше 2 символів')
    .required(AUTH_REQUIRED_FIELD_MESSAGE),
  address: Yup.object().shape({
    city: Yup.string()
      .min(2, 'Місто повинно бути не менше 2 символів')
      .required(AUTH_REQUIRED_FIELD_MESSAGE),
    street: Yup.string()
      .min(2, 'Вулиця повинна бути не менше 2 символів')
      .required(AUTH_REQUIRED_FIELD_MESSAGE),
    number: Yup.string()
      .min(1, 'Номер повинен бути не менше 1 символу')
      .required('Номер'),
  }),
  phone: accountPhoneSchema,
});

export default profileValidationSchema;
