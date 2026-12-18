import { CurrencyCode } from '../types/marketplace';

const NGN_PER_USD = 1550;

export function formatPrice(priceNgn: number, currency: CurrencyCode): string {
  if (currency === 'USD') {
    const usd = priceNgn / NGN_PER_USD;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: usd < 100 ? 2 : 0,
      maximumFractionDigits: usd < 100 ? 2 : 0,
    }).format(usd);
  }
  return `₦${new Intl.NumberFormat('en-NG', {
    maximumFractionDigits: 0,
  }).format(Math.round(priceNgn))}`;
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function generateOrderId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${num}`;
}

export function generateSku(category: string): string {
  const prefix = category.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X');
  const suffix = Math.floor(100 + Math.random() * 900);
  return `KM-${prefix}-${suffix}`;
}
