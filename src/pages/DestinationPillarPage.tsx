import { useEffect, useMemo } from 'react';
import { Printer } from 'lucide-react';
import { DESTINATIONS } from '../data/index.ts';
import { getDestinationImage } from '../data/images.ts';
import { TARGET_YEAR } from '../i18n/config.ts';
import { getTranslations } from '../i18n/translations.ts';
import type { Destination, FAQItem, LocaleCode, TempUnit } from '../types/travel.ts';
import {
  buildPath,
  computeComfortScore,
  formatMonthList,
  formatTemp,
  getBestComfortMonth,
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
import { CrowdPriceCalendar } from '../components/CrowdPriceCalendar.tsx';
import { FAQSection } from '../components/FAQSection.tsx';
import { QuickAnswerBox } from '../components/QuickAnswerBox.tsx';
import { TempToggle } from '../components/TempToggle.tsx';

interface DestinationPillarPageProps {
  destination: Destination;
  locale: LocaleCode;
  unit: TempUnit;
  onUnitChange: (u: TempUnit) => void;
  onNavigate: (path: string) => void;
}

export function DestinationPillarPage({
  destination,
  locale,
  unit,
  onUnitChange,
  onNavigate,
}: DestinationPillarPageProps) {
  const t = getTranslations(locale);
  const bestMonthInfo = useMemo(() => getBestComfortMonth(destination), [destination]);

  const faqs: FAQItem[] = useMemo(() => {
    if (destination.faqs && destination.faqs.length === 3) {
      return destination.faqs;
    }
    return [
      {
        question: `What is the single best month to visit ${destination.name}?`,
        answer: `${t.months[bestMonthInfo.month.month]} delivers the highest overall Travel Comfort Score (${bestMonthInfo.score}/100) for ${destination.name}, combining average highs of ${formatTemp(bestMonthInfo.month.highC, unit)} with ${bestMonthInfo.month.rainDays} rain days and well-balanced crowd levels.`,
      },
      {
        question: `Which months should I avoid in ${destination.name}?`,
        answer:
          destination.avoidMonths.length > 0
            ? `Travelers seeking comfortable weather typically avoid ${formatMonthList(destination.avoidMonths)} in ${destination.name} due to extreme heat, heavy rainfall, monsoon winds, or short winter daylight.`
            : `${destination.name} stays accessible year-round with only minor seasonal shifts in rainfall.`,
      },
      {
        question: `How much does a trip to ${destination.name} cost per day?`,
        answer: `Expect an average mid-range daily budget of roughly $${destination.avgDailyBudgetUsd} USD in ${destination.name} (${destination.currency}), dipping significantly during off-season months and peaking around major festivals.`,
      },
    ];
  }, [bestMonthInfo, destination, t.months, unit]);

  useEffect(() => {
    const title =
      destination.seoTitle ??
      `Best Time to Visit ${destination.name} (${TARGET_YEAR}): Weather & Crowds`;
    const description =
      destination.seoDescription ??
      `Complete 12-month guide to visiting ${destination.name}, ${destination.country}. Best months (${formatMonthList(destination.bestMonths)}), climate charts, crowds, budgets & festivals.`;
    const path = buildPath(locale, `best-time-to-visit/${destination.slug}`);
    applySeoHead({
      locale,
      canonicalPath: path,
      unlocalizedPath: `best-time-to-visit/${destination.slug}`,
      title,
      description,
      schemas: [
        buildArticleSchema(title, description, path),
        buildBreadcrumbSchema([
          { name: 'Home', path: buildPath(locale, '') },
          { name: destination.name, path },
        ]),
        buildFaqSchema(faqs),
      ],
    });
  }, [destination, faqs, locale]);

  const compareSuggestion = DESTINATIONS.find(
    (d) => d.slug !== destination.slug && d.region === destination.region,
  );

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-12">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: destination.region },
          { label: destination.name },
        ]}
        onNavigate={onNavigate}
      />

      {/* Editorial Header Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="text-xs font-medium text-slate-500">
            {destination.country} · {destination.climateZone} · {destination.currency}
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-tight text-slate-900">
            Best Time to Visit {destination.name} ({TARGET_YEAR})
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600 max-w-2xl">
            {destination.overview}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ComfortScoreBadge
              score={bestMonthInfo.score}
              label={`Peak Month (${t.months[bestMonthInfo.month.month]})`}
              size="lg"
            />
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex min-h-[44px] items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Printer className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span>{t.printSnapshot}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          {(() => {
            const heroPhoto = getDestinationImage(destination.slug) ?? destination.imageUrl;
            return heroPhoto ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 aspect-[4/3] lg:h-full">
              <img
                src={heroPhoto}
                alt={`${destination.name}, ${destination.country}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-full min-h-[220px] flex-col justify-between rounded-xl border border-slate-200 bg-[#1E3A5F] p-6 text-white">
              <div className="font-mono text-xs text-slate-300">
                {destination.region} · {Math.abs(destination.coordinates.lat).toFixed(2)}°
                {destination.coordinates.lat >= 0 ? 'N' : 'S'},{' '}
                {Math.abs(destination.coordinates.lng).toFixed(2)}°
                {destination.coordinates.lng >= 0 ? 'E' : 'W'}
              </div>
              <div>
                <div className="font-serif text-3xl font-semibold">{destination.name}</div>
                <p className="mt-1 text-sm text-slate-200">{destination.tagline}</p>
              </div>
              <div className="font-mono text-xs text-slate-300">
                Avg Daily Budget: ${destination.avgDailyBudgetUsd} USD ·{' '}
                {destination.isCoastal ? 'Coastal' : 'Inland'}
              </div>
            </div>
          );
          })()}
        </div>
      </div>

      {/* 40-60 Word Quick Answer Box */}
      <QuickAnswerBox
        label={t.quickAnswerLabel}
        summary={
          destination.quickAnswer ??
          `The best time to visit ${destination.name} is ${formatMonthList(destination.bestMonths)}, when weather scores peak and daylight is reliable. Shoulder months (${formatMonthList(destination.shoulderMonths)}) balance lower hotel prices with lighter queues. Consider avoiding ${formatMonthList(destination.avoidMonths)} if you want to skip peak weather disruptions or heatwaves.`
        }
      />

      {/* Full-width 4-column Season Summary Strip */}
      <section className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-[#14532D]">{t.bestTime}</div>
          <div className="mt-1 font-serif text-lg font-semibold text-slate-900">
            {formatMonthList(destination.bestMonths)}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-[#1E3A5F]">{t.shoulderSeason}</div>
          <div className="mt-1 font-serif text-lg font-semibold text-slate-900">
            {formatMonthList(destination.shoulderMonths)}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-[#9F1239]">{t.avoidLabel}</div>
          <div className="mt-1 font-serif text-lg font-semibold text-slate-900">
            {formatMonthList(destination.avoidMonths)}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Typical Daily Budget</div>
          <div className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            ${destination.avgDailyBudgetUsd} <span className="text-xs font-sans font-normal text-slate-500">USD/day</span>
          </div>
        </div>
      </section>

      {/* Inline SVG ClimateChart */}
      <section className="mt-12 rounded-xl border border-slate-200 bg-white p-5 sm:p-7 print-break-inside-avoid">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              12-Month Temperature & Rainfall Curve
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Click any month column to open the deep-dive guide.
            </p>
          </div>
          <TempToggle unit={unit} onChange={onUnitChange} />
        </div>
        <ClimateChart
          months={destination.months}
          unit={unit}
          locale={locale}
          onSelectMonth={(m) =>
            onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${m}`))
          }
        />
      </section>

      {/* Crowd & Price Index Calendar */}
      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-5 sm:p-7 print-break-inside-avoid">
        <h2 className="text-2xl font-semibold text-slate-900">
          Crowd & Price Index Calendar
        </h2>
        <p className="mt-1 mb-5 text-xs text-slate-500">
          Compare busiest vs. most affordable months across {destination.name}.
        </p>
        <CrowdPriceCalendar
          months={destination.months}
          locale={locale}
          onSelectMonth={(m) =>
            onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${m}`))
          }
        />
      </section>

      <AdSlot slotId="pillar-mid-1" label={t.adLabel} />

      {/* Micro-Climate / Regional Split */}
      {destination.subRegions && destination.subRegions.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-slate-900">{t.regionalSplit}</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {destination.subRegions.map((sr) => (
              <div
                key={sr.name}
                className="rounded-lg border border-slate-200 bg-white p-5"
              >
                <div className="font-serif text-lg font-semibold text-slate-900">
                  {sr.name}
                </div>
                <p className="mt-1.5 text-sm text-slate-600">{sr.climateNote}</p>
                <p className="mt-3 text-xs font-medium text-[#1E3A5F]">
                  Best window: {formatMonthList(sr.bestMonths)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 12-Month Breakdown Table */}
      <section className="mt-12 print-break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold text-slate-900">
            Month-by-Month Climate Table
          </h2>
          {compareSuggestion && (
            <a
              href={buildPath(locale, `compare/${destination.slug}-vs-${compareSuggestion.slug}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(
                  buildPath(locale, `compare/${destination.slug}-vs-${compareSuggestion.slug}`),
                );
              }}
              className="text-xs font-medium text-[#1E3A5F] hover:underline no-print"
            >
              Compare {destination.name} vs {compareSuggestion.name}
            </a>
          )}
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-start text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3 text-start">Month</th>
                <th className="px-4 py-3 text-start">Season</th>
                <th className="px-4 py-3 text-end">High / Low</th>
                <th className="px-4 py-3 text-end">Rain Days</th>
                <th className="px-4 py-3 text-end">Humidity</th>
                <th className="px-4 py-3 text-end">Sun Hrs</th>
                {destination.isCoastal && (
                  <th className="px-4 py-3 text-end">Sea Temp</th>
                )}
                <th className="px-4 py-3 text-end">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {destination.months.map((m) => {
                const score = computeComfortScore(m);
                const sStyle = getSeasonStyle(m.season);
                const mPath = buildPath(locale, `best-time-to-visit/${destination.slug}/${m.month}`);
                return (
                  <tr key={m.month} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium whitespace-nowrap">
                      <a
                        href={mPath}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(mPath);
                        }}
                        className="text-[#1E3A5F] hover:underline"
                      >
                        {t.months[m.month]}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">
                      <span className={`font-medium ${sStyle.text}`}>
                        {sStyle.label}
                      </span>
                      {m.warningTag && (
                        <span className="text-slate-400"> · {m.warningTag}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-end font-mono text-xs tabular-nums whitespace-nowrap">
                      {formatTemp(m.highC, unit)} / {formatTemp(m.lowC, unit)}
                    </td>
                    <td className="px-4 py-3 text-end font-mono text-xs tabular-nums">
                      {m.rainDays}d
                    </td>
                    <td className="px-4 py-3 text-end font-mono text-xs tabular-nums">
                      {m.humidityPct}%
                    </td>
                    <td className="px-4 py-3 text-end font-mono text-xs tabular-nums">
                      {m.sunshineHrs}h
                    </td>
                    {destination.isCoastal && (
                      <td className="px-4 py-3 text-end font-mono text-xs tabular-nums">
                        {m.seaTempC !== null ? formatTemp(m.seaTempC, unit) : '—'}
                      </td>
                    )}
                    <td className="px-4 py-3 text-end font-mono text-xs font-semibold tabular-nums text-slate-900">
                      {score}/100
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Festivals & Events Overlay */}
      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-slate-900">{t.festivalsHeading}</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {destination.festivals.map((fest) => (
            <div
              key={fest.name}
              className="rounded-lg border border-slate-200 bg-white p-5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-serif text-lg font-semibold text-slate-900">
                  {fest.name}
                </h3>
                <span className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
                  {fest.dates}
                </span>
              </div>
              <div className="mt-1 text-xs font-medium text-[#1E3A5F]">
                Crowd/price impact: {fest.impact} · {t.months[fest.month]}
              </div>
              <p className="mt-2 text-sm text-slate-600">{fest.note}</p>
            </div>
          ))}
        </div>
      </section>

      <FAQSection heading={t.faqHeading} items={faqs} />
    </main>
  );
}
