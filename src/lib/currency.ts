import { Currency } from '@/types/payment';

export const CURRENCY_DECIMALS: Record<string, number> = {
  EUR: 2,
  USD: 2,
  USDC: 6,
  USDT: 6,
  BTC: 8,
  ETH: 18,
};

export const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: '€',
  USD: '$',
  USDC: 'USDC',
  USDT: 'USDT',
  BTC: '₿',
  ETH: 'Ξ',
};

export function formatCurrency(amount: number, currency: string): string {
  const decimals = CURRENCY_DECIMALS[currency] || 2;
  const symbol = CURRENCY_SYMBOLS[currency] || currency;
  
  // Handle fiat currencies with Intl.NumberFormat
  if (currency === 'EUR' || currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);
  }
  
  // Handle cryptocurrencies with custom formatting
  const formattedAmount = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: Math.min(decimals, 8), // Limit display decimals for readability
    maximumFractionDigits: Math.min(decimals, 8),
  }).format(amount);
  
  return `${formattedAmount} ${symbol}`;
}

export function sanitizeAmount(value: string, currency: string): string {
  const decimals = CURRENCY_DECIMALS[currency] || 2;
  const regex = new RegExp(`^\\d*\\.?\\d{0,${decimals}}$`);
  
  if (regex.test(value)) {
    return value;
  }
  
  // Remove extra decimal places
  const parts = value.split('.');
  if (parts.length > 2) {
    return parts[0] + '.' + parts[1];
  }
  
  if (parts[1] && parts[1].length > decimals) {
    return parts[0] + '.' + parts[1].substring(0, decimals);
  }
  
  return value;
}

export function validateAmount(amount: number): boolean {
  return amount > 0 && amount <= 1_000_000;
}