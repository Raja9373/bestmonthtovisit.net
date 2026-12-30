import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  DESTINATIONS,
  getTopDestinationsForMonth,
  REGIONS,
  TRENDING_COMPARISONS,
} from '../data/index.ts';
import { COLLECTION_HUBS, REGION_HUBS } from '../data/collections.ts';
import { HERO_IMAGE_URL } from '../data/images.ts';
import { getCurrentMonthSlug, MONTHS, TARGET_YEAR } from '../i18n/config.ts';
import { getTranslations } from '../i18n/translations.ts';
import type {
  BudgetTier,
  FAQItem,
  LocaleCode,
  MonthSlug,
  Region,
  TempUnit,
  WeatherFeel,
} from '../types/travel.ts';
import {
  buildPath,
  computeComfortScore,
  getDestinationMonth,
  getWeatherFeel,
} from '../utils/scoring.ts';
import {
  applySeoHead,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebAppSchema,
} from '../utils/seo.ts';
import { AdSlot } from '../components/AdSlot.tsx';
import { DestinationCard } from '../components/DestinationCard.tsx';
import { FAQSection } from '../components/FAQSection.tsx';
import { QuickAnswerBox } from '../components/QuickAnswerBox.tsx';
import { TempToggle } from '../components/TempToggle.tsx';

interface HomePageProps {
  locale: LocaleCode;
  unit: TempUnit;
  onUnitChange: (u: TempUnit) => void;
  onNavigate: (path: string) => void;
}

const HERO_IMAGE = HERO_IMAGE_URL;

