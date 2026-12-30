import { LocaleCode, RegionSlug } from '../types/travel';

export interface Translations {
  siteTagline: string;
  navDestinations: string;
  navMonths: string;
  navBestFor: string;
  navCompare: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  quickAnswerLabel: string;
  faqHeading: string;
  bestTimeHeading: string;
  exploreByMonth: string;
  curatedHubsHeading: string;
  regionsHeading: string;
  comparisonsHeading: string;
  comfortScoreLabel: string;
  crowdLabel: string;
  priceLabel: string;
  rainLabel: string;
  sunLabel: string;
  seaTempLabel: string;
  languageBannerText: string;
  languageBannerSwitch: string;
  languageBannerDismiss: string;
  footerDestinations: string;
  footerHubs: string;
  footerRegions: string;
  footerCompany: string;
  notFoundTitle: string;
  notFoundDesc: string;
  backHome: string;
  regions: Record<RegionSlug, string>;
}

const EN: Translations = {
  siteTagline: 'Global Climate & Travel Timing Atlas',
  navDestinations: 'Destinations',
  navMonths: 'By Month',
  navBestFor: 'Best For',
  navCompare: 'Compare',
  heroTitle: 'Best Month to Visit Anywhere on Earth',
  heroSubtitle: 'Compare 12-month weather, rainfall, sea temperatures, crowds, and travel costs across 150 destinations for 2027.',
  searchPlaceholder: 'Search 150 destinations (e.g. Kyoto, Bali, Lisbon)...',
  quickAnswerLabel: 'Quick Answer',
  faqHeading: 'Frequently Asked Questions',
  bestTimeHeading: '12-Month Climate & Comfort Breakdown',
  exploreByMonth: 'Where to Go by Month',
  curatedHubsHeading: 'Seasonal & Travel-Style Collections',
  regionsHeading: 'Explore by World Region',
  comparisonsHeading: 'Head-to-Head Destination Comparisons',
  comfortScoreLabel: 'Comfort Score',
  crowdLabel: 'Crowds',
  priceLabel: 'Budget Index',
  rainLabel: 'Rainfall',
  sunLabel: 'Sunshine',
  seaTempLabel: 'Sea Temp',
  languageBannerText: 'We detected your browser prefers',
  languageBannerSwitch: 'Switch language',
  languageBannerDismiss: 'Keep English',
  footerDestinations: 'Top Destinations',
  footerHubs: 'Seasonal Collections',
  footerRegions: 'World Regions',
  footerCompany: 'Trust & Methodology',
  notFoundTitle: 'Destination or Page Not Found',
  notFoundDesc: 'The travel guide route you requested does not exist. Use the links below to browse 150 destinations or 12 monthly climate hubs.',
  backHome: 'Back to Travel Atlas',
  regions: {
    asia: 'Asia',
    europe: 'Europe',
    americas: 'Americas',
    'middle-east': 'Middle East',
    africa: 'Africa',
    oceania: 'Oceania',
  },
};

