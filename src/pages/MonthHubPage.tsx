import React, { useEffect, useMemo, useState } from 'react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { ALL_REGION_SLUGS, REGION_META, getDestinationsRankedByMonth } from '../data';
import { LAST_VERIFIED_LABEL, MONTHS, MONTH_LABELS, SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { FAQItem, LocaleCode, MonthSlug, RegionSlug } from '../types/travel';
import { TempUnit, buildPath, formatTemp } from '../utils/scoring';
import { applySeoHead, fitDescription, fitTitle } from '../utils/seo';

interface MonthHubPageProps {
  locale: LocaleCode;
  month: MonthSlug;
  unit: TempUnit;
  onNavigate: (path: string) => void;
}

export const MonthHubPage: React.FC<MonthHubPageProps> = ({
  locale,
  month,
  unit,
  onNavigate,
}) => {
  const t = getTranslations(locale);
  const mLabel = MONTH_LABELS[month];
  const [regionFilter, setRegionFilter] = useState<RegionSlug | 'all'>('all');
  const [coastalOnly, setCoastalOnly] = useState(false);

  const ranked = useMemo(() => getDestinationsRankedByMonth(month), [month]);
  const visibleRows = useMemo(
    () =>
      ranked.filter(({ destination: d }) => {
        if (regionFilter !== 'all' && d.region !== regionFilter) return false;
        if (coastalOnly && !d.coastal) return false;
        return true;
      }),
    [ranked, regionFilter, coastalOnly]
  );

  const top5 = ranked.slice(0, 5).map((r) => r.destination.name).join(', ');
  const bestBudget = useMemo(
    () =>
      ranked
        .filter((r) => r.data.comfortScore >= 72)
        .sort((a, b) => a.destination.avgDailyBudgetUsd - b.destination.avgDailyBudgetUsd)
        .slice(0, 3)
        .map((r) => r.destination.name)
        .join(', '),
    [ranked]
  );

  const qa = `The highest-rated places to visit in ${mLabel} 2027 include ${top5}, all scoring above ${ranked[4]?.data.comfortScore || 80}/100 on our Travel Comfort Score. Compare all 150 global destinations below by daytime high temperatures, monthly rainfall, sea warmth, crowd index, and estimated daily travel budget.`;

  const faqs: FAQItem[] = [
    {
      q: `Where is the best weather in ${mLabel} 2027?`,
      a: `${ranked[0]?.destination.name} (${ranked[0]?.data.comfortScore}/100), ${ranked[1]?.destination.name}, and ${ranked[2]?.destination.name} lead our global climate rankings for ${mLabel}.`,
    },
    {
      q: `Which ${mLabel} destinations offer the best budget value?`,
      a: `Among destinations scoring 72+ in ${mLabel}, ${bestBudget || 'South and Southeast Asia picks'} offer the lowest estimated daily mid-range budgets in USD.`,
    },
    {
      q: `How do I compare beach warmth during ${mLabel}?`,
      a: `Use the Coastal filter below to view sea surface temperatures across coastal destinations and identify comfortable 24–29°C swimming windows.`,
    },
  ];

  useEffect(() => {
    const title = fitTitle(
      `Where to Go in ${mLabel} 2027: Top 150 Destinations`,
      'Climate Rankings',
      62,
      50
    );
    const desc = fitDescription(
      `Ranked 150 global destinations for ${mLabel} 2027 by Travel Comfort Score, rainfall, sea warmth, crowds, and budget. Top picks: ${top5}.`,
      'Free monthly climate planner.',
      158,
      140
    );
    applySeoHead({
      title,
      description: desc,
      locale,
      subpath: `where-to-go-in/${month}`,
      ogType: 'article',
      articleHeadline: `Where to Go in ${mLabel} 2027: 150 Destinations Ranked`,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: mLabel, url: `${SITE_URL}${buildPath(locale, `where-to-go-in/${month}`)}` },
      ],
      itemList: ranked.slice(0, 25).map(({ destination: d }) => ({
        name: d.name,
        url: `${SITE_URL}${buildPath(locale, `best-time-to-visit/${d.slug}/${month}`)}`,
      })),
      faqs,
    });
  }, [locale, month, mLabel, top5, ranked]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: `Where to Go in ${mLabel}` },
        ]}
        onNavigate={onNavigate}
      />

      <h1 className="font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
        Where to Go in {mLabel} (2027)
      </h1>
      <p className="mt-1 font-mono text-xs text-slate-500">
        Last verified: {LAST_VERIFIED_LABEL} · All {ranked.length} destinations ranked ·{' '}
        <a
          href={buildPath(locale, 'methodology')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildPath(locale, 'methodology'));
          }}
          className="text-sky-800 underline hover:text-sky-900"
        >
          Methodology
        </a>
      </p>
      <QuickAnswerBox label={t.quickAnswerLabel} text={qa} />

      {/* Month Switcher */}
      <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Switch month">
        {MONTHS.map((m) => (
          <a
            key={m}
            href={buildPath(locale, `where-to-go-in/${m}`)}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildPath(locale, `where-to-go-in/${m}`));
            }}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
              m === month ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {MONTH_LABELS[m].slice(0, 3)}
          </a>
        ))}
      </div>

      {/* Interactive Region & Coastal Filters */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setRegionFilter('all')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
              regionFilter === 'all' ? 'bg-sky-800 text-white' : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            All ({ranked.length})
          </button>
          {ALL_REGION_SLUGS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegionFilter(r)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                regionFilter === r ? 'bg-sky-800 text-white' : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              {REGION_META[r].name}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setCoastalOnly((p) => !p)}
          aria-pressed={coastalOnly}
          className={`rounded-lg px-3 py-1 text-xs font-semibold ${
            coastalOnly ? 'bg-emerald-800 text-white' : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          Coastal / Sea Temp Only
        </button>
      </div>

      <AdSlot format="horizontal" slotId="month-hub-top" />

      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white" dir="ltr">
        <table className="w-full min-w-[740px] border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">#</th>
              <th className="px-4 py-3 font-semibold">Destination</th>
              <th className="px-4 py-3 font-semibold">Score</th>
              <th className="px-4 py-3 font-semibold">High / Low</th>
              <th className="px-4 py-3 font-semibold">Rain</th>
              <th className="px-4 py-3 font-semibold">Sea</th>
              <th className="px-4 py-3 font-semibold">Crowds</th>
              <th className="px-4 py-3 font-semibold">Budget/d</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleRows.map(({ destination: d, data }, idx) => {
              const href = buildPath(locale, `best-time-to-visit/${d.slug}/${month}`);
              return (
                <tr key={d.slug} className="hover:bg-sky-50/40">
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-400">{idx + 1}</td>
                  <td className="px-4 py-2.5">
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(href);
                      }}
                      className="font-semibold text-slate-900 hover:text-sky-800"
                    >
                      {d.name}
                    </a>
                    <span className="ms-2 text-xs text-slate-500">{d.country}</span>
                  </td>
                  <td className="px-4 py-2.5 font-mono font-bold tabular-nums text-emerald-800">{data.comfortScore}</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums">{formatTemp(data.highC, unit)} / {formatTemp(data.lowC, unit)}</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums">{data.rainMm} mm</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-sky-800">
                    {data.seaTempC !== null ? formatTemp(data.seaTempC, unit) : '—'}
                  </td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-slate-600">{data.crowdIndex}/100</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums">${d.avgDailyBudgetUsd}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <FAQSection heading={t.faqHeading} faqs={faqs} />
    </div>
  );
};
