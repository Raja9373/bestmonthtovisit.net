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

export type Region =
  | 'Asia'
  | 'Europe'
  | 'Americas'
  | 'Middle East'
  | 'Oceania'
  | 'Africa';

export type SeasonTag = 'peak' | 'shoulder' | 'off-season' | 'avoid';

export type WeatherFeel = 'cool' | 'mild' | 'warm' | 'hot';

export type BudgetTier = 'budget' | 'mid-range' | 'luxury';

export interface FestivalEvent {
  name: string;
  month: MonthSlug;
  dates: string;
  impact: 'High' | 'Moderate' | 'Low';
  note: string;
}

export interface MonthlyData {
  month: MonthSlug;
  highC: number;
  lowC: number;
  rainDays: number;
  rainMm: number;
  humidityPct: number;
  sunshineHrs: number;
  daylightHrs: number;
  uvIndex: number;
  seaTempC: number | null;
  crowdIndex: number; // 1-100 (100 = peak crowd)
  priceIndex: number; // 1-100 (100 = highest hotel/flight price)
  weatherScore: number; // 1-100 (100 = ideal conditions)
  season: SeasonTag;
  warningTag?: string; // e.g., "Monsoon", "Extreme Heat", "Typhoon Risk", "Peak Price Spike"
  summary: string;
  packingExtras: string[];
}

export interface SubRegionInfo {
  name: string;
  climateNote: string;
  bestMonths: MonthSlug[];
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: Region;
  coordinates: {
    lat: number;
    lng: number;
  };
  isCoastal: boolean;
  climateZone: string;
  currency: string;
  budgetTier: BudgetTier;
  avgDailyBudgetUsd: number;
  bestMonths: MonthSlug[];
  shoulderMonths: MonthSlug[];
  avoidMonths: MonthSlug[];
  imageUrl?: string;
  accentTone: 'lapis' | 'teal' | 'slate' | 'ochre' | 'forest' | 'burgundy';
  tagline: string;
  overview: string;
  seoTitle?: string;
  seoDescription?: string;
  quickAnswer?: string;
  faqs?: FAQItem[];
  subRegions?: SubRegionInfo[];
  festivals: FestivalEvent[];
  months: MonthlyData[]; // Always 12 items ordered january -> december
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface LocaleMeta {
  code: LocaleCode;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
  hreflang: string;
}

export type TempUnit = 'C' | 'F';

export interface RouteMatch {
  locale: LocaleCode;
  page:
    | 'home'
    | 'destination'
    | 'destination-month'
    | 'month-hub'
    | 'compare'
    | 'best-for-index'
    | 'best-for'
    | 'region'
    | 'about'
    | 'methodology'
    | 'contact'
    | 'privacy-policy'
    | 'terms'
    | 'not-found';
  slug?: string;
  month?: MonthSlug;
  cityA?: string;
  cityB?: string;
  cityC?: string;
  collectionSlug?: string;
  regionSlug?: string;
}
