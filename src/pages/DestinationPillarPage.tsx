import React, { useEffect, useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ClimateChart } from '../components/ClimateChart';
import { CrowdPriceCalendar } from '../components/CrowdPriceCalendar';
import { DestinationCard } from '../components/DestinationCard';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { COMPARE_PRESETS, REGION_META, getDestinationsByRegion } from '../data';
import { LAST_VERIFIED_LABEL, MONTH_LABELS, MONTH_SHORT, SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { Destination, LocaleCode } from '../types/travel';
import { TempUnit, buildPath, formatTemp } from '../utils/scoring';
import { applySeoHead } from '../utils/seo';

interface DestinationPillarPageProps {
  locale: LocaleCode;
  destination: Destination;
  unit: TempUnit;
  onNavigate: (path: string) => void;
}

export const DestinationPillarPage: React.FC<DestinationPillarPageProps> = ({
  locale,
  destination,
  unit,
  onNavigate,
}) => {
  const t = getTranslations(locale);

  useEffect(() => {
    applySeoHead({
      title: destination.seoTitle,
      description: destination.seoDescription,
      locale,
      subpath: `best-time-to-visit/${destination.slug}`,
      ogType: 'article',
      articleHeadline: `Best Time to Visit ${destination.name}, ${destination.country} (2027)`,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: REGION_META[destination.region].name, url: `${SITE_URL}${buildPath(locale, `region/${destination.region}`)}` },
        { name: destination.name, url: `${SITE_URL}${buildPath(locale, `best-time-to-visit/${destination.slug}`)}` },
      ],
      faqs: destination.faqs,
    });
  }, [locale, destination]);

  const peakM = destination.monthly.find((m) => m.month === destination.bestMonths[0]) || destination.monthly[0];

  const extremes = useMemo(() => {
    const driest = [...destination.monthly].sort((a, b) => a.rainMm - b.rainMm)[0];
    const wettest = [...destination.monthly].sort((a, b) => b.rainMm - a.rainMm)[0];
    const warmest = [...destination.monthly].sort((a, b) => b.highC - a.highC)[0];
    const bestValue =
      [...destination.monthly]
        .filter((m) => m.comfortScore >= 65)
        .sort((a, b) => a.priceIndex - b.priceIndex)[0] ||
      [...destination.monthly].sort((a, b) => a.priceIndex - b.priceIndex)[0];
    return { driest, wettest, warmest, bestValue };
  }, [destination.monthly]);

  const matchingCompares = useMemo(
    () => COMPARE_PRESETS.filter((p) => p.slugA === destination.slug || p.slugB === destination.slug),
    [destination.slug]
  );

  const relatedDestinations = useMemo(() => {
    const tagSet = new Set(destination.tags);
    return getDestinationsByRegion(destination.region)
      .filter((d) => d.slug !== destination.slug)
      .sort((a, b) => {
        const scoreA =
          (a.coastal === destination.coastal ? 2 : 0) +
          a.tags.filter((tg) => tagSet.has(tg)).length;
        const scoreB =
          (b.coastal === destination.coastal ? 2 : 0) +
          b.tags.filter((tg) => tagSet.has(tg)).length;
        return scoreB - scoreA;
      })
      .slice(0, 8);
  }, [destination]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: REGION_META[destination.region].name, href: buildPath(locale, `region/${destination.region}`) },
          { label: destination.name },
        ]}
        onNavigate={onNavigate}
      />

      <p className="text-xs font-semibold uppercase tracking-widest text-sky-800">
        {destination.country} · {destination.climateType}
      </p>
      <h1 className="mt-1 font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
        Best Time to Visit {destination.name} (2027)
      </h1>
      <p className="mt-1 font-mono text-xs text-slate-500">
        Last verified: {LAST_VERIFIED_LABEL} ·{' '}
        <a
          href={buildPath(locale, 'methodology')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildPath(locale, 'methodology'));
          }}
          className="text-sky-800 underline hover:text-sky-900"
        >
          Scoring Methodology
        </a>{' '}
        ·{' '}
        <a
          href={buildPath(locale, 'editorial-policy')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildPath(locale, 'editorial-policy'));
          }}
          className="text-sky-800 underline hover:text-sky-900"
        >
          Editorial Policy
        </a>
      </p>
      <QuickAnswerBox label={t.quickAnswerLabel} text={destination.quickAnswer} />

      {/* Key Summary Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Best Months</p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {destination.bestMonths.map((m) => MONTH_SHORT[m]).join(', ')}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Peak Comfort</p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-800">
            {peakM.comfortScore}/100
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Avg Daily Budget</p>
          <p className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-900">
            ${destination.avgDailyBudgetUsd} USD
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Headline Event</p>
          <p className="mt-1 text-xs font-semibold text-slate-900">{destination.peakFestival}</p>
        </div>
      </div>

      {/* Derived Seasonal Decision Highlights */}
      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-editorial text-lg font-bold text-slate-900">
          At-a-Glance Seasonal Windows for {destination.name}
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Best Value Window</p>
            <a
              href={buildPath(locale, `best-time-to-visit/${destination.slug}/${extremes.bestValue.month}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${extremes.bestValue.month}`));
              }}
              className="font-semibold text-sky-900 hover:underline"
            >
              {MONTH_LABELS[extremes.bestValue.month]}
            </a>
            <p className="font-mono text-xs text-slate-500">
              Price {extremes.bestValue.priceIndex}/100 · Score {extremes.bestValue.comfortScore}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Driest Month</p>
            <a
              href={buildPath(locale, `best-time-to-visit/${destination.slug}/${extremes.driest.month}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${extremes.driest.month}`));
              }}
              className="font-semibold text-sky-900 hover:underline"
            >
              {MONTH_LABELS[extremes.driest.month]}
            </a>
            <p className="font-mono text-xs text-slate-500">{extremes.driest.rainMm} mm rain</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Warmest Month</p>
            <a
              href={buildPath(locale, `best-time-to-visit/${destination.slug}/${extremes.warmest.month}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${extremes.warmest.month}`));
              }}
              className="font-semibold text-sky-900 hover:underline"
            >
              {MONTH_LABELS[extremes.warmest.month]}
            </a>
            <p className="font-mono text-xs text-slate-500">{formatTemp(extremes.warmest.highC, unit)} avg high</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Wettest Month</p>
            <a
              href={buildPath(locale, `best-time-to-visit/${destination.slug}/${extremes.wettest.month}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${extremes.wettest.month}`));
              }}
              className="font-semibold text-sky-900 hover:underline"
            >
              {MONTH_LABELS[extremes.wettest.month]}
            </a>
            <p className="font-mono text-xs text-slate-500">{extremes.wettest.rainMm} mm rain</p>
          </div>
        </div>
      </section>

      <div className="mt-6">
        <ClimateChart monthly={destination.monthly} unit={unit} title={`${destination.name} 12-Month Temperature & Rainfall`} />
      </div>

      <AdSlot format="horizontal" slotId="dest-mid" />

      <div className="mt-6">
        <CrowdPriceCalendar
          locale={locale}
          destSlug={destination.slug}
          monthly={destination.monthly}
          onNavigate={onNavigate}
        />
      </div>

      {/* Full 12-Month Data Table */}
      <section className="mt-8">
        <h2 className="font-editorial text-2xl font-bold text-slate-900">
          {destination.name} Monthly Weather &amp; Travel Table
        </h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white" dir="ltr">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Month</th>
                <th className="px-4 py-3 font-semibold">High / Low</th>
                <th className="px-4 py-3 font-semibold">Rain (mm)</th>
                <th className="px-4 py-3 font-semibold">Sun hrs</th>
                {destination.coastal && <th className="px-4 py-3 font-semibold">Sea</th>}
                <th className="px-4 py-3 font-semibold">Score</th>
                <th className="px-4 py-3 font-semibold">Season</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {destination.monthly.map((m) => {
                const href = buildPath(locale, `best-time-to-visit/${destination.slug}/${m.month}`);
                return (
                  <tr key={m.month} className="hover:bg-sky-50/40">
                    <td className="px-4 py-2.5 font-sans font-semibold">
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(href);
                        }}
                        className="text-sky-900 hover:underline"
                      >
                        {MONTH_LABELS[m.month]}
                      </a>
                    </td>
                    <td className="px-4 py-2.5">
                      {formatTemp(m.highC, unit)} / {formatTemp(m.lowC, unit)}
                    </td>
                    <td className="px-4 py-2.5">{m.rainMm} mm</td>
                    <td className="px-4 py-2.5">{m.sunHours} h</td>
                    {destination.coastal && (
                      <td className="px-4 py-2.5">{m.seaTempC !== null ? formatTemp(m.seaTempC, unit) : '—'}</td>
                    )}
                    <td className="px-4 py-2.5 font-semibold text-emerald-800">{m.comfortScore}</td>
                    <td className="px-4 py-2.5 font-sans text-xs capitalize text-slate-600">{m.season}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Contextual Comparisons & Global Month Hubs */}
      <section className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-editorial text-lg font-bold text-slate-900">
            Explore Global Rankings for {destination.name}&apos;s Peak Months
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {destination.bestMonths.map((m) => (
              <a
                key={m}
                href={buildPath(locale, `where-to-go-in/${m}`)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(buildPath(locale, `where-to-go-in/${m}`));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-sky-900 hover:border-sky-600"
              >
                Where to go in {MONTH_LABELS[m]} <ArrowRight className="h-3 w-3 rtl:rotate-180" />
              </a>
            ))}
          </div>
        </div>

        {matchingCompares.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-editorial text-lg font-bold text-slate-900">
              Compare {destination.name} Side by Side
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {matchingCompares.map((p) => (
                <a
                  key={p.slug}
                  href={buildPath(locale, `compare/${p.slug}`)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(buildPath(locale, `compare/${p.slug}`));
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-sky-600 hover:text-sky-900"
                >
                  {p.label} <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Related Regional Destinations */}
      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-editorial text-2xl font-bold text-slate-900">
            Similar Destinations in {REGION_META[destination.region].name}
          </h2>
          <a
            href={buildPath(locale, `region/${destination.region}`)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildPath(locale, `region/${destination.region}`));
            }}
            className="text-xs font-semibold text-sky-800 hover:underline"
          >
            All {REGION_META[destination.region].name} guides →
          </a>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {relatedDestinations.map((rel) => (
            <DestinationCard key={rel.slug} locale={locale} destination={rel} unit={unit} onNavigate={onNavigate} />
          ))}
        </div>
      </section>

      <FAQSection heading={t.faqHeading} faqs={destination.faqs} />
    </div>
  );
};
