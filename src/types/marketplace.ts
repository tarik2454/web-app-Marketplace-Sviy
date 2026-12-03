export type Product = {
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

export type CartItem = {
  productId: number;
  quantity: number;
};

export type CartLine = CartItem & {
  product: Product;
  lineTotal: number;
};

export type CatalogueFilters = {
  category: string;
  area: string;
  availability: string;
  minPrice: string;
  maxPrice: string;
};

export type OrderFormValues = {
  name: string;
  location: string;
  deliveryPicked: string;
  city: string;
  warehouse: string;
  deliveryByAddressPicked: boolean;
  street: string;
  homeAddress: string;
  apartmentAddress: string;
  exitAddress: string;
  floorAddress: string;
  picked: string;
  comment: string;
};

export type CreateOrderRequest = {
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

export type CreatedOrder = {
  id: string | number;
  status: 'created' | 'accepted';
  total?: number;
  currency?: string;
};
