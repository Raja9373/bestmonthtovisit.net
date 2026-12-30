import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { DestinationCard } from '../components/DestinationCard';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import {
  ALL_REGION_SLUGS,
  COMPARE_PRESETS,
  CURATED_COLLECTIONS,
  DESTINATIONS,
  HERO_IMAGES,
  REGION_META,
} from '../data';
import { MONTH_LABELS, MONTHS } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { FAQItem, LocaleCode, RegionSlug } from '../types/travel';
import { TempUnit, buildPath } from '../utils/scoring';
import { applySeoHead } from '../utils/seo';

interface HomePageProps {
  locale: LocaleCode;
  unit: TempUnit;
  onNavigate: (path: string) => void;
}

const HOME_TITLE = 'Best Month to Visit 2027: 150 Destinations Climate Guide';
const HOME_DESC =
  'Compare monthly weather, rainfall, sea temperatures, crowd levels, and travel budgets across 150 global destinations for 2027. Free climate planner.';
const HOME_QA =
  'Choose your ideal travel window across 150 global destinations by balancing historical daytime temperatures, rainfall, sea warmth, crowd indexes, and daily budgets. Explore twelve global month hubs, forty side-by-side destination comparisons, and thirteen curated seasonal and regional guides updated for 2027.';

const HOME_FAQS: FAQItem[] = [
  {
    q: 'How is the Travel Comfort Score calculated?',
    a: 'Each monthly score (1–100) weights comfortable daytime temperatures (20–28°C ideal), monthly rainfall totals, and relative humidity penalties so you can compare climates consistently across continents.',
  },
  {
    q: 'How many destinations and monthly climate records are included?',
    a: 'The atlas covers 150 global destinations with 1,800 complete monthly records, 40 head-to-head comparison presets, 12 global month hubs, and 13 curated seasonal and regional collections.',
  },
  {
    q: 'Are crowd and budget indexes tailored by month?',
    a: 'Yes. Peak months, shoulder-season sweet spots, and quieter off-peak windows each carry distinct crowd and price indexes alongside estimated mid-range daily USD budgets.',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ locale, unit, onNavigate }) => {
  const t = getTranslations(locale);
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionSlug | 'all'>('all');

  useEffect(() => {
    const localizedTitle =
      locale === 'en' ? HOME_TITLE : `${t.heroTitle} (2027) | bestmonthtovisit.net`;
    const localizedDesc = locale === 'en' ? HOME_DESC : t.heroSubtitle;
    applySeoHead({
      title: localizedTitle,
      description: localizedDesc,
      locale,
      subpath: '',
      ogType: 'website',
      itemList: CURATED_COLLECTIONS.map((c) => ({
        name: c.shortTitle,
        url: `https://www.bestmonthtovisit.net${buildPath(locale, `best-for/${c.slug}`)}`,
      })),
      faqs: HOME_FAQS,
    });
  }, [locale, t.heroTitle, t.heroSubtitle]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DESTINATIONS.filter((d) => {
      if (regionFilter !== 'all' && d.region !== regionFilter) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q)
      );
    });
  }, [query, regionFilter]);

  return (
    <div>
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <img
          src={HERO_IMAGES.atlasCoast}
          alt="Sunlit coastal cliffs overlooking calm turquoise sea"
          width={1376}
          height={768}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/55 to-slate-900/35" />
        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="font-sans text-xs font-semibold uppercase tracking-widest text-sky-300">
            {t.siteTagline}
          </p>
          <h1 className="mt-2 max-w-3xl font-editorial text-3xl font-bold leading-tight sm:text-5xl">
            {t.heroTitle}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-200 sm:text-lg">{t.heroSubtitle}</p>

          <div className="mt-6 max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute start-3.5 top-3.5 h-5 w-5 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                aria-label={t.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="h-12 w-full rounded-xl border border-white/20 bg-white ps-11 pe-4 text-sm text-slate-900 shadow-lg focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-slate-200">
            <span>150 destinations</span>
            <span aria-hidden="true">·</span>
            <span>1,800 monthly records</span>
            <span aria-hidden="true">·</span>
            <span>40 comparisons</span>
            <span aria-hidden="true">·</span>
            <span>13 curated hubs</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <QuickAnswerBox label={t.quickAnswerLabel} text={HOME_QA} />

        {/* Month Hub Quick Links */}
        <section className="mt-10" aria-labelledby="months-heading">
          <h2 id="months-heading" className="font-editorial text-2xl font-bold text-slate-900">
            {t.exploreByMonth}
          </h2>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {MONTHS.map((m) => {
              const href = buildPath(locale, `where-to-go-in/${m}`);
              return (
                <a
                  key={m}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(href);
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-sm font-medium text-slate-800 hover:border-sky-600 hover:text-sky-800 transition-colors"
                >
                  {MONTH_LABELS[m]}
                </a>
              );
            })}
          </div>
        </section>

        {/* Curated Seasonal & Travel-Style Hubs */}
        <section className="mt-12" aria-labelledby="curated-heading">
          <div className="flex items-end justify-between gap-4">
            <h2 id="curated-heading" className="font-editorial text-2xl font-bold text-slate-900">
              {t.curatedHubsHeading}
            </h2>
            <a
              href={buildPath(locale, 'best-for')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, 'best-for'));
              }}
              className="text-sm font-semibold text-sky-800 hover:underline"
            >
              View all hubs →
            </a>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CURATED_COLLECTIONS.map((col) => {
              const href = buildPath(locale, `best-for/${col.slug}`);
              return (
                <a
                  key={col.slug}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(href);
                  }}
                  className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-sky-600/70 transition-all"
                >
                  <h3 className="font-editorial text-lg font-bold text-slate-900 group-hover:text-sky-800">
                    {col.shortTitle}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{col.description}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-800">
                    Explore collection <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        <AdSlot format="horizontal" slotId="home-mid" />

        {/* Regional Hubs */}
        <section className="mt-8" aria-labelledby="regions-heading">
          <h2 id="regions-heading" className="font-editorial text-2xl font-bold text-slate-900">
            {t.regionsHeading}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {ALL_REGION_SLUGS.map((r) => {
              const count = DESTINATIONS.filter((d) => d.region === r).length;
              const href = buildPath(locale, `region/${r}`);
              return (
                <a
                  key={r}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(href);
                  }}
                  className="rounded-xl border border-slate-200 bg-white p-4 text-center hover:border-sky-600 transition-colors"
                >
                  <p className="font-editorial text-base font-bold text-slate-900">{REGION_META[r].name}</p>
                  <p className="mt-1 font-mono text-xs text-slate-500">{count} guides</p>
                </a>
              );
            })}
          </div>
        </section>

        {/* Full 100 Destinations Directory */}
        <section className="mt-12" aria-labelledby="all-dest-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="all-dest-heading" className="font-editorial text-2xl font-bold text-slate-900">
              All {filtered.length} Destinations
            </h2>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setRegionFilter('all')}
                className={`h-8 rounded-lg px-2.5 text-xs font-semibold ${
                  regionFilter === 'all' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700'
                }`}
              >
                All (150)
              </button>
              {ALL_REGION_SLUGS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegionFilter(r)}
                  className={`h-8 rounded-lg px-2.5 text-xs font-semibold ${
                    regionFilter === r ? 'bg-sky-800 text-white' : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {REGION_META[r].name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((dest) => (
              <DestinationCard key={dest.slug} locale={locale} destination={dest} unit={unit} onNavigate={onNavigate} />
            ))}
          </div>
        </section>

        {/* 30 Head-to-Head Comparisons */}
        <section className="mt-14 rounded-2xl border border-slate-200 bg-white p-6" aria-labelledby="compare-heading">
          <h2 id="compare-heading" className="font-editorial text-2xl font-bold text-slate-900">
            {t.comparisonsHeading}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {COMPARE_PRESETS.map((p) => {
              const href = buildPath(locale, `compare/${p.slug}`);
              return (
                <a
                  key={p.slug}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(href);
                  }}
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-sky-800 transition-colors"
                >
                  <span className="font-medium">{p.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400 rtl:rotate-180" />
                </a>
              );
            })}
          </div>
        </section>

        <FAQSection heading={t.faqHeading} faqs={HOME_FAQS} />
      </div>
    </div>
  );
};
