import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { COLLECTION_HUBS, REGION_HUBS, type CuratedHubMeta } from '../data/collections.ts';
import { getDestinationImage } from '../data/images.ts';
import { MONTHS } from '../i18n/config.ts';
import { getTranslations } from '../i18n/translations.ts';
import type { Destination, LocaleCode, MonthSlug, TempUnit } from '../types/travel.ts';
import {
  buildPath,
  computeComfortScore,
  formatMonthList,
  formatTemp,
  getBestComfortMonth,
  getDestinationMonth,
  getSeasonStyle,
} from '../utils/scoring.ts';
import {
  applySeoHead,
  buildBreadcrumbSchema,
  buildCollectionSchema,
  buildFaqSchema,
} from '../utils/seo.ts';
import { AdSlot } from '../components/AdSlot.tsx';
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';
import { ComfortScoreBadge } from '../components/ComfortScoreBadge.tsx';
import { FAQSection } from '../components/FAQSection.tsx';
import { QuickAnswerBox } from '../components/QuickAnswerBox.tsx';
import { TempToggle } from '../components/TempToggle.tsx';

interface CuratedHubPageProps {
  hub: CuratedHubMeta;
  locale: LocaleCode;
  unit: TempUnit;
  onUnitChange: (u: TempUnit) => void;
  onNavigate: (path: string) => void;
}

type SortKey = 'score' | 'temp' | 'price' | 'sea';

const ACCENT_GRADIENTS: Record<Destination['accentTone'], string> = {
  lapis: 'from-[#1E3A5F] to-[#2F5380]',
  teal: 'from-[#0F4C5C] to-[#1D7874]',
  slate: 'from-[#1E293B] to-[#334155]',
  ochre: 'from-[#78350F] to-[#9A3412]',
  forest: 'from-[#14532D] to-[#1E6B3E]',
  burgundy: 'from-[#6B1D2F] to-[#882B3E]',
};

