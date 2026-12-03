import { parsePositiveId } from '@/utils/positive-id';
import { isJsonRecord } from '@/utils/json-record';
import { API } from './client';
import type { CatalogCategory } from '@/types/catalogue';

function parseCategory(value: unknown): CatalogCategory {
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

function getCatalogCategories(data: unknown): CatalogCategory[] {
  const results = isJsonRecord(data) ? data.results : data;
  if (!Array.isArray(results)) {
    throw new Error('Не вдалося прочитати каталог категорій.');
  }
  return results.map(parseCategory);
}

export async function requestCategories(): Promise<CatalogCategory[]> {
  const response = await API.get<unknown>('/api/catalog/category/');
  return getCatalogCategories(response.data);
}
