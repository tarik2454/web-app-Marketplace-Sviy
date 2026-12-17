export function parsePositiveId(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) {
    return value;
  }
  if (typeof value === 'string' && /^\d+$/.test(value)) {
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
  }
  return undefined;
}

export function parseRouteId(
  value: string | string[] | undefined
): number | null {
  return parsePositiveId(Array.isArray(value) ? value[0] : value) ?? null;
}