export function CuratedHubPage({
  hub,
  locale,
  unit,
  onUnitChange,
  onNavigate,
}: CuratedHubPageProps) {
  const t = getTranslations(locale);
  const [selectedMonth, setSelectedMonth] = useState<MonthSlug>(hub.defaultMonth);
  const [maxPriceIndex, setMaxPriceIndex] = useState<number>(100);
  const [minScore, setMinScore] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortKey>(
    hub.highlightMetric === 'sea'
      ? 'sea'
      : hub.highlightMetric === 'price'
      ? 'price'
      : 'score',
  );

  useEffect(() => {
    setSelectedMonth(hub.defaultMonth);
    setMaxPriceIndex(100);
    setMinScore(0);
    setSortBy(
      hub.highlightMetric === 'sea'
        ? 'sea'
        : hub.highlightMetric === 'price'
        ? 'price'
        : 'score',
    );
  }, [hub]);

  const baseDestinations = useMemo(() => hub.getDestinations(), [hub]);

  const filtered = useMemo(() => {
    return baseDestinations
      .map((destination) => {
        const monthData = getDestinationMonth(destination, selectedMonth);
        const bestInfo = getBestComfortMonth(destination);
        return {
          destination,
          monthData,
          score: computeComfortScore(monthData),
          bestMonthSlug: bestInfo.month.month,
          bestScore: bestInfo.score,
        };
      })
      .filter(({ monthData, score }) => {
        if (monthData.priceIndex > maxPriceIndex) return false;
        if (score < minScore) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'temp') return b.monthData.highC - a.monthData.highC;
        if (sortBy === 'price') return a.monthData.priceIndex - b.monthData.priceIndex;
        if (sortBy === 'sea') return (b.monthData.seaTempC ?? -10) - (a.monthData.seaTempC ?? -10);
        return b.score - a.score;
      });
  }, [baseDestinations, selectedMonth, maxPriceIndex, minScore, sortBy]);

  const monthlySummary = useMemo(
    () =>
      MONTHS.map((m) => {
        const slice = baseDestinations.map((d) => getDestinationMonth(d, m));
        const avgScore = Math.round(
          slice.reduce((s, item) => s + computeComfortScore(item), 0) / Math.max(1, slice.length),
        );
        const avgHigh = Math.round(
          slice.reduce((s, item) => s + item.highC, 0) / Math.max(1, slice.length),
        );
        const coastalItems = slice.filter((item) => item.seaTempC !== null);
        const avgSea =
          coastalItems.length > 0
            ? Math.round(
                coastalItems.reduce((s, item) => s + (item.seaTempC ?? 0), 0) / coastalItems.length,
              )
            : null;
        return { month: m, avgScore, avgHigh, avgSea };
      }),
    [baseDestinations],
  );

  const unlocalizedPath = hub.kind === 'collection' ? `best-for/${hub.slug}` : `region/${hub.slug}`;

  useEffect(() => {
    const path = buildPath(locale, unlocalizedPath);
    const breadcrumbItems =
      hub.kind === 'collection'
        ? [
            { name: 'Home', path: buildPath(locale, '') },
            { name: 'Best For Collections', path: buildPath(locale, 'best-for') },
            { name: hub.label, path },
          ]
        : [
            { name: 'Home', path: buildPath(locale, '') },
            { name: hub.regionName ?? hub.label, path },
          ];

    applySeoHead({
      locale,
      canonicalPath: path,
      unlocalizedPath,
      title: hub.seoTitle,
      description: hub.seoDescription,
      ogType: 'website',
      schemas: [
        buildCollectionSchema(
          hub.heading,
          hub.seoDescription,
          path,
          baseDestinations.slice(0, 30).map((d) => ({
            name: d.name,
            path: buildPath(locale, `best-time-to-visit/${d.slug}`),
          })),
        ),
        buildBreadcrumbSchema(breadcrumbItems),
        buildFaqSchema(hub.faqs),
      ],
    });
  }, [baseDestinations, hub, locale, unlocalizedPath]);

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  // Inline SVG chart dimensions
  const w = 720;
  const h = 210;
  const padL = 40;
  const padR = 40;
  const padT = 22;
  const padB = 34;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const xFor = (i: number) => padL + (i + 0.5) * (innerW / 12);
  const yScore = (s: number) => padT + innerH - (s / 100) * innerH;
  const allHighs = monthlySummary.map((x) => x.avgHigh);
  const minT = Math.min(0, Math.floor((Math.min(...allHighs) - 4) / 5) * 5);
  const maxT = Math.max(30, Math.ceil((Math.max(...allHighs) + 4) / 5) * 5);
  const yTemp = (c: number) => padT + innerH - ((c - minT) / Math.max(10, maxT - minT)) * innerH;

  const tempLinePts = monthlySummary
    .map((item, i) => `${xFor(i).toFixed(1)},${yTemp(item.avgHigh).toFixed(1)}`)
    .join(' ');

  const peerHubs = hub.kind === 'collection' ? COLLECTION_HUBS : REGION_HUBS;

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-12">
      <Breadcrumbs
        items={
          hub.kind === 'collection'
            ? [
                { label: 'Home', href: buildPath(locale, '') },
                { label: 'Best For Collections', href: buildPath(locale, 'best-for') },
                { label: hub.label },
              ]
            : [
                { label: 'Home', href: buildPath(locale, '') },
                { label: hub.regionName ?? hub.label },
              ]
        }
        onNavigate={onNavigate}
      />

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <div className="text-xs font-medium text-slate-500">
            {hub.kind === 'collection' ? 'Curated Collection' : 'Regional Climate Hub'} ·{' '}
            {baseDestinations.length} destinations
          </div>
          <h1 className="mt-2 text-3xl sm:text-4xl font-semibold leading-tight text-slate-900">
            {hub.heading}
          </h1>
          <p className="mt-2 text-base text-slate-600">{hub.tagline}</p>
        </div>
        <TempToggle unit={unit} onChange={onUnitChange} />
      </div>

      {/* 40-60 Word Quick Answer Box immediately below H1 */}
      <QuickAnswerBox label={t.quickAnswerLabel} summary={hub.quickAnswer} />

      {/* Peer Switcher Strip */}
      <div className="no-print mt-6 flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-white p-1">
        {peerHubs.map((peer) => {
          const isCurrent = peer.slug === hub.slug;
          const peerPath = buildPath(
            locale,
            peer.kind === 'collection' ? `best-for/${peer.slug}` : `region/${peer.slug}`,
          );
          return (
            <a
              key={peer.slug}
              href={peerPath}
              onClick={(e) => go(e, peerPath)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                isCurrent
                  ? 'bg-[#1E3A5F] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {peer.shortLabel}
            </a>
          );
        })}
      </div>

      {/* Inline SVG Summary Chart */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 sm:p-7" dir="ltr">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              12-Month Group Climate &amp; Comfort Overview
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Average Travel Comfort Score (bars) and daytime high temperature (line) across {baseDestinations.length} destinations. Click a month bar to filter below.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#BFDBFE]" aria-hidden="true" />
              Comfort Score
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-[#1E3A5F]" aria-hidden="true" />
              Avg High ({unit === 'F' ? '°F' : '°C'})
            </span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${w} ${h}`}
            role="img"
            aria-label={`${hub.heading} monthly comfort and temperature chart`}
            className="h-auto w-full min-w-[540px]"
          >
            {[25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line
                  x1={padL}
                  x2={w - padR}
                  y1={yScore(v)}
                  y2={yScore(v)}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={yScore(v) + 4}
                  textAnchor="end"
                  className="fill-slate-400 font-mono text-[10px]"
                >
                  {v}
                </text>
              </g>
            ))}

            {[minT, Math.round((minT + maxT) / 2), maxT].map((tv) => (
              <text
                key={tv}
                x={w - padR + 8}
                y={yTemp(tv) + 4}
                textAnchor="start"
                className="fill-slate-400 font-mono text-[10px]"
              >
                {unit === 'F' ? `${Math.round((tv * 9) / 5 + 32)}°` : `${tv}°`}
              </text>
            ))}

            {monthlySummary.map((item, i) => {
              const barW = (innerW / 12) * 0.52;
              const bx = xFor(i) - barW / 2;
              const by = yScore(item.avgScore);
              const bh = padT + innerH - by;
              const isActive = item.month === selectedMonth;
              return (
                <g
                  key={item.month}
                  onClick={() => setSelectedMonth(item.month)}
                  className="cursor-pointer"
                >
                  <rect
                    x={bx}
                    y={by}
                    width={barW}
                    height={bh}
                    rx={2.5}
                    fill={isActive ? '#1E3A5F' : '#BFDBFE'}
                    fillOpacity={isActive ? 0.9 : 0.8}
                  />
                  <text
                    x={xFor(i)}
                    y={h - 12}
                    textAnchor="middle"
                    className={`font-sans text-[11px] ${
                      isActive ? 'fill-[#0F172A] font-semibold' : 'fill-slate-600'
                    }`}
                  >
                    {t.monthsShort[item.month]}
                  </text>
                </g>
              );
            })}

            <polyline
              fill="none"
              stroke="#0F766E"
              strokeWidth={2.25}
              strokeLinejoin="round"
              strokeLinecap="round"
              points={tempLinePts}
            />
            {monthlySummary.map((item, i) => (
              <circle
                key={`pt-${item.month}`}
                cx={xFor(i)}
                cy={yTemp(item.avgHigh)}
                r={item.month === selectedMonth ? 4 : 2.5}
                fill="#0F766E"
                stroke="#FFFFFF"
                strokeWidth={1.25}
              />
            ))}
          </svg>
        </div>
      </section>

      {/* Interactive Filter Bar */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>Travel Month</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value as MonthSlug)}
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
            <span>Max Price Index</span>
            <select
              value={maxPriceIndex}
              onChange={(e) => setMaxPriceIndex(Number(e.target.value))}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
            >
              <option value={100}>Any price (≤100)</option>
              <option value={80}>Moderate or lower (≤80)</option>
              <option value={65}>Good value (≤65)</option>
              <option value={50}>Budget / off-peak (≤50)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>Min Comfort Score</span>
            <select
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
            >
              <option value={0}>Any score</option>
              <option value={55}>55+ (Decent)</option>
              <option value={65}>65+ (Good)</option>
              <option value={75}>75+ (Excellent)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>Sort By</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-[#1E3A5F] focus:outline-none"
            >
              <option value="score">Highest Comfort Score</option>
              <option value="temp">Warmest High Temp</option>
              <option value="price">Lowest Price Index</option>
              {baseDestinations.some((d) => d.isCoastal) && (
                <option value="sea">Warmest Sea Temp</option>
              )}
            </select>
          </label>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
            {baseDestinations.length} destinations for <strong>{t.months[selectedMonth]}</strong>
          </span>
          {(maxPriceIndex !== 100 || minScore !== 0 || selectedMonth !== hub.defaultMonth) && (
            <button
              type="button"
              onClick={() => {
                setSelectedMonth(hub.defaultMonth);
                setMaxPriceIndex(100);
                setMinScore(0);
              }}
              className="font-medium text-[#1E3A5F] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Dynamic Destination Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(({ destination, monthData, score, bestMonthSlug }) => {
          const seasonStyle = getSeasonStyle(monthData.season);
          const img = getDestinationImage(destination.slug) ?? destination.imageUrl;
          const pillarPath = buildPath(locale, `best-time-to-visit/${destination.slug}`);
          const bestMonthPath = buildPath(
            locale,
            `best-time-to-visit/${destination.slug}/${bestMonthSlug}`,
          );
          const activeMonthPath = buildPath(
            locale,
            `best-time-to-visit/${destination.slug}/${selectedMonth}`,
          );

          return (
            <article
              key={destination.slug}
              className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-colors hover:border-[#1E3A5F]/50"
            >
              <a
                href={activeMonthPath}
                onClick={(e) => go(e, activeMonthPath)}
                className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100"
              >
                {img ? (
                  <>
                    <img
                      src={img}
                      alt={`${destination.name}, ${destination.country}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <div className="absolute bottom-3 start-3 end-3 text-white">
                      <div className="font-serif text-xl font-semibold leading-tight">
                        {destination.name}
                      </div>
                      <div className="text-xs text-white/90">{destination.country}</div>
                    </div>
                  </>
                ) : (
                  <div
                    className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${ACCENT_GRADIENTS[destination.accentTone]} p-4 text-white`}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] text-white/80">
                      <span>{destination.region}</span>
                      <span>${destination.avgDailyBudgetUsd}/day</span>
                    </div>
                    <div>
                      <div className="font-serif text-xl font-semibold leading-tight">
                        {destination.name}
                      </div>
                      <div className="text-xs text-white/80">{destination.country}</div>
                    </div>
                  </div>
                )}
              </a>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-medium ${seasonStyle.text}`}>
                    {seasonStyle.label} · {t.monthsShort[selectedMonth]}
                  </span>
                  <ComfortScoreBadge score={score} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 border-y border-slate-100 py-2.5 text-xs">
                  <div>
                    <div className="text-slate-500">High / Low</div>
                    <div className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatTemp(monthData.highC, unit)} / {formatTemp(monthData.lowC, unit)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">
                      {destination.isCoastal && monthData.seaTempC !== null
                        ? 'Sea / Rain'
                        : 'Rain / Price'}
                    </div>
                    <div className="font-mono font-semibold text-slate-900 tabular-nums">
                      {destination.isCoastal && monthData.seaTempC !== null
                        ? `${formatTemp(monthData.seaTempC, unit)} · ${monthData.rainDays}d`
                        : `${monthData.rainDays}d · ${monthData.priceIndex}/100`}
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 text-xs text-slate-600">
                  <div>
                    <span className="font-medium text-slate-800">Peak:</span>{' '}
                    {formatMonthList(destination.bestMonths)}
                  </div>
                  <div className="mt-0.5">
                    <span className="font-medium text-slate-800">Shoulder:</span>{' '}
                    {formatMonthList(destination.shoulderMonths)}
                  </div>
                </div>

                <div className="mt-auto pt-4 flex items-center justify-between gap-2 text-xs font-medium">
                  <a
                    href={pillarPath}
                    onClick={(e) => go(e, pillarPath)}
                    className="text-slate-700 hover:text-[#1E3A5F] hover:underline"
                  >
                    12-month guide
                  </a>
                  <a
                    href={bestMonthPath}
                    onClick={(e) => go(e, bestMonthPath)}
                    className="inline-flex items-center gap-1 text-[#1E3A5F] hover:underline"
                  >
                    Best: {t.monthsShort[bestMonthSlug]}
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-full rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
            No destinations match your current filters in {t.months[selectedMonth]}. Try raising the max price index or lowering the minimum score.
          </div>
        )}
      </div>

      <AdSlot slotId={`hub-${hub.slug}-mid`} label={t.adLabel} />

      <FAQSection heading={t.faqHeading} items={hub.faqs} />
    </main>
  );
}
