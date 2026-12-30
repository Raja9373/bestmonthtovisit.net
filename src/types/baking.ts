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
  defaultCupStandard: CupStandard;
}

export type IngredientCategory =
  | 'flours'
  | 'sugars'
  | 'fats-oils'
  | 'dairy-liquids'
  | 'leavening-salts'
  | 'nuts-chocolate';

export type CupStandard =
  | 'us-customary'
  | 'us-legal'
  | 'metric'
  | 'uk-imperial'
  | 'japanese';

export type DensitySource = 'standard' | 'king-arthur' | 'usda';

export type MeasuringMethod =
  | 'spoon-and-level'
  | 'lightly-packed'
  | 'firmly-packed'
  | 'dip-and-sweep'
  | 'liquid-eye-level'
  | 'sifted-then-measured'
  | 'level-tablespoon'
  | 'weight-recommended';

export interface FAQItem {
  q: string;
  a: string;
}

export interface Ingredient {
  slug: string;
  name: string;
  shortName: string;
  category: IngredientCategory;
  aliases: string[];
  gramsPerUsCup: number;
  gramsPerUsLegalCup: number;
  gramsPerMetricCup: number;
  gramsPerUkCup: number;
  gramsPerJpCup: number;
  kingArthurGramsPerCup: number;
  usdaGramsPerCup: number;
  gramsPerTbsp: number;
  gramsPerTsp: number;
  densityGPerMl: number;
  measuringMethod: MeasuringMethod;
  densityNote: string;
  substitutions: string[];
  tips: string[];
  popular?: boolean;
  seoTitle: string;
  seoDescription: string;
  quickAnswer: string;
  faqs: [FAQItem, FAQItem, FAQItem];
}

export type StaticPageKey =
  | 'about'
  | 'methodology'
  | 'contact'
  | 'privacy-policy'
  | 'terms';

export type RouteMatch =
  | { page: 'home'; locale: LocaleCode; subpath: '' }
  | { page: 'ingredient'; locale: LocaleCode; slug: string; subpath: string }
  | { page: 'recipe-converter'; locale: LocaleCode; subpath: '/recipe-converter' }
  | { page: 'oven-temp'; locale: LocaleCode; subpath: '/oven-temperature-converter' }
  | { page: 'pan-size'; locale: LocaleCode; subpath: '/pan-size-converter' }
  | { page: 'bakers-percentage'; locale: LocaleCode; subpath: '/bakers-percentage-calculator' }
  | { page: 'yeast-converter'; locale: LocaleCode; subpath: '/yeast-converter' }
  | { page: 'ingredients'; locale: LocaleCode; subpath: '/ingredients' }
  | { page: 'static'; locale: LocaleCode; staticKey: StaticPageKey; subpath: string }
  | { page: 'not-found'; locale: LocaleCode; subpath: string };
