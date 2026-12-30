export type LocaleCode =
  | 'en'
  | 'hi'
  | 'es'
  | 'fr'
  | 'de'
  | 'ja'
  | 'ar'
  | 'ur'
  | 'pt'
  | 'ru'
  | 'it'
  | 'zh';

export interface LocaleConfig {
  code: LocaleCode;
  name: string;
  nativeName: string;
  hreflang: string;
  dir: 'ltr' | 'rtl';
}

export type RegionSlug =
  | 'asia'
  | 'europe'
  | 'americas'
  | 'middle-east'
  | 'africa'
  | 'oceania';

export type MonthSlug =
  | 'january'
  | 'february'
  | 'march'
  | 'april'
  | 'may'
  | 'june'
  | 'july'
  | 'august'
  | 'september'
  | 'october'
  | 'november'
  | 'december';

export type SeasonTag = 'peak' | 'shoulder' | 'off-peak';

export interface FAQItem {
  q: string;
  a: string;
}

export interface MonthlyData {
  month: MonthSlug;
  monthIndex: number; // 0..11
  highC: number;
  lowC: number;
  rainMm: number;
  rainDays: number;
  sunHours: number;
  humidityPct: number;
  seaTempC: number | null;
  uvIndex: number;
  daylightHours: number;
  crowdIndex: number; // 1..100
  priceIndex: number; // 1..100 (relative hotel/flight cost)
  season: SeasonTag;
  comfortScore: number; // 1..100
  festival: string;
  packingTip: string;
  verdict: string;
}

export interface Destination {
  slug: string;
  name: string;
  country: string;
  region: RegionSlug;
  subregion: string;
  coastal: boolean;
  tags: string[];
  lat: number;
  lon: number;
  currency: string;
  avgDailyBudgetUsd: number;
  bestMonths: MonthSlug[];
  shoulderMonths: MonthSlug[];
  rainyMonths: MonthSlug[];
  peakFestival: string;
  overview: string;
  climateType: string;
  monthly: MonthlyData[];
  seoTitle: string;
  seoDescription: string;
  quickAnswer: string;
  faqs: [FAQItem, FAQItem, FAQItem];
}

export interface ComparePreset {
  slug: string; // e.g. kyoto-vs-tokyo
  slugA: string;
  slugB: string;
  label: string;
  focus: string;
}

export type CollectionSlug =
  | 'beach-destinations'
  | 'warm-winter-escapes'
  | 'budget-friendly-destinations'
  | 'cherry-blossom-and-spring'
  | 'autumn-foliage-and-culture'
  | 'avoid-crowds-shoulder-season';

export interface CuratedCollection {
  slug: CollectionSlug;
  title: string;
  shortTitle: string;
  seoTitle: string;
  seoDescription: string;
  quickAnswer: string;
  description: string;
  filterMonths?: MonthSlug[];
  faqs: [FAQItem, FAQItem, FAQItem];
}

export type StaticPageKey =
  | 'about'
  | 'methodology'
  | 'editorial-policy'
  | 'contact'
  | 'privacy-policy'
  | 'terms';

export type RouteMatch =
  | { page: 'home'; locale: LocaleCode; subpath: '' }
  | { page: 'destination'; locale: LocaleCode; slug: string; subpath: string }
  | { page: 'destination-month'; locale: LocaleCode; slug: string; month: MonthSlug; subpath: string }
  | { page: 'month-hub'; locale: LocaleCode; month: MonthSlug; subpath: string }
  | { page: 'compare'; locale: LocaleCode; presetSlug: string; subpath: string }
  | { page: 'best-for-index'; locale: LocaleCode; subpath: 'best-for' }
  | { page: 'collection'; locale: LocaleCode; collectionSlug: CollectionSlug; subpath: string }
  | { page: 'region'; locale: LocaleCode; regionSlug: RegionSlug; subpath: string }
  | { page: 'static'; locale: LocaleCode; staticKey: StaticPageKey; subpath: string }
  | { page: 'not-found'; locale: LocaleCode; subpath: string };
