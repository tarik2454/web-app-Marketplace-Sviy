import * as Yup from 'yup';

import { isSupportedAdPhoto, isValidAdPhotoSize } from './adPhoto';
import {
  AD_PHOTO_FORMAT_ERROR,
  MAX_AD_PHOTOS,
  MAX_AD_PHOTO_SIZE_LABEL,
} from '../_constants/ad-photo';
import {
  NEW_AD_DELIVERY_METHODS,
  NEW_AD_PAYMENT_METHODS,
} from '../_constants/form-options';

const validationSchemaNewAd = Yup.object({
  category: Yup.string()
    .matches(/^\d+$/, 'Оберіть категорію.')
    .required('Категорія обов’язкова.'),
  subCategory: Yup.string(),
  subSubCategory: Yup.string(),
  name: Yup.string()
    .trim()
    .min(2, 'Назва повинна містити принаймні 2 символи.')
    .max(70, 'Назва не повинна перевищувати 70 символів.')
    .required('Назва оголошення обов’язкова.'),
  descr: Yup.string()
    .trim()
    .min(2, 'Опис має містити принаймні 2 символи.')
    .max(1024, 'Опис не повинен перевищувати 1024 символи.')
    .required('Опис обов’язковий.'),
  price: Yup.string()
    .trim()
    .matches(
      /^(?:0|[1-9]\d*)(?:[.,]\d{1,2})?$/,
      'Введіть суму числом, наприклад 250 або 250,50.'
    )
    .test('positive-price', 'Вартість має бути більшою за 0.', (value) =>
      value ? Number(value.replace(',', '.')) > 0 : true
    )
    .required('Вартість обов’язкова.'),
  unit: Yup.string(),
  availability: Yup.string().required('Оберіть наявність товару.'),
  location: Yup.string().required('Оберіть місце розташування товару.'),
  delivery_methods: Yup.array()
    .of(Yup.string().oneOf(Object.values(NEW_AD_DELIVERY_METHODS)))
    .min(1, 'Оберіть хоча б один спосіб доставки.')
    .required('Оберіть спосіб доставки.'),
  delivery_comment: Yup.string()
    .trim()
    .max(256, 'Коментар не повинен перевищувати 256 символів.'),
  payment_methods: Yup.array()
    .of(Yup.string().oneOf(Object.values(NEW_AD_PAYMENT_METHODS)))
    .required(),
  payment_card: Yup.string().when('payment_methods', {
    is: (methods: string[] | undefined) =>
      methods?.includes(NEW_AD_PAYMENT_METHODS.card),
    then: (schema) =>
      schema
        .required('Вкажіть номер картки.')
        .matches(/^\d{16}$/, 'Номер картки має містити 16 цифр.'),
    otherwise: (schema) => schema,
  }),
  payment_comment: Yup.string()
    .trim()
    .max(256, 'Коментар не повинен перевищувати 256 символів.'),
  photos: Yup.array()
    .of(
      Yup.mixed<File>()
        .required('Виберіть фото.')
        .test(
          'photo-size',
          `Фото має бути непорожнім і важити не більше ${MAX_AD_PHOTO_SIZE_LABEL}.`,
          (file) => !file || isValidAdPhotoSize(file)
        )
        .test(
          'photo-format',
          AD_PHOTO_FORMAT_ERROR,
          (file) => !file || isSupportedAdPhoto(file)
        )
    )
    .min(1, 'Додайте хоча б одне фото товару.')
    .max(MAX_AD_PHOTOS, `Можна додати не більше ${MAX_AD_PHOTOS} фото.`)
    .required('Додайте хоча б одне фото товару.'),
});

export default validationSchemaNewAd;
