/**
 * Ultra-Low Data WebP Image Optimizer + Hotlink Bypass via wsrv.nl
 * Hero: 720x420 WebP q=68 (~25-45KB) | Thumb: 240x180 WebP q=62 (~8-18KB)
 */
export function normalizeImageUrl(raw = '') {
  if (!raw) return '';
  const clean = String(raw).trim().replace(/&amp;/gi, '&');
  if (!clean || clean.startsWith('data:')) return '';
  if (clean.startsWith('//')) return `https:${clean}`;
  if (!/^https?:\/\//i.test(clean)) return '';
  return clean.replace(/^http:\/\//i, 'https://');
}

export function getOptimizedImageUrl(raw = '', variant = 'thumb') {
  const safe = normalizeImageUrl(raw);
  if (!safe) return '';
  // Skip already-proxied URLs
  if (safe.includes('wsrv.nl/')) return safe;

  const params =
    variant === 'hero'
      ? 'w=720&h=420&fit=cover&output=webp&q=68&we'
      : 'w=240&h=180&fit=cover&output=webp&q=62&we';

  return `https://wsrv.nl/?url=${encodeURIComponent(safe)}&${params}`;
}
