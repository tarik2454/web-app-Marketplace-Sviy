function parseCataloguePrice(value: string): string | null {
  const price = value.trim().replace(',', '.');
  if (price === '') return '';
  if (
    !/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(price) ||
    !Number.isFinite(Number(price))
  )
    return null;
  return price
    .replace(/^\./, '0.')
    .replace(/\.$/, '')
    .replace(/^0+(?=\d)/, '');
}

export function parseCataloguePriceRange(min: string, max: string) {
  const minPrice = parseCataloguePrice(min);
  const maxPrice = parseCataloguePrice(max);
  if (minPrice === null || maxPrice === null) return null;
  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) return null;
  return { minPrice, maxPrice };
}
