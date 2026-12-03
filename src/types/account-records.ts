export type RecordId = string | number;
export type RecordDirection = 'purchases' | 'sales' | 'written' | 'received';

export type AccountContact = {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
};

export type AccountOrderItem = {
  id: RecordId;
  advertId?: number;
  name: string;
  quantity: number;
  unitPrice?: number;
  total?: number;
  imageUrl?: string;
};

export type AccountOrderRecord = {
  id: RecordId;
  number: string;
  status: string;
  createdAt: string;
  total?: number;
  currency: string;
  items: AccountOrderItem[];
  paymentMethod?: string;
  delivery?: Record<string, string>;
  comment?: string;
  buyer?: AccountContact;
  seller?: AccountContact;
};

export type AccountReviewRecord = {
  id: RecordId;
  direction: 'written' | 'received';
  createdAt: string;
  rating: number;
  comment: string;
  status: string;
  canDelete: boolean;
  product: { id?: number; name: string; imageUrl?: string };
  author: AccountContact;
};

export type RecordQuery = {
  page: number;
  pageSize: number;
  search?: string;
  ordering?: string;
  direction?: 'written' | 'received' | 'all';
  status?: string;
};

export type RecordPage<T> = {
  results: T[];
  count: number;
  page: number;
  pageSize: number;
  paginated: boolean;
};
