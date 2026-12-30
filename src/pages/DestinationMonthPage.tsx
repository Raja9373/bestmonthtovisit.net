import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckSquare, Printer, Square } from 'lucide-react';
import { MONTHS, TARGET_YEAR } from '../i18n/config.ts';
import { getTranslations } from '../i18n/translations.ts';
import type { Destination, FAQItem, LocaleCode, MonthSlug, TempUnit } from '../types/travel.ts';
import {
  buildPackingList,
  buildPath,
  computeComfortScore,
  formatMonthList,
  formatTemp,
  getAdjacentMonths,
  getCrowdLabel,
  getDestinationMonth,
  getPriceLabel,
  getSeasonStyle,
} from '../utils/scoring.ts';
import {
  applySeoHead,
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
} from '../utils/seo.ts';
import { AdSlot } from '../components/AdSlot.tsx';
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';
import { ClimateChart } from '../components/ClimateChart.tsx';
import { ComfortScoreBadge } from '../components/ComfortScoreBadge.tsx';
import { FAQSection } from '../components/FAQSection.tsx';
import { QuickAnswerBox } from '../components/QuickAnswerBox.tsx';
import { TempToggle } from '../components/TempToggle.tsx';

interface DestinationMonthPageProps {
  destination: Destination;
  month: MonthSlug;
  locale: LocaleCode;
  unit: TempUnit;
  onUnitChange: (u: TempUnit) => void;
  onNavigate: (path: string) => void;
}

