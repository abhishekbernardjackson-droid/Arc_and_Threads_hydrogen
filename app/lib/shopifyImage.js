/**
 * Deterministic, lightweight Shopify CDN image URL helper.
 * Produces fast WebP-resized URLs (same URL for preload and <img> so browser
 * cache hits 100%) and preserves raw URL as an automatic error fallback.
 */
export function getOptimizedImageUrl(rawUrl, width = 600) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const url = new URL(rawUrl);
    if (url.hostname.includes('cdn.shopify.com')) {
      url.searchParams.set('width', String(width));
      url.searchParams.set('format', 'webp');
      url.searchParams.delete('height');
      url.searchParams.delete('crop');
      return url.toString();
    }
    return rawUrl;
  } catch {
    return rawUrl;
  }
}
