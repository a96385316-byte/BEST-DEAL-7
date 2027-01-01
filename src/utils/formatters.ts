import type { Product } from '../types';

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
