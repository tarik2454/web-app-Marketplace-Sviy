export type Address = {
  city?: string;
  street?: string;
  number?: string;
};

export type FormPersonalDataValues = {
  full_name: string;
  lastName?: string;
  address?: Address;
  phone: string;
  email: string;
};

export interface UpdateProfileValues {
  full_name?: string;
  email?: string;
  phone?: string;
  address?: Address;
}