export function DestinationMonthPage({
  destination,
  month,
  locale,
  unit,
  onUnitChange,
  onNavigate,
}: DestinationMonthPageProps) {
  const t = getTranslations(locale);
  const mData = useMemo(() => getDestinationMonth(destination, month), [destination, month]);
  const score = computeComfortScore(mData);
  const seasonStyle = getSeasonStyle(mData.season);
  const { prev, next } = getAdjacentMonths(month);
  const packingItems = useMemo(() => buildPackingList(destination, mData), [destination, mData]);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setCheckedItems({});
  }, [destination.slug, month]);

  const monthFestivals = destination.festivals.filter((f) => f.month === month);

  const faqs: FAQItem[] = useMemo(
    () => [
      {
        question: `Is ${t.months[month]} a good month to visit ${destination.name}?`,
        answer: `${destination.name} scores ${score}/100 on our Travel Comfort Score in ${t.months[month]} (${seasonStyle.label}). Expect daytime highs around ${formatTemp(mData.highC, unit)}, lows near ${formatTemp(mData.lowC, unit)}, and roughly ${mData.rainDays} rain days.`,
      },
      {
        question: `How crowded and expensive is ${destination.name} in ${t.months[month]}?`,
        answer: `Crowd pressure averages ${mData.crowdIndex}/100 (${getCrowdLabel(mData.crowdIndex)}) and hotel/flight pricing averages ${mData.priceIndex}/100 (${getPriceLabel(mData.priceIndex)}). Typical daily travel spend is near $${destination.avgDailyBudgetUsd} USD before seasonal swings.`,
      },
      {
        question: `What should I pack for ${destination.name} in ${t.months[month]}?`,
        answer: `Key packing essentials include ${packingItems.slice(0, 3).join(', ').toLowerCase()}, suited for ${mData.humidityPct}% humidity and UV index ${mData.uvIndex}.`,
      },
    ],
    [destination, mData, month, packingItems, score, seasonStyle.label, t.months, unit],
  );

  useEffect(() => {
    const mName = t.months[month];
    const titleCandidates = [
      `Best Time to Visit ${destination.name} in ${mName} (${TARGET_YEAR}): Weather & Costs`,
      `Best Time to Visit ${destination.name} in ${mName} (${TARGET_YEAR}): Weather`,
      `Visiting ${destination.name} in ${mName} (${TARGET_YEAR}): Weather & Crowds`,
      `${destination.name} in ${mName} (${TARGET_YEAR}): Weather, Crowds & Costs`,
      `${destination.name} in ${mName} (${TARGET_YEAR}): Weather & Travel Tips`,
      `${destination.name} in ${mName} (${TARGET_YEAR}): Weather & Costs`,
      `${destination.name} in ${mName} (${TARGET_YEAR}): Weather Guide`,
    ];
    const title =
      titleCandidates.find((c) => c.length >= 50 && c.length <= 62) ??
      titleCandidates.find((c) => c.length <= 62) ??
      titleCandidates[titleCandidates.length - 1].slice(0, 62);
    const descCandidates = [
      `Planning a trip to ${destination.name} in ${mName}? Check ${formatTemp(mData.highC, unit)}/${formatTemp(mData.lowC, unit)} highs/lows, ${mData.rainDays} rain days, ${mData.sunshineHrs}h daily sun, Comfort Score ${score}/100, crowd index, festivals & packing list.`,
      `Planning ${destination.name} in ${mName}? Check ${formatTemp(mData.highC, unit)}/${formatTemp(mData.lowC, unit)} highs/lows, ${mData.rainDays} rain days, ${mData.sunshineHrs}h daily sun, Comfort Score ${score}/100, crowd index, festivals & packing list.`,
      `Visiting ${destination.name} in ${mName}? Check average ${formatTemp(mData.highC, unit)}/${formatTemp(mData.lowC, unit)} temps, ${mData.rainDays} rain days, ${mData.sunshineHrs}h sun, Travel Comfort Score ${score}/100, festivals & packing tips.`,
      `Visiting ${destination.name} in ${mName}? Average ${formatTemp(mData.highC, unit)}/${formatTemp(mData.lowC, unit)}, ${mData.rainDays} rain days, Comfort Score ${score}/100, crowds, festivals & packing guide.`,
      `Guide to ${destination.name} in ${mName}: ${formatTemp(mData.highC, unit)}/${formatTemp(mData.lowC, unit)} temps, ${mData.rainDays} rain days, ${score}/100 Comfort Score, crowd index, festivals & packing tips.`,
    ];
    const description =
      descCandidates.find((c) => c.length >= 140 && c.length <= 158) ??
      descCandidates.find((c) => c.length <= 158) ??
      descCandidates[descCandidates.length - 1].slice(0, 158);
    const path = buildPath(locale, `best-time-to-visit/${destination.slug}/${month}`);
    applySeoHead({
      locale,
      canonicalPath: path,
      unlocalizedPath: `best-time-to-visit/${destination.slug}/${month}`,
      title,
      description,
      schemas: [
        buildArticleSchema(title, description, path),
        buildBreadcrumbSchema([
          { name: 'Home', path: buildPath(locale, '') },
          { name: destination.name, path: buildPath(locale, `best-time-to-visit/${destination.slug}`) },
          { name: t.months[month], path },
        ]),
        buildFaqSchema(faqs),
      ],
    });
  }, [destination, faqs, locale, mData.highC, mData.lowC, mData.rainDays, month, score, t.months, unit]);

  const toggleItem = (item: string) => {
    setCheckedItems((prevMap) => ({ ...prevMap, [item]: !prevMap[item] }));
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-12">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          {
            label: destination.name,
            href: buildPath(locale, `best-time-to-visit/${destination.slug}`),
          },
          { label: t.months[month] },
        ]}
        onNavigate={onNavigate}
      />

      {/* Month Jump Strip */}
      <div className="no-print mb-6 flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-white p-1">
        {MONTHS.map((m) => {
          const isCurrent = m === month;
          const mPath = buildPath(locale, `best-time-to-visit/${destination.slug}/${m}`);
          return (
            <a
              key={m}
              href={mPath}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(mPath);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                isCurrent
                  ? 'bg-[#1E3A5F] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {t.monthsShort[m]}
            </a>
          );
        })}
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{destination.country}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-semibold ${seasonStyle.text}`}>{seasonStyle.label}</span>
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold leading-tight text-slate-900">
            {destination.name} in {t.months[month]} ({TARGET_YEAR})
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">{mData.summary}</p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-3">
          <ComfortScoreBadge score={score} label={t.comfortScore} size="lg" />
          <div className="no-print flex items-center gap-2">
            <TempToggle unit={unit} onChange={onUnitChange} />
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Save PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Warning Notice */}
      {mData.warningTag && (
        <div className="mt-5 flex items-start gap-3 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] p-4 text-sm text-[#9F1239]">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <span className="font-semibold">Seasonal caution — {mData.warningTag}:</span>{' '}
            If your travel dates are flexible, consider shifting toward{' '}
            {formatMonthList(destination.bestMonths)} for calmer weather.
          </div>
        </div>
      )}

      <QuickAnswerBox
        label={t.quickAnswerLabel}
        summary={`${t.months[month]} is ${seasonStyle.label.toLowerCase()} in ${destination.name}, earning a ${score}/100 Travel Comfort Score for ${TARGET_YEAR}. Expect average highs of ${formatTemp(mData.highC, unit)} and lows near ${formatTemp(mData.lowC, unit)}, with ${mData.rainDays} rain days and ${mData.sunshineHrs} daily sunshine hours. Crowd pressure averages ${mData.crowdIndex}/100 while typical pricing sits at ${mData.priceIndex}/100.`}
      />

      {/* Climate Metric Grid */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-slate-900">
          {t.months[month]} Weather & Travel Metrics
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {[
            { label: t.highTemp, value: formatTemp(mData.highC, unit) },
            { label: t.lowTemp, value: formatTemp(mData.lowC, unit) },
            { label: t.rainfall, value: `${mData.rainDays}d (${mData.rainMm}mm)` },
            { label: t.humidity, value: `${mData.humidityPct}%` },
            { label: t.sunshine, value: `${mData.sunshineHrs} hrs/day` },
            { label: t.daylight, value: `${mData.daylightHrs} hrs` },
            { label: t.uvIndex, value: `${mData.uvIndex}/12` },
            ...(destination.isCoastal && mData.seaTempC !== null
              ? [{ label: t.seaTemp, value: formatTemp(mData.seaTempC, unit) }]
              : []),
            { label: t.crowdIndex, value: `${mData.crowdIndex}/100 (${getCrowdLabel(mData.crowdIndex)})` },
            { label: t.priceIndex, value: `${mData.priceIndex}/100 (${getPriceLabel(mData.priceIndex)})` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="text-xs text-slate-500">{stat.label}</div>
              <div className="mt-1.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Packing Guide + Festivals Split */}
      <section className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2 print-break-inside-avoid">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-slate-900">
            {t.packingHeading} — {t.months[month]}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Tailored to {formatTemp(mData.highC, unit)} highs, {mData.rainDays} rain days, and UV {mData.uvIndex}.
          </p>
          <ul className="mt-4 space-y-2.5">
            {packingItems.map((item) => {
              const checked = !!checkedItems[item];
              return (
                <li key={item}>
                  <button
                    type="button"
                    onClick={() => toggleItem(item)}
                    className="flex w-full items-start gap-2.5 text-start text-sm text-slate-800 hover:text-[#1E3A5F] cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare className="h-4 w-4 mt-0.5 text-[#1E3A5F] shrink-0" />
                    ) : (
                      <Square className="h-4 w-4 mt-0.5 text-slate-400 shrink-0" />
                    )}
                    <span className={checked ? 'line-through text-slate-400' : ''}>
                      {item}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-slate-900">
            {t.festivalsHeading} in {t.months[month]}
          </h2>
          {monthFestivals.length > 0 ? (
            <div className="mt-4 space-y-4">
              {monthFestivals.map((fest) => (
                <div key={fest.name} className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-base font-semibold text-slate-900">
                      {fest.name}
                    </h3>
                    <span className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
                      {fest.dates}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#1E3A5F]">
                    Crowd/price impact: {fest.impact}
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">{fest.note}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <p>
                No major peak-surge festivals typically fall in {t.months[month]} in {destination.name}, which helps keep accommodation availability steadier.
              </p>
              <a
                href={buildPath(locale, `best-time-to-visit/${destination.slug}`)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}`));
                }}
                className="inline-block text-xs font-medium text-[#1E3A5F] hover:underline"
              >
                View full annual festival calendar
              </a>
            </div>
          )}
        </div>
      </section>

      <AdSlot slotId="month-mid-1" label={t.adLabel} />

      {/* Yearly Chart Context */}
      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-slate-900">
            How {t.months[month]} Compares Across the Year
          </h2>
        </div>
        <ClimateChart
          months={destination.months}
          unit={unit}
          locale={locale}
          activeMonth={month}
          onSelectMonth={(m) =>
            onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${m}`))
          }
        />
      </section>

      {/* Prev / Next Month Navigation */}
      <nav className="no-print mt-8 flex items-center justify-between gap-4 border-t border-slate-200 pt-6 text-sm font-medium">
        <a
          href={buildPath(locale, `best-time-to-visit/${destination.slug}/${prev}`)}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${prev}`));
          }}
          className="inline-flex items-center gap-1.5 text-slate-700 hover:text-[#1E3A5F]"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          <span>{t.months[prev]}</span>
        </a>
        <a
          href={buildPath(locale, `best-time-to-visit/${destination.slug}`)}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}`));
          }}
          className="text-xs text-slate-500 hover:text-[#1E3A5F]"
        >
          Full 12-Month Guide
        </a>
        <a
          href={buildPath(locale, `best-time-to-visit/${destination.slug}/${next}`)}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${next}`));
          }}
          className="inline-flex items-center gap-1.5 text-slate-700 hover:text-[#1E3A5F]"
        >
          <span>{t.months[next]}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </a>
      </nav>

      <FAQSection heading={t.faqHeading} items={faqs} />
    </main>
  );
}
