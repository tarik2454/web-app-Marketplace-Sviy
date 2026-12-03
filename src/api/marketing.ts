import { API } from './client';

type AdvertisingInquiry = { email: string; phone: string; text: string };

export async function submitAdvertisingInquiry(inquiry: AdvertisingInquiry): Promise<void> {
  const response = await API.post('/api/marketing/inquiries/', inquiry);
  if (response.status !== 201 && response.status !== 202) {
    throw new Error('Сервер не підтвердив прийняття запиту.');
  }
}
