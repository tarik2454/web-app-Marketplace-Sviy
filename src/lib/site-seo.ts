export function getSiteOrigin(): string | null {
  const configured = process.env.APP_ORIGIN?.trim();
  if (!configured) return null;

  try {
    const url = new URL(configured);
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.pathname !== '/' ||
      url.search ||
      url.hash
    ) {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

export function isIndexableSite(): boolean {
  return (
    process.env.NODE_ENV === 'production' &&
    (process.env.VERCEL_ENV
      ? process.env.VERCEL_ENV === 'production'
      : process.env.SITE_INDEXABLE === 'true') &&
    getSiteOrigin() !== null
  );
}
