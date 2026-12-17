export type TNewAdFormValues = {
  category: string;
  subCategory: string;
  subSubCategory: string;
  name: string;
  descr: string;
  price: string;
  unit: string;
  availability: string;
  location: string;
  delivery_methods: string[];
  delivery_comment: string;
  payment_methods: string[];
  payment_card: string;
  payment_comment: string;
  photos: File[];
};
