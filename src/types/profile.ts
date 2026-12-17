export type TAddress = {
  city?: string;
  street?: string;
  number?: string;
};

export type TUpdateProfileValues = {
  full_name?: string;
  email?: string;
  phone?: string;
  address?: TAddress;
};
