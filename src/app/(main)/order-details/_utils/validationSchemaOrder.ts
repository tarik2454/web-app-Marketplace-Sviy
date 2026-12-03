import * as yup from 'yup';

export const orderSchema = yup.object().shape({
  name: yup.string().required("Введіть ім'я"),
  location: yup.string().required('Вкажіть ваше місто'),
  deliveryPicked: yup.string().required('Треба обрати спосіб доставки'),
  deliveryByAddressPicked: yup.boolean(),
  city: yup.string().when('deliveryPicked', {
    is: 'Доставка на Нову Пошту',
    then: schema => schema.required('Треба вказати місто доставки'),
    otherwise: schema => schema,
  }),
  warehouse: yup.string().when(['deliveryPicked', 'deliveryByAddressPicked'], {
    is: (deliveryPicked: string, deliveryByAddressPicked: boolean) =>
      deliveryPicked === 'Доставка на Нову Пошту' && !deliveryByAddressPicked,
    then: schema => schema.required('Треба обрати відділення'),
    otherwise: schema => schema,
  }),
  street: yup.string().when(['deliveryPicked', 'deliveryByAddressPicked'], {
    is: (deliveryPicked: string, deliveryByAddressPicked: boolean) =>
      deliveryPicked === 'Доставка на Нову Пошту' && deliveryByAddressPicked,
    then: schema => schema.required('Треба ввести адресу'),
    otherwise: schema => schema,
  }),
  homeAddress: yup.string().when(['deliveryPicked', 'deliveryByAddressPicked'], {
    is: (deliveryPicked: string, deliveryByAddressPicked: boolean) =>
      deliveryPicked === 'Доставка на Нову Пошту' && deliveryByAddressPicked,
    then: schema => schema.required('Треба ввести номер будинку'),
    otherwise: schema => schema,
  }),
  picked: yup.string().required('Треба обрати спосіб оплати'),
});
