const mediaBase =
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL;

const cloudinaryCloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const cloudinaryBase =
  cloudinaryCloud && /^[a-z0-9_-]+$/i.test(cloudinaryCloud)
    ? `https://res.cloudinary.com/${cloudinaryCloud}/image/upload/`
    : undefined;

function mediaUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim() || /[\\\s]/.test(value))
    return;
  if (cloudinaryBase && value.startsWith(cloudinaryBase)) {
    const url = new URL(value);
    if (url.href.startsWith(cloudinaryBase) && !url.search && !url.hash)
      return url.href;
    return;
  }
  if (!mediaBase) {
    if (value.startsWith('/media/') && !value.includes('..')) return value;
    return;
  }
  try {
    const allowed = new URL(mediaBase);
    const url = new URL(value, allowed);
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.origin !== allowed.origin ||
      url.username ||
      url.password
    )
      return;
    return url.href;
  } catch {
    return;
  }
}

export function parseProductImages(record: Record<string, unknown>): string[] {
  const images: unknown[] = [
    ...(Array.isArray(record.images) ? record.images : []),
    ...(Array.isArray(record.photos) ? record.photos : []),
  ];
  const urls = [record.image, ...images].map((item) => {
    if (item && typeof item === 'object' && 'url' in item)
      return mediaUrl(item.url);
    return mediaUrl(item);
  });
  return [...new Set(urls.filter((url): url is string => Boolean(url)))];
}
