import type { LocaleCode, LocaleMeta, MonthSlug } from '../types/travel.ts';

export const SITE_URL = 'https://www.bestmonthtovisit.net';
export const TARGET_YEAR = 2027;
export const ADSENSE_CLIENT = 'ca-pub-9048615701580913';

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr', hreflang: 'en' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', dir: 'ltr', hreflang: 'hi' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr', hreflang: 'es' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr', hreflang: 'fr' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr', hreflang: 'de' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', dir: 'ltr', hreflang: 'ja' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl', hreflang: 'ar' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', dir: 'rtl', hreflang: 'ur' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', dir: 'ltr', hreflang: 'pt' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', dir: 'ltr', hreflang: 'ru' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian', dir: 'ltr', hreflang: 'it' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese', dir: 'ltr', hreflang: 'zh' },
];

export const LOCALE_MAP: Record<LocaleCode, LocaleMeta> = SUPPORTED_LOCALES.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<LocaleCode, LocaleMeta>,
);

export const MONTHS: MonthSlug[] = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

export function isValidLocale(code: string | undefined): code is LocaleCode {
  return !!code && code in LOCALE_MAP;
}

export function isValidMonth(slug: string | undefined): slug is MonthSlug {
  return !!slug && MONTHS.includes(slug as MonthSlug);
}

export function getCurrentMonthSlug(): MonthSlug {
  const idx = new Date().getMonth();
  return MONTHS[idx] ?? 'january';
}

export function detectBrowserLocale(): LocaleCode | null {
  if (typeof navigator === 'undefined') return null;
  const raw = (navigator.languages && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language]
  ).filter(Boolean);

  for (const tag of raw) {
    const base = tag.toLowerCase().split('-')[0];
    if (isValidLocale(base)) {
      return base;
    }
  }
  return null;
}