export const TRANSLATIONS: Record<LocaleCode, Translations> = {
  en: EN,
  hi: {
    ...EN,
    siteTagline: 'वैश्विक मौसम और यात्रा समय गाइड',
    navDestinations: 'गंतव्य',
    navMonths: 'महीने के अनुसार',
    navBestFor: 'श्रेणियां',
    navCompare: 'तुलना करें',
    heroTitle: 'दुनिया में घूमने का सबसे अच्छा महीना',
    heroSubtitle: '2027 के लिए 150 वैश्विक गंतव्यों के मासिक मौसम, बारिश, भीड़ और यात्रा बजट की तुलना करें।',
    searchPlaceholder: '150 गंतव्य खोजें...',
    quickAnswerLabel: 'त्वरित उत्तर',
    faqHeading: 'अक्सर पूछे जाने वाले प्रश्न',
    backHome: 'होम पेज पर जाएं',
  },
  es: {
    ...EN,
    siteTagline: 'Atlas Climático y Calendario de Viajes',
    navDestinations: 'Destinos',
    navMonths: 'Por Mes',
    navBestFor: 'Colecciones',
    navCompare: 'Comparar',
    heroTitle: 'Mejor Mes para Visitar Cualquier Destino',
    heroSubtitle: 'Compara clima, lluvia, temperatura del mar, multitudes y precios en 150 destinos para 2027.',
    searchPlaceholder: 'Buscar entre 150 destinos...',
    quickAnswerLabel: 'Respuesta Rápida',
    faqHeading: 'Preguntas Frecuentes',
    backHome: 'Volver al Inicio',
  },
  fr: {
    ...EN,
    siteTagline: 'Atlas Climatique de Voyage',
    navDestinations: 'Destinations',
    navMonths: 'Par Mois',
    navBestFor: 'Thèmes',
    navCompare: 'Comparer',
    heroTitle: 'Meilleur Mois pour Partir Partout dans le Monde',
    heroSubtitle: 'Comparez météo, pluies, mer, affluence et budget sur 150 destinations pour 2027.',
    searchPlaceholder: 'Rechercher parmi 150 destinations...',
    quickAnswerLabel: 'Réponse Rapide',
    faqHeading: 'Questions Fréquentes',
    backHome: "Retour à l'accueil",
  },
  de: {
    ...EN,
    siteTagline: 'Weltweiter Klima- & Reisezeit-Atlas',
    navDestinations: 'Reiseziele',
    navMonths: 'Nach Monat',
    navBestFor: 'Kategorien',
    navCompare: 'Vergleichen',
    heroTitle: 'Beste Reisezeit für 150 Traumziele',
    heroSubtitle: 'Vergleichen Sie Wetter, Regen, Wassertemperatur, Besucherandrang und Preise für 2027.',
    searchPlaceholder: '150 Reiseziele suchen...',
    quickAnswerLabel: 'Kurzantwort',
    faqHeading: 'Häufige Fragen',
    backHome: 'Zur Startseite',
  },
  ja: {
    ...EN,
    siteTagline: '世界のベストシーズン・気候ガイド',
    navDestinations: '目的地',
    navMonths: '月別ガイド',
    navBestFor: 'テーマ別',
    navCompare: '比較',
    heroTitle: '世界150都市のベストシーズン比較',
    heroSubtitle: '2027年の気温・降水量・海水温・混雑度・予算を12か月分グラフでチェック。',
    searchPlaceholder: '150都市を検索...',
    quickAnswerLabel: 'クイックアンサー',
    faqHeading: 'よくある質問',
    backHome: 'ホームへ戻る',
  },
  ar: {
    ...EN,
    siteTagline: 'أطلس المناخ وتوقيت السفر العالمي',
    navDestinations: 'الوجهات',
    navMonths: 'حسب الشهر',
    navBestFor: 'مجموعات',
    navCompare: 'مقارنة',
    heroTitle: 'أفضل شهر لزيارة 150 وجهة عالمية',
    heroSubtitle: 'قارن الطقس الشهري والأمطار ودرجة حرارة البحر والازدحام والميزانية لعام 2027.',
    searchPlaceholder: 'ابحث في 150 وجهة...',
    quickAnswerLabel: 'إجابة سريعة',
    faqHeading: 'الأسئلة الشائعة',
    backHome: 'العودة إلى الرئيسية',
    regions: {
      asia: 'آسيا',
      europe: 'أوروبا',
      americas: 'الأمريكتان',
      'middle-east': 'الشرق الأوسط',
      africa: 'أفريقيا',
      oceania: 'أوقيانوسيا',
    },
  },
  ur: {
    ...EN,
    siteTagline: 'عالمی موسم اور سفری وقت کا گائیڈ',
    navDestinations: 'مقامات',
    navMonths: 'مہینے کے لحاظ سے',
    navBestFor: 'مجموعے',
    navCompare: 'موازنہ',
    heroTitle: 'دنیا کے 150 مقامات گھومنے کا بہترین مہینہ',
    heroSubtitle: '2027 کے لیے ماہانہ موسم، بارش، رش اور بجٹ کا آسان موازنہ کریں۔',
    searchPlaceholder: '150 مقامات تلاش کریں...',
    quickAnswerLabel: 'فوری جواب',
    faqHeading: 'اکثر پوچھے گئے سوالات',
    backHome: 'ہوم پیج پر واپس جائیں',
    regions: {
      asia: 'ایشیا',
      europe: 'یورپ',
      americas: 'امریکہ',
      'middle-east': 'مشرق وسطیٰ',
      africa: 'افریقہ',
      oceania: 'اوشیانا',
    },
  },
  pt: {
    ...EN,
    siteTagline: 'Atlas Climático de Viagens',
    navDestinations: 'Destinos',
    navMonths: 'Por Mês',
    navBestFor: 'Coleções',
    navCompare: 'Comparar',
    heroTitle: 'Melhor Mês para Visitar 150 Destinos',
    heroSubtitle: 'Compare clima, chuva, temperatura do mar, multidões e preços para 2027.',
    searchPlaceholder: 'Buscar 150 destinos...',
    quickAnswerLabel: 'Resposta Rápida',
    faqHeading: 'Perguntas Frequentes',
    backHome: 'Voltar ao Início',
  },
  ru: {
    ...EN,
    siteTagline: 'Мировой атлас климата и сезонов',
    navDestinations: 'Направления',
    navMonths: 'По месяцам',
    navBestFor: 'Подборки',
    navCompare: 'Сравнить',
    heroTitle: 'Лучший месяц для поездки в 150 городов',
    heroSubtitle: 'Сравните погоду, осадки, море, поток туристов и цены на 2027 год.',
    searchPlaceholder: 'Поиск среди 150 направлений...',
    quickAnswerLabel: 'Быстрый ответ',
    faqHeading: 'Частые вопросы',
    backHome: 'На главную',
  },
  it: {
    ...EN,
    siteTagline: 'Atlante Climatico di Viaggio',
    navDestinations: 'Destinazioni',
    navMonths: 'Per Mese',
    navBestFor: 'Collezioni',
    navCompare: 'Confronta',
    heroTitle: 'Miglior Mese per Visitare 150 Destinazioni',
    heroSubtitle: 'Confronta meteo, pioggia, temperatura del mare, affollamento e prezzi per il 2027.',
    searchPlaceholder: 'Cerca 150 destinazioni...',
    quickAnswerLabel: 'Risposta Rapida',
    faqHeading: 'Domande Frequenti',
    backHome: 'Torna alla Home',
  },
  zh: {
    ...EN,
    siteTagline: '全球旅行气候与最佳月份指南',
    navDestinations: '目的地',
    navMonths: '按月份',
    navBestFor: '精选合集',
    navCompare: '对比',
    heroTitle: '全球150个目的地最佳旅行月份',
    heroSubtitle: '对比2027年全年气温、降雨、水温、拥挤度与旅行预算。',
    searchPlaceholder: '搜索150个目的地...',
    quickAnswerLabel: '快速答案',
    faqHeading: '常见问题',
    backHome: '返回首页',
  },
};

export function getTranslations(locale: LocaleCode): Translations {
  return TRANSLATIONS[locale] || TRANSLATIONS.en;
}
