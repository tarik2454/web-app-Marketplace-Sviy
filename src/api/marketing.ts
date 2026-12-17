import { API } from './client';

type TAdvertisingInquiry = { email: string; phone: string; text: string };

export async function submitAdvertisingInquiry(
  inquiry: TAdvertisingInquiry
): Promise<void> {
  const response = await API.post('/api/marketing/inquiries/', inquiry);
  if (response.status !== 201 && response.status !== 202) {
    throw new Error('Сервер не підтвердив прийняття запиту.');
  }
}
