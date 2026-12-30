import { useEffect, useMemo, useState } from 'react';
import { DESTINATIONS, REGIONS } from '../data/index.ts';
import { MONTHS, TARGET_YEAR } from '../i18n/config.ts';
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
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';
import { DestinationCard } from '../components/DestinationCard.tsx';
import { FAQSection } from '../components/FAQSection.tsx';
import { QuickAnswerBox } from '../components/QuickAnswerBox.tsx';
import { TempToggle } from '../components/TempToggle.tsx';

interface MonthHubPageProps {
  month: MonthSlug;
  locale: LocaleCode;
  unit: TempUnit;
  onUnitChange: (u: TempUnit) => void;
  onNavigate: (path: string) => void;
}

export function MonthHubPage({
  month,
  locale,
  unit,
  onUnitChange,
  onNavigate,
}: MonthHubPageProps) {
  const t = getTranslations(locale);
  const [budget, setBudget] = useState<BudgetTier | 'all'>('all');
  const [weather, setWeather] = useState<WeatherFeel | 'all'>('all');
  const [crowd, setCrowd] = useState<'all' | 'quiet' | 'moderate' | 'busy'>('all');
  const [region, setRegion] = useState<Region | 'all'>('all');

  const ranked = useMemo(() => {
    return DESTINATIONS.map((destination) => {
      const monthData = getDestinationMonth(destination, month);
      return {
        destination,
        monthData,
        score: computeComfortScore(monthData),
      };
    })
      .filter(({ destination, monthData }) => {
        if (budget !== 'all' && destination.budgetTier !== budget) return false;
        if (weather !== 'all' && getWeatherFeel(monthData.highC) !== weather) return false;
        if (region !== 'all' && destination.region !== region) return false;
        if (crowd === 'quiet' && monthData.crowdIndex >= 50) return false;
        if (crowd === 'moderate' && (monthData.crowdIndex < 50 || monthData.crowdIndex > 75)) return false;
        if (crowd === 'busy' && monthData.crowdIndex <= 75) return false;
        return true;
      })
      .sort((a, b) => b.score - a.score);
  }, [month, budget, weather, crowd, region]);

  const topThreeAll = useMemo(
    () =>
      DESTINATIONS.map((d) => ({
        name: d.name,
        score: computeComfortScore(getDestinationMonth(d, month)),
      }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3),
    [month],
  );

  const faqs: FAQItem[] = useMemo(
    () => [
      {
        question: `What are the best places to travel in ${t.months[month]}?`,
        answer: `Based on weather balance, crowd levels, and value, ${topThreeAll
          .map((x) => `${x.name} (${x.score}/100)`)
          .join(', ')} rank highest globally in ${t.months[month]}.`,
      },
      {
        question: `How can I avoid crowds in ${t.months[month]}?`,
        answer: `Set the Crowd Level filter above to "Quiet (<50)" to surface off-season or shoulder destinations offering lower hotel pricing and relaxed sightseeing during ${t.months[month]}.`,
      },
      {
        question: `Which regions have the warmest weather in ${t.months[month]}?`,
        answer: `Select "Warm" or "Hot" under Weather Feel to isolate tropical, desert, and Southern Hemisphere destinations enjoying beach and outdoor highs in ${t.months[month]}.`,
      },
    ],
    [month, t.months, topThreeAll],
  );

  useEffect(() => {
    const mName = t.months[month];
    const baseTitle = `Best Places to Visit in ${mName} (${TARGET_YEAR}): Top Destinations`;
    const title =
      baseTitle.length > 62
        ? `Best Places to Visit in ${mName} (${TARGET_YEAR}): Weather & Costs`
        : baseTitle;
    const description = `Compare the best destinations to visit in ${mName}. Filter ${DESTINATIONS.length} global cities by weather feel, daily budget, crowd level, and region with live comfort scores.`;
    const path = buildPath(locale, `where-to-go-in/${month}`);
    applySeoHead({
      locale,
      canonicalPath: path,
      unlocalizedPath: `where-to-go-in/${month}`,
      title,
      description,
      ogType: 'website',
      schemas: [
        buildWebAppSchema(`${t.months[month]} Travel Finder`, description, path),
        buildBreadcrumbSchema([
          { name: 'Home', path: buildPath(locale, '') },
          { name: `Where to Go in ${t.months[month]}`, path },
        ]),
        buildFaqSchema(faqs),
      ],
    });
  }, [faqs, locale, month, t.months]);

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-12">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: `Where to Go in ${t.months[month]}` },
        ]}
        onNavigate={onNavigate}
      />

      {/* Month switcher */}
      <div className="mb-6 flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-white p-1">
        {MONTHS.map((m) => (
          <a
            key={m}
            href={buildPath(locale, `where-to-go-in/${m}`)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildPath(locale, `where-to-go-in/${m}`));
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              m === month
                ? 'bg-[#1E3A5F] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {t.monthsShort[m]}
          </a>
        ))}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900">
            Where to Go in {t.months[month]} ({TARGET_YEAR})
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Filter destinations worldwide by budget tier, temperature feel, crowd pressure, and region.
          </p>
        </div>
        <TempToggle unit={unit} onChange={onUnitChange} />
      </div>

      <QuickAnswerBox
        label={t.quickAnswerLabel}
        summary={`The highest-rated places to visit in ${t.months[month]} across our ${DESTINATIONS.length}-city atlas are ${topThreeAll
          .map((x) => `${x.name} (${x.score}/100)`)
          .join(', ')}. Each score weighs historical weather comfort, typical crowd density, and relative hotel pricing so you can compare peak sunshine against quieter shoulder-season value.`}
      />

      {/* Interactive Filter Toolbar */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>{t.filterBudget}</span>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value as BudgetTier | 'all')}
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
              value={weather}
              onChange={(e) => setWeather(e.target.value as WeatherFeel | 'all')}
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
              value={crowd}
              onChange={(e) =>
                setCrowd(e.target.value as 'all' | 'quiet' | 'moderate' | 'busy')
              }
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
            >
              <option value="all">{t.allOption}</option>
              <option value="quiet">Quiet (&lt;50)</option>
              <option value="moderate">Moderate (50–75)</option>
              <option value="busy">Peak Busy (&gt;75)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>{t.filterRegion}</span>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value as Region | 'all')}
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

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{ranked.length}</strong> of {DESTINATIONS.length} destinations
          </span>
          {(budget !== 'all' || weather !== 'all' || crowd !== 'all' || region !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setBudget('all');
                setWeather('all');
                setCrowd('all');
                setRegion('all');
              }}
              className="font-medium text-[#1E3A5F] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ranked.map(({ destination }) => (
          <DestinationCard
            key={destination.slug}
            destination={destination}
            month={month}
            locale={locale}
            unit={unit}
            onNavigate={onNavigate}
          />
        ))}
        {ranked.length === 0 && (
          <div className="col-span-full rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
            No destinations match all selected filters for {t.months[month]}. Reset one filter to see more results.
          </div>
        )}
      </div>

      <AdSlot slotId="hub-bottom-1" label={t.adLabel} />

      <FAQSection heading={t.faqHeading} items={faqs} />
    </main>
  );
}
