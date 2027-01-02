import type { Product, StorePlatform } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function getDiscountPercent(price: number, originalPrice: number): number {
  const deal = Number(price);
  const mrp = Number(originalPrice);
  if (!Number.isFinite(mrp) || !Number.isFinite(deal) || mrp <= deal || deal <= 0) {
    return 0;
  }
  return Math.round(((mrp - deal) / mrp) * 100);
}

export function normalizeCode(raw: string): string {
  const cleaned = raw.trim().replace(/^#+/, '').toUpperCase();
  return cleaned ? `#${cleaned}` : '';
}

export function matchesProductSearch(product: Product, query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;

  const bareQuery = trimmed.replace(/^#+/, '');
  const code = String(product.code || '').toLowerCase();
  const bareCode = code.replace(/^#+/, '');

  return (
    (Boolean(bareQuery) && bareCode.includes(bareQuery)) ||
    code.includes(trimmed) ||
    String(product.title || '').toLowerCase().includes(trimmed) ||
    String(product.platform || '').toLowerCase().includes(trimmed) ||
    String(product.style_type || product.category || '').toLowerCase().includes(trimmed) ||
    String(product.item_slot || '').toLowerCase().includes(trimmed) ||
    String(product.highlight || '').toLowerCase().includes(trimmed)
  );
}

export function sanitizeExternalUrl(raw: string): string | null {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const AMAZON_AFFILIATE_TAG = 'lootvaultai-21';

export function appendAmazonAffiliateTag(raw: string): string | null {
  const safe = sanitizeExternalUrl(raw);
  if (!safe) return null;
  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.toLowerCase();
    const isAmazon = /(^|\.)amazon\./.test(host) || /(^|\.)amzn\.in$/.test(host);
    if (isAmazon && !parsed.searchParams.has('tag')) {
      parsed.searchParams.set('tag', AMAZON_AFFILIATE_TAG);
    }
    return parsed.toString();
  } catch {
    return safe;
  }
}

export function detectStorePlatform(raw: string): StorePlatform {
  try {
    const host = new URL(raw).hostname.toLowerCase();
    if (host.includes('myntra')) return 'Myntra';
    if (host.includes('flipkart')) return 'Flipkart';
    if (host.includes('meesho')) return 'Meesho';
    return 'Amazon';
  } catch {
    return 'Amazon';
  }
}

export function getProductImages(product: Product): string[] {
  const seen = new Set<string>();
  const urls: string[] = [];

  const pushIfValid = (raw: unknown) => {
    if (typeof raw !== 'string') return;
    const valid = sanitizeExternalUrl(raw);
    if (valid && !seen.has(valid)) {
      seen.add(valid);
      urls.push(valid);
    }
  };

  pushIfValid(product.image_url);

  if (Array.isArray(product.extra_images)) {
    for (const img of product.extra_images) {
      pushIfValid(img);
    }
  } else if (typeof product.extra_images === 'string') {
    try {
      const parsed = JSON.parse(product.extra_images);
      if (Array.isArray(parsed)) {
        for (const img of parsed) pushIfValid(img);
      }
    } catch {
      // ignore invalid JSON
    }
  }

  return urls;
}

export function getNextProductCode(products: Product[]): string {
  let maxNum = 100;
  for (const p of products) {
    const match = String(p.code || '').match(/\d+/);
    if (match) {
      const n = Number(match[0]);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return `#${maxNum + 1}`;
}