export function HomePage({ locale, unit, onUnitChange, onNavigate }: HomePageProps) {
  const t = getTranslations(locale);
  const currentMonth = getCurrentMonthSlug();

  const [selectedSlug, setSelectedSlug] = useState('kyoto');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMonth, setSearchMonth] = useState<MonthSlug>(currentMonth);

  // Interactive "Where to Go Finder" filters
  const [finderMonth, setFinderMonth] = useState<MonthSlug>(currentMonth);
  const [budgetFilter, setBudgetFilter] = useState<BudgetTier | 'all'>('all');
  const [weatherFilter, setWeatherFilter] = useState<WeatherFeel | 'all'>('all');
  const [crowdFilter, setCrowdFilter] = useState<'all' | 'quiet' | 'moderate' | 'busy'>('all');
  const [regionFilter, setRegionFilter] = useState<Region | 'all'>('all');

  const topForCurrentMonth = useMemo(
    () => getTopDestinationsForMonth(currentMonth, 6),
    [currentMonth],
  );

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return DESTINATIONS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q),
    ).slice(0, 6);
  }, [searchQuery]);

  const filteredFinder = useMemo(() => {
    return DESTINATIONS.map((d) => ({
      destination: d,
      monthData: getDestinationMonth(d, finderMonth),
      score: computeComfortScore(getDestinationMonth(d, finderMonth)),
    }))
      .filter(({ destination, monthData }) => {
        if (budgetFilter !== 'all' && destination.budgetTier !== budgetFilter) return false;
        if (weatherFilter !== 'all' && getWeatherFeel(monthData.highC) !== weatherFilter) return false;
        if (regionFilter !== 'all' && destination.region !== regionFilter) return false;
        if (crowdFilter === 'quiet' && monthData.crowdIndex >= 50) return false;
        if (crowdFilter === 'moderate' && (monthData.crowdIndex < 50 || monthData.crowdIndex > 75)) return false;
        if (crowdFilter === 'busy' && monthData.crowdIndex <= 75) return false;
        return true;
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [finderMonth, budgetFilter, weatherFilter, crowdFilter, regionFilter]);

  const faqs: FAQItem[] = useMemo(
    () => [
      {
        question: 'How is the Travel Comfort Score (0–100) calculated?',
        answer:
          'Each destination-month score blends three weighted dimensions: 55% weather comfort (temperature balance, rainfall days, humidity, and extreme warnings), 25% inverse crowd pressure, and 20% inverse hotel and flight price index.',
      },
      {
        question: 'Where are the best places to travel right now?',
        answer: `In ${t.months[currentMonth]}, top-scoring destinations include ${topForCurrentMonth
          .slice(0, 3)
          .map((item) => item.destination.name)
          .join(', ')}. Use the Where to Go Finder to narrow options by budget, crowd level, and preferred temperature.`,
      },
      {
        question: 'Are these climate averages and festival windows reliable for planning?',
        answer:
          'Monthly figures reflect long-term meteorological normals paired with typical seasonal tourism and pricing patterns. Local festival dates that shift on lunar calendars note approximate month windows so you can confirm exact dates before booking.',
      },
    ],
    [currentMonth, t.months, topForCurrentMonth],
  );

  useEffect(() => {
    const title = `Best Month to Visit (${TARGET_YEAR}): Weather, Crowds & Costs`;
    const description =
      `Find the best month to visit ${DESTINATIONS.length} global destinations with 12-month climate charts, Travel Comfort Scores, crowd indices, budget levels, and festival dates.`;
    const path = buildPath(locale, '');
    applySeoHead({
      locale,
      canonicalPath: path,
      unlocalizedPath: '',
      title,
      description,
      ogType: 'website',
      schemas: [
        buildWebAppSchema('bestmonthtovisit.net', description, path),
        buildBreadcrumbSchema([{ name: 'Home', path }]),
        buildFaqSchema(faqs),
      ],
    });
  }, [locale, faqs]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const match =
      DESTINATIONS.find(
        (d) =>
          d.name.toLowerCase() === searchQuery.trim().toLowerCase() ||
          d.slug === searchQuery.trim().toLowerCase(),
      ) ??
      searchMatches[0] ??
      DESTINATIONS.find((d) => d.slug === selectedSlug);

    if (match) {
      onNavigate(buildPath(locale, `best-time-to-visit/${match.slug}/${searchMonth}`));
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-12">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 text-white">
        <img
          src={HERO_IMAGE}
          alt="Mediterranean limestone coast overlooking deep lapis water at golden morning light"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/35" />

        <div className="relative px-6 py-12 sm:px-10 sm:py-16 lg:py-20 max-w-3xl">
          <p className="text-xs font-medium tracking-wider text-slate-200">
            Global Seasonal Travel Atlas · {TARGET_YEAR} Edition
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.12] tracking-tight text-white">
            {t.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200">
            {t.heroSubtitle}
          </p>

          {/* Search bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-7 flex flex-col gap-2 rounded-lg bg-white p-2 shadow-lg sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.trim()) {
                    const hit = DESTINATIONS.find((d) =>
                      d.name.toLowerCase().includes(e.target.value.trim().toLowerCase()),
                    );
                    if (hit) setSelectedSlug(hit.slug);
                  }
                }}
                placeholder={t.searchPlaceholder}
                aria-label="Search destination"
                className="w-full rounded-md py-2.5 ps-9 pe-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery.trim().length > 0 && searchMatches.length > 0 && (
                <ul className="absolute start-0 end-0 top-full z-20 mt-2 rounded-md border border-slate-200 bg-white py-1 text-slate-800 shadow-lg">
                  {searchMatches.map((d) => (
                    <li key={d.slug}>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(buildPath(locale, `best-time-to-visit/${d.slug}/${searchMonth}`))
                        }
                        className="flex w-full items-center justify-between px-3 py-2 text-start text-sm hover:bg-slate-50 cursor-pointer"
                      >
                        <span className="font-medium">{d.name}</span>
                        <span className="text-xs text-slate-500">{d.country}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <select
              value={searchMonth}
              onChange={(e) => setSearchMonth(e.target.value as MonthSlug)}
              aria-label="Select travel month"
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:border-[#1E3A5F] focus:outline-none sm:w-36"
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {t.months[m]}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="rounded-md bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#152B47] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.searchGo}
            </button>
          </form>
        </div>
      </section>

      <QuickAnswerBox
        label={t.quickAnswerLabel}
        summary={`Choosing the right month cuts travel costs, avoids monsoon or heat extremes, and shortens museum queues across 100 global destinations. In ${t.months[currentMonth]}, our composite Travel Comfort Score highlights ${topForCurrentMonth
          .slice(0, 3)
          .map((x) => `${x.destination.name} (${x.score}/100)`)
          .join(', ')} as standout picks balancing clear weather, manageable crowds, and fair hotel value.`}
      />

      {/* Best Places in Current Month */}
      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900">
              {t.featuredInMonth.replace('{month}', t.months[currentMonth])}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Ranked by Travel Comfort Score combining weather, crowd pressure, and hotel pricing.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <TempToggle unit={unit} onChange={onUnitChange} />
            <a
              href={buildPath(locale, `where-to-go-in/${currentMonth}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, `where-to-go-in/${currentMonth}`));
              }}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#1E3A5F] hover:underline whitespace-nowrap shrink-0"
            >
              All {t.months[currentMonth]} rankings
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {topForCurrentMonth.map(({ destination }) => (
            <DestinationCard
              key={destination.slug}
              destination={destination}
              month={currentMonth}
              locale={locale}
              unit={unit}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </section>

      <AdSlot slotId="home-mid-1" label={t.adLabel} />

      {/* Interactive Where to Go Finder */}
      <section className="mt-12 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">{t.finderTitle}</h2>
            <p className="mt-1 text-sm text-slate-600">{t.finderSubtitle}</p>
          </div>
          <a
            href={buildPath(locale, `where-to-go-in/${finderMonth}`)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildPath(locale, `where-to-go-in/${finderMonth}`));
            }}
            className="text-sm font-medium text-[#1E3A5F] hover:underline"
          >
            Open full {t.months[finderMonth]} hub
          </a>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>Month</span>
            <select
              value={finderMonth}
              onChange={(e) => setFinderMonth(e.target.value as MonthSlug)}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {t.months[m]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>{t.filterBudget}</span>
            <select
              value={budgetFilter}
              onChange={(e) => setBudgetFilter(e.target.value as BudgetTier | 'all')}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
            >
              <option value="all">{t.allOption}</option>
              <option value="budget">Budget (&lt;$110/day)</option>
              <option value="mid-range">Mid-Range</option>
              <option value="luxury">Luxury ($210+/day)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>{t.filterWeather}</span>
            <select
              value={weatherFilter}
              onChange={(e) => setWeatherFilter(e.target.value as WeatherFeel | 'all')}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
            >
              <option value="all">{t.allOption}</option>
              <option value="cool">Cool (&lt;14°C)</option>
              <option value="mild">Mild (14–22°C)</option>
              <option value="warm">Warm (23–29°C)</option>
              <option value="hot">Hot (30°C+)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>{t.filterCrowd}</span>
            <select
              value={crowdFilter}
              onChange={(e) =>
                setCrowdFilter(e.target.value as 'all' | 'quiet' | 'moderate' | 'busy')
              }
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
            >
              <option value="all">{t.allOption}</option>
              <option value="quiet">Quiet (&lt;50)</option>
              <option value="moderate">Moderate (50–75)</option>
              <option value="busy">Peak Busy (&gt;75)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600 col-span-2 sm:col-span-1">
            <span>{t.filterRegion}</span>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value as Region | 'all')}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
            >
              <option value="all">{t.allOption}</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFinder.map(({ destination, monthData, score }) => (
            <a
              key={destination.slug}
              href={buildPath(locale, `best-time-to-visit/${destination.slug}/${finderMonth}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${finderMonth}`));
              }}
              className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-4 transition-colors hover:border-[#1E3A5F]/50 hover:bg-slate-50"
            >
              <div className="min-w-0">
                <div className="font-serif text-base font-semibold text-slate-900 truncate">
                  {destination.name}
                </div>
                <div className="mt-0.5 text-xs text-slate-500">
                  {destination.country} · {monthData.rainDays}d rain · ${destination.avgDailyBudgetUsd}/day
                </div>
              </div>
              <div className="text-end shrink-0">
                <div className="font-mono text-lg font-semibold text-[#1E3A5F] tabular-nums">
                  {score}
                </div>
                <div className="text-[11px] text-slate-500">score</div>
              </div>
            </a>
          ))}
          {filteredFinder.length === 0 && (
            <p className="col-span-full py-6 text-center text-sm text-slate-500">
              No destinations match those exact filters in {t.months[finderMonth]}. Try broadening budget or weather feel.
            </p>
          )}
        </div>
      </section>

      {/* Explore by Vibe & Region */}
      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              Explore by Vibe &amp; Region
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Jump into curated seasonal collections or browse all 100 destinations by continent.
            </p>
          </div>
          <a
            href={buildPath(locale, 'best-for')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildPath(locale, 'best-for'));
            }}
            className="inline-flex items-center gap-1 text-sm font-medium text-[#1E3A5F] hover:underline whitespace-nowrap shrink-0"
          >
            All collections
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COLLECTION_HUBS.map((hub) => {
            const href = buildPath(locale, `best-for/${hub.slug}`);
            return (
              <a
                key={hub.slug}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="group flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3.5 text-sm transition-colors hover:border-[#1E3A5F]/50"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 group-hover:text-[#1E3A5F]">
                    {hub.label}
                  </div>
                  <div className="mt-0.5 truncate text-xs text-slate-500">
                    {hub.getDestinations().length} destinations
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#1E3A5F] rtl:rotate-180"
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {REGION_HUBS.map((region) => {
            const href = buildPath(locale, `region/${region.slug}`);
            return (
              <a
                key={region.slug}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-[#1E3A5F] hover:text-[#1E3A5F]"
              >
                {region.regionName} ({region.getDestinations().length})
              </a>
            );
          })}
        </div>
      </section>

      {/* Trending Comparisons */}
      <section className="mt-14">
        <h2 className="text-2xl font-semibold text-slate-900">{t.trendingComparisons}</h2>
        <p className="mt-1 text-sm text-slate-600">
          Direct side-by-side climate, crowd, and cost matchups for popular trip choices.
        </p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TRENDING_COMPARISONS.map((item) => {
            const href = buildPath(locale, `compare/${item.cityA}-vs-${item.cityB}`);
            return (
              <a
                key={item.label}
                href={`${href}?month=${item.month}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`${href}?month=${item.month}`);
                }}
                className="group flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-800 transition-colors hover:border-[#1E3A5F]/50 hover:text-[#1E3A5F]"
              >
                <span>{item.label}</span>
                <ArrowRight
                  className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#1E3A5F] rtl:rotate-180"
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </div>
      </section>

      {/* Complete 100-Destination Atlas */}
      <section id="atlas" className="mt-14 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              Global Destination Climate Atlas
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore complete 12-month breakdowns across all {DESTINATIONS.length} flagship cities and regions.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {DESTINATIONS.length} destinations · {DESTINATIONS.length * 12} monthly datasets
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-2 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          {DESTINATIONS.map((d) => {
            const href = buildPath(locale, `best-time-to-visit/${d.slug}`);
            return (
              <a
                key={d.slug}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="flex items-baseline justify-between border-b border-slate-100 py-2.5 text-sm transition-colors hover:text-[#1E3A5F]"
              >
                <span className="font-medium text-slate-900 hover:text-[#1E3A5F]">
                  {d.name}
                </span>
                <span className="text-xs text-slate-500">{d.country}</span>
              </a>
            );
          })}
        </div>
      </section>

      <FAQSection heading={t.faqHeading} items={faqs} />
    </main>
  );
}
