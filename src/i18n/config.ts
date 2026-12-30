import { LocaleCode, LocaleConfig, MonthSlug } from '../types/travel';

export const SITE_URL = 'https://www.bestmonthtovisit.net';
export const SITE_NAME = 'bestmonthtovisit.net';
export const TARGET_YEAR = 2027;
export const ADSENSE_CLIENT = 'ca-pub-9048615701580913';
export const SITE_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const CONTACT_EMAIL = 'editorial@bestmonthtovisit.net';
export const LAST_VERIFIED_DATE = '2026-12-30';
export const LAST_VERIFIED_LABEL = 'December 30, 2026';

export const OG_LOCALE_MAP: Record<LocaleCode, string> = {
  en: 'en_US',
  hi: 'hi_IN',
  es: 'es_ES',
  fr: 'fr_FR',
  de: 'de_DE',
  ja: 'ja_JP',
  ar: 'ar_SA',
  ur: 'ur_PK',
  pt: 'pt_BR',
  ru: 'ru_RU',
  it: 'it_IT',
  zh: 'zh_CN',
};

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

export const MONTH_LABELS: Record<MonthSlug, string> = {
  january: 'January',
  february: 'February',
  march: 'March',
  april: 'April',
  may: 'May',
  june: 'June',
  july: 'July',
  august: 'August',
  september: 'September',
  october: 'October',
  november: 'November',
  december: 'December',
};

export const MONTH_SHORT: Record<MonthSlug, string> = {
  january: 'Jan',
  february: 'Feb',
  march: 'Mar',
  april: 'Apr',
  may: 'May',
  june: 'Jun',
  july: 'Jul',
  august: 'Aug',
  september: 'Sep',
  october: 'Oct',
  november: 'Nov',
  december: 'Dec',
};

export const SUPPORTED_LOCALES: LocaleConfig[] = [
  { code: 'en', name: 'English', nativeName: 'English', hreflang: 'en', dir: 'ltr' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', hreflang: 'hi', dir: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', hreflang: 'es', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', hreflang: 'fr', dir: 'ltr' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', hreflang: 'de', dir: 'ltr' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', hreflang: 'ja', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', hreflang: 'ar', dir: 'rtl' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', hreflang: 'ur', dir: 'rtl' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', hreflang: 'pt', dir: 'ltr' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', hreflang: 'ru', dir: 'ltr' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', hreflang: 'it', dir: 'ltr' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', hreflang: 'zh', dir: 'ltr' },
];

export const LOCALE_CODES: LocaleCode[] = SUPPORTED_LOCALES.map((l) => l.code);

export const LOCALE_MAP: Record<LocaleCode, LocaleConfig> = Object.fromEntries(
  SUPPORTED_LOCALES.map((l) => [l.code, l])
) as Record<LocaleCode, LocaleConfig>;

export function isLocaleCode(val: string): val is LocaleCode {
  return LOCALE_CODES.includes(val as LocaleCode);
}

export function isMonthSlug(val: string): val is MonthSlug {
  return MONTHS.includes(val as MonthSlug);
}

export function getLocaleConfig(code: LocaleCode): LocaleConfig {
  return LOCALE_MAP[code] || LOCALE_MAP.en;
}

export function detectBrowserLocale(): LocaleCode | null {
  if (typeof navigator === 'undefined') return null;
  const list = navigator.languages && navigator.languages.length > 0 ? navigator.languages : [navigator.language];
  for (const raw of list) {
    if (!raw) continue;
    const base = raw.toLowerCase().split('-')[0];
    if (isLocaleCode(base)) return base;
  }
  return null;
}
