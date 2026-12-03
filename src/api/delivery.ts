export type DirectoryKind = 'cities' | 'warehouses' | 'streets';

export interface DirectoryEntry {
  ref: string;
  name: string;
}

export async function getDirectory(kind: DirectoryKind, city: string, signal: AbortSignal) {
  const params = new URLSearchParams({ kind });
  if (city) params.set('city', city);
  const response = await fetch('/api/delivery?' + params, { signal });
  if (!response.ok) throw new Error('Не вдалося завантажити довідник доставки.');
  return await response.json() as DirectoryEntry[];
}
