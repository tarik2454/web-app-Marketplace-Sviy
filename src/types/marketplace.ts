export type TProduct = {
  imageUrls: string[];
  id: number;
  name: string;
  description: string;
  price: number;
  unit: string;
  availability: string;
  location: string;
  ownerId?: number;
  categoryId?: number;
  createdAt?: string;
};

export type TCartItem = {
  productId: number;
  quantity: number;
};

export type TCartLine = TCartItem & {
  product: TProduct;
  lineTotal: number;
};

export type TCatalogueFilters = {
  category: string;
  area: string;
  availability: string;
  minPrice: string;
  maxPrice: string;
};

export type TCreateOrderRequest = {
  items: Array<{ product_id: number; quantity: number }>;
  customer: { name: string; location: string };
  delivery: {
    method: string;
    city?: string;
    warehouse?: string;
    street?: string;
    home_address?: string;
    apartment_address?: string;
    entrance?: string;
    floor?: string;
  };
  payment_method: string;
  comment: string;
};

export type TCreatedOrder = {
  id: string | number;
  status: 'created' | 'accepted';
  total?: number;
  currency?: string;
};
