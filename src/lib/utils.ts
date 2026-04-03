import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumberWithDots(value: number | string): string {
  if (value === undefined || value === null || value === '') return '';
  const num = typeof value === 'string' ? value.replace(/\D/g, '') : Math.floor(value).toString();
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function parseNumberFromDots(value: string): number {
  if (!value) return 0;
  return parseInt(value.replace(/\./g, ''), 10) || 0;
}

export function formatCurrency(value: number, currency: string = 'COP'): string {
  const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '$';
  const formatted = value.toLocaleString('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return `${symbol}${formatted}`;
}
