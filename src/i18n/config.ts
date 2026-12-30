import { CupStandard, LocaleCode, LocaleConfig } from '../types/baking';

export const SITE_URL = 'https://www.bakingconverter.org';
export const SITE_NAME = 'bakingconverter.org';
export const TARGET_YEAR = 2027;
export const ADSENSE_CLIENT = 'ca-pub-9048615701580913';

export const SUPPORTED_LOCALES: LocaleConfig[] = [
  { code: 'en', name: 'English', nativeName: 'English', hreflang: 'en', dir: 'ltr', defaultCupStandard: 'us-customary' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', hreflang: 'hi', dir: 'ltr', defaultCupStandard: 'metric' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', hreflang: 'es', dir: 'ltr', defaultCupStandard: 'metric' },
  { code: 'fr', name: 'French', nativeName: 'Français', hreflang: 'fr', dir: 'ltr', defaultCupStandard: 'metric' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', hreflang: 'de', dir: 'ltr', defaultCupStandard: 'metric' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', hreflang: 'ja', dir: 'ltr', defaultCupStandard: 'japanese' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', hreflang: 'ar', dir: 'rtl', defaultCupStandard: 'metric' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', hreflang: 'ur', dir: 'rtl', defaultCupStandard: 'metric' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', hreflang: 'pt', dir: 'ltr', defaultCupStandard: 'metric' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', hreflang: 'ru', dir: 'ltr', defaultCupStandard: 'metric' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', hreflang: 'it', dir: 'ltr', defaultCupStandard: 'metric' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', hreflang: 'zh', dir: 'ltr', defaultCupStandard: 'metric' },
];

export const LOCALE_CODES: LocaleCode[] = SUPPORTED_LOCALES.map((l) => l.code);

export const LOCALE_MAP: Record<LocaleCode, LocaleConfig> = Object.fromEntries(
  SUPPORTED_LOCALES.map((l) => [l.code, l])
) as Record<LocaleCode, LocaleConfig>;

export function isLocaleCode(value: string): value is LocaleCode {
  return LOCALE_CODES.includes(value as LocaleCode);
}

export function getLocaleConfig(code: LocaleCode): LocaleConfig {
  return LOCALE_MAP[code] || LOCALE_MAP.en;
}

export function getDefaultCupStandard(code: LocaleCode): CupStandard {
  return getLocaleConfig(code).defaultCupStandard;
}

export function detectBrowserLocale(): LocaleCode | null {
  if (typeof navigator === 'undefined') return null;
  const candidates = navigator.languages && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language];

  for (const raw of candidates) {
    if (!raw) continue;
    const base = raw.toLowerCase().split('-')[0];
    if (isLocaleCode(base)) {
      return base;
    }
  }
  return null;
}
