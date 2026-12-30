import { useEffect, useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { DESTINATIONS } from '../data/index.ts';
import { BEST_FOR_INDEX_META, COLLECTION_HUBS, REGION_HUBS } from '../data/collections.ts';
import { MONTHS, TARGET_YEAR } from '../i18n/config.ts';
import { getTranslations } from '../i18n/translations.ts';
import type { LocaleCode } from '../types/travel.ts';
import { buildPath, computeComfortScore, getDestinationMonth } from '../utils/scoring.ts';
import {
  applySeoHead,
  buildBreadcrumbSchema,
  buildCollectionSchema,
  buildFaqSchema,
} from '../utils/seo.ts';
import { AdSlot } from '../components/AdSlot.tsx';
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';
import { FAQSection } from '../components/FAQSection.tsx';
import { QuickAnswerBox } from '../components/QuickAnswerBox.tsx';

interface BestForIndexPageProps {
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

export function BestForIndexPage({ locale, onNavigate }: BestForIndexPageProps) {
  const t = getTranslations(locale);

  const monthlyGlobalAvg = useMemo(
    () =>
      MONTHS.map((m) => {
        const scores = DESTINATIONS.map((d) => computeComfortScore(getDestinationMonth(d, m)));
        return {
          month: m,
          avgScore: Math.round(scores.reduce((s, v) => s + v, 0) / scores.length),
        };
      }),
    [],
  );

  useEffect(() => {
    const path = buildPath(locale, 'best-for');
    applySeoHead({
      locale,
      canonicalPath: path,
      unlocalizedPath: 'best-for',
      title: BEST_FOR_INDEX_META.seoTitle,
      description: BEST_FOR_INDEX_META.seoDescription,
      ogType: 'website',
      schemas: [
        buildCollectionSchema(
          'Curated Travel Collections & Regional Climate Hubs',
          BEST_FOR_INDEX_META.seoDescription,
          path,
          [
            ...COLLECTION_HUBS.map((c) => ({
              name: c.heading,
              path: buildPath(locale, `best-for/${c.slug}`),
            })),
            ...REGION_HUBS.map((r) => ({
              name: r.heading,
              path: buildPath(locale, `region/${r.slug}`),
            })),
          ],
        ),
        buildBreadcrumbSchema([
          { name: 'Home', path: buildPath(locale, '') },
          { name: 'Best For Collections', path },
        ]),
        buildFaqSchema(BEST_FOR_INDEX_META.faqs),
      ],
    });
  }, [locale]);

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  // Inline SVG chart dimensions
  const w = 720;
  const h = 190;
  const padL = 36;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const xFor = (i: number) => padL + (i + 0.5) * (innerW / 12);
  const yFor = (val: number) => padT + innerH - (val / 100) * innerH;

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-12">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: 'Best For Collections' },
        ]}
        onNavigate={onNavigate}
      />

      <header className="max-w-3xl">
        <div className="text-xs font-medium text-slate-500">
          Curated Atlas · {DESTINATIONS.length} Destinations · {DESTINATIONS.length * 12} Monthly Records
        </div>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold leading-tight text-slate-900">
          Best Destinations by Vibe, Season &amp; Region ({TARGET_YEAR})
        </h1>
      </header>

      <QuickAnswerBox
        label={t.quickAnswerLabel}
        summary={BEST_FOR_INDEX_META.quickAnswer}
      />

      {/* Curated Travel Collections Grid */}
      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-slate-900">Curated Travel Collections</h2>
        <p className="mt-1 text-sm text-slate-600">
          Data-ranked shortlists tailored to beaches, warm winters, value budgets, spring blooms, autumn color, and quiet shoulders.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {COLLECTION_HUBS.map((hub) => {
            const list = hub.getDestinations();
            const href = buildPath(locale, `best-for/${hub.slug}`);
            const preview = list.slice(0, 3).map((d) => d.name).join(', ');
            return (
              <a
                key={hub.slug}
                href={href}
                onClick={(e) => go(e, href)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-[#1E3A5F]/50 hover:bg-slate-50/40"
              >
                <div>
                  <div className="font-mono text-xs text-slate-500 tabular-nums">
                    {list.length} destinations
                  </div>
                  <h3 className="mt-1.5 font-serif text-xl font-semibold text-slate-900 group-hover:text-[#1E3A5F]">
                    {hub.label}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {hub.tagline}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                  <span className="truncate text-slate-500">Top: {preview}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#1E3A5F]">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Regional Pillar Hubs */}
      <section className="mt-12">
        <h2 className="text-2xl font-semibold text-slate-900">Browse by World Region</h2>
        <p className="mt-1 text-sm text-slate-600">
          Side-by-side seasonal climate calendars across six global travel regions.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {REGION_HUBS.map((region) => {
            const list = region.getDestinations();
            const href = buildPath(locale, `region/${region.slug}`);
            return (
              <a
                key={region.slug}
                href={href}
                onClick={(e) => go(e, href)}
                className="group flex items-center justify-between rounded-lg border border-slate-200 bg-white px-5 py-4 transition-colors hover:border-[#1E3A5F]/50"
              >
                <div className="min-w-0">
                  <div className="font-serif text-lg font-semibold text-slate-900 group-hover:text-[#1E3A5F]">
                    {region.regionName}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {list.length} destination guides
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
      </section>

      {/* Global Average Comfort Score Chart */}
      <section className="mt-12 rounded-xl border border-slate-200 bg-white p-5 sm:p-7" dir="ltr">
        <h2 className="text-xl font-semibold text-slate-900">
          Global Average Travel Comfort Score by Month
        </h2>
        <p className="mt-1 mb-4 text-xs text-slate-500">
          Mean comfort score across all {DESTINATIONS.length} destinations (1,200 monthly records).
        </p>
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${w} ${h}`}
            role="img"
            aria-label="Global average Travel Comfort Score by month"
            className="h-auto w-full min-w-[520px]"
          >
            {[25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line
                  x1={padL}
                  x2={w - padR}
                  y1={yFor(v)}
                  y2={yFor(v)}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={yFor(v) + 4}
                  textAnchor="end"
                  className="fill-slate-400 font-mono text-[10px]"
                >
                  {v}
                </text>
              </g>
            ))}
            {monthlyGlobalAvg.map((item, i) => {
              const barW = (innerW / 12) * 0.56;
              const bx = xFor(i) - barW / 2;
              const by = yFor(item.avgScore);
              const bh = padT + innerH - by;
              return (
                <g key={item.month}>
                  <rect
                    x={bx}
                    y={by}
                    width={barW}
                    height={bh}
                    rx={3}
                    fill="#1E3A5F"
                    fillOpacity={0.85}
                  />
                  <text
                    x={xFor(i)}
                    y={by - 5}
                    textAnchor="middle"
                    className="fill-slate-700 font-mono text-[10px] font-medium"
                  >
                    {item.avgScore}
                  </text>
                  <text
                    x={xFor(i)}
                    y={h - 12}
                    textAnchor="middle"
                    className="fill-slate-600 font-sans text-[11px]"
                  >
                    {t.monthsShort[item.month]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      <AdSlot slotId="best-for-index-mid" label={t.adLabel} />

      <FAQSection heading={t.faqHeading} items={BEST_FOR_INDEX_META.faqs} />
    </main>
  );
}
