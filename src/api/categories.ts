import type { TCatalogCategory } from '@/types/catalogue';
import { isJsonRecord } from '@/utils/json-record';
import { parsePositiveId } from '@/utils/positive-id';

import { API } from './client';

function parseCategory(value: unknown): TCatalogCategory {
  if (!isJsonRecord(value)) {
    throw new Error('Каталог має неочікуваний формат.');
  }

  const id = parsePositiveId(value.id);
  if (
    id === undefined ||
    typeof value.name !== 'string' ||
    value.name.trim().length === 0
  ) {
    throw new Error('Каталог має неочікуваний формат.');
  }

  const subCategories = value.sub_categories ?? [];
  if (!Array.isArray(subCategories)) {
    throw new Error('Каталог має неочікуваний формат.');
  }

  return {
    id,
    name: value.name,
    sub_categories: subCategories.map(parseCategory),
  };
}

function getCatalogCategories(data: unknown): TCatalogCategory[] {
  const results = isJsonRecord(data) ? data.results : data;
  if (!Array.isArray(results)) {
    throw new Error('Не вдалося прочитати каталог категорій.');
  }
  return results.map(parseCategory);
}

export async function requestCategories(): Promise<TCatalogCategory[]> {
  const response = await API.get<unknown>('/api/catalog/category/');
  return getCatalogCategories(response.data);
}
