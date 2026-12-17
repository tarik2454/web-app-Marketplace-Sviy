export type TRecordId = string | number;
type TAccountReviewDirection = 'written' | 'received';
export type TRecordDirection = 'purchases' | 'sales' | TAccountReviewDirection;

export type TAccountContact = {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
};

export type TAccountOrderItem = {
  id: TRecordId;
  advertId?: number;
  name: string;
  quantity: number;
  unitPrice?: number;
  total?: number;
  imageUrl?: string;
};

export type TAccountOrderRecord = {
  id: TRecordId;
  number: string;
  status: string;
  createdAt: string;
  total?: number;
  currency: string;
  items: TAccountOrderItem[];
  paymentMethod?: string;
  delivery?: Record<string, string>;
  comment?: string;
  buyer?: TAccountContact;
  seller?: TAccountContact;
};

export type TAccountReviewRecord = {
  id: TRecordId;
  direction: TAccountReviewDirection;
  createdAt: string;
  rating: number;
  comment: string;
  status: string;
  canDelete: boolean;
  product: { id?: number; name: string; imageUrl?: string };
  author: TAccountContact;
};

export type TRecordQuery = {
  page: number;
  pageSize: number;
  search?: string;
  ordering?: string;
  direction?: TAccountReviewDirection | 'all';
  status?: string;
};

export type TRecordPage<T> = {
  results: T[];
  count: number;
  page: number;
  pageSize: number;
  paginated: boolean;
};
