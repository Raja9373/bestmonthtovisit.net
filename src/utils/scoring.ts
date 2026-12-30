import { LocaleCode } from '../types/travel';

export type TempUnit = 'C' | 'F';

export function buildPath(locale: LocaleCode, subpath = ''): string {
  const clean = subpath.replace(/^\/+|\/+$/g, '');
  if (!clean) return `/${locale}/`;
  return `/${locale}/${clean}/`;
}

export function cToF(c: number): number {
  return Math.round((c * 9) / 5 + 32);
}

export function formatTemp(c: number, unit: TempUnit = 'C'): string {
  const val = unit === 'F' ? cToF(c) : Math.round(c);
  return `${val}°${unit}`;
}

export function formatNumber(n: number, decimals = 0): string {
  return Number(n.toFixed(decimals)).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function scoreLabel(score: number): { label: string; colorClass: string } {
  if (score >= 82) return { label: 'Ideal', colorClass: 'text-emerald-800 bg-emerald-50 border-emerald-200' };
  if (score >= 68) return { label: 'Good', colorClass: 'text-sky-800 bg-sky-50 border-sky-200' };
  if (score >= 52) return { label: 'Mixed', colorClass: 'text-amber-800 bg-amber-50 border-amber-200' };
  return { label: 'Challenging', colorClass: 'text-rose-800 bg-rose-50 border-rose-200' };
}

export function crowdLabel(crowd: number): string {
  if (crowd >= 78) return 'Peak';
  if (crowd >= 55) return 'Moderate';
  return 'Low';
}

export function uvLabel(uv: number): string {
  if (uv >= 11) return 'Extreme';
  if (uv >= 8) return 'Very High';
  if (uv >= 6) return 'High';
  if (uv >= 3) return 'Moderate';
  return 'Low';
}
