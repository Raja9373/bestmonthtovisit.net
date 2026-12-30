import React, { useEffect } from 'react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { COMPARE_PRESETS, getDestinationBySlug } from '../data';
import { MONTH_LABELS, MONTH_SHORT, SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { ComparePreset, FAQItem, LocaleCode } from '../types/travel';
import { TempUnit, buildPath, formatTemp } from '../utils/scoring';
import { applySeoHead } from '../utils/seo';

interface ComparePageProps {
  locale: LocaleCode;
  preset: ComparePreset;
  unit: TempUnit;
  onNavigate: (path: string) => void;
}

export const ComparePage: React.FC<ComparePageProps> = ({
  locale,
  preset,
  unit,
  onNavigate,
}) => {
  const t = getTranslations(locale);
  const a = getDestinationBySlug(preset.slugA)!;
  const b = getDestinationBySlug(preset.slugB)!;

  const qa = `Compare ${a.name} vs ${b.name} month by month for 2027. ${a.name} peaks in ${a.bestMonths.map((m) => MONTH_LABELS[m]).join(', ')} (~$${a.avgDailyBudgetUsd}/day), while ${b.name} peaks in ${b.bestMonths.map((m) => MONTH_LABELS[m]).join(', ')} (~$${b.avgDailyBudgetUsd}/day). Use the side-by-side comfort chart and rainfall table below to pick the drier, better-value window.`;

  const faqs: FAQItem[] = [
    {
      q: `Which is warmer and sunnier: ${a.name} or ${b.name}?`,
      a: `Peak comfort in ${a.name} sits in ${MONTH_LABELS[a.bestMonths[0]]}, whereas ${b.name} shines strongest in ${MONTH_LABELS[b.bestMonths[0]]}. Check the monthly high/low columns below for exact shifts.`,
    },
    {
      q: `Which destination is cheaper: ${a.name} or ${b.name}?`,
      a: `Mid-range budgets average $${a.avgDailyBudgetUsd}/day in ${a.name} compared to $${b.avgDailyBudgetUsd}/day in ${b.name}.`,
    },
    {
      q: `Should I combine ${a.name} and ${b.name} on one trip?`,
      a: `Focus on overlapping months where both Travel Comfort Scores stay above 70 to minimize packing swings and monsoon rain disruptions.`,
    },
  ];

  useEffect(() => {
    const title = `${a.name} vs ${b.name} 2027: Best Month & Weather Compare`.slice(0, 62);
    const desc = `Compare ${a.name} vs ${b.name} across all 12 months for 2027: highs, rainfall, sea temps, crowds, and daily travel budgets side by side.`.slice(0, 158);
    applySeoHead({
      title: title.length >= 50 ? title : `${a.name} vs ${b.name}: Best Month to Visit 2027 Guide`.slice(0, 62),
      description: desc.length >= 140 ? desc : `${desc} Free 12-month climate comparison tool.`.slice(0, 158),
      locale,
      subpath: `compare/${preset.slug}`,
      ogType: 'article',
      articleHeadline: `${a.name} vs ${b.name}: 2027 Month-by-Month Climate Comparison`,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: 'Compare', url: `${SITE_URL}${buildPath(locale, `compare/${preset.slug}`)}` },
      ],
      faqs,
    });
  }, [locale, preset.slug, a, b]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: preset.label },
        ]}
        onNavigate={onNavigate}
      />

      <p className="text-xs font-semibold uppercase tracking-widest text-sky-800">Head-to-Head Climate Compare</p>
      <h1 className="mt-1 font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
        {a.name} vs {b.name} (2027)
      </h1>
      <p className="mt-1 text-sm text-slate-600">{preset.focus}</p>
      <QuickAnswerBox label={t.quickAnswerLabel} text={qa} />

      {/* Summary Cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[a, b].map((d, idx) => (
          <div key={d.slug} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-slate-500">{d.country}</p>
                <h2 className="font-editorial text-2xl font-bold text-slate-900">{d.name}</h2>
              </div>
              <span className={`font-mono text-xs font-semibold px-2 py-0.5 rounded ${idx === 0 ? 'bg-slate-900 text-white' : 'bg-sky-700 text-white'}`}>
                ${d.avgDailyBudgetUsd}/day
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Best months: <strong className="text-slate-900">{d.bestMonths.map((m) => MONTH_LABELS[m]).join(', ')}</strong>
            </p>
            <a
              href={buildPath(locale, `best-time-to-visit/${d.slug}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, `best-time-to-visit/${d.slug}`));
              }}
              className="mt-3 inline-block text-xs font-semibold text-sky-800 hover:underline"
            >
              Open full {d.name} guide →
            </a>
          </div>
        ))}
      </div>

      {/* Inline SVG Comfort Comparison */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-xl font-bold text-slate-900">12-Month Comfort Score Comparison</h2>
          <div className="flex gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-slate-900" /> {a.name}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sky-600" /> {b.name}</span>
          </div>
        </div>
        <div className="mt-4 overflow-x-auto" dir="ltr">
          <svg viewBox="0 0 680 200" className="h-auto w-full min-w-[500px]" role="img" aria-label={`Monthly comfort score comparison between ${a.name} and ${b.name}`}>
            {a.monthly.map((mA, i) => {
              const mB = b.monthly[i];
              const groupX = 28 + i * 53;
              const hA = (mA.comfortScore / 100) * 140;
              const hB = (mB.comfortScore / 100) * 140;
              return (
                <g key={mA.month}>
                  <rect x={groupX} y={162 - hA} width="18" height={hA} rx="3" fill="#0f172a" />
                  <rect x={groupX + 20} y={162 - hB} width="18" height={hB} rx="3" fill="#0284c7" />
                  <text x={groupX + 19} y={182} textAnchor="middle" fontSize="11" fill="#334155" fontFamily="Plus Jakarta Sans, sans-serif">
                    {MONTH_SHORT[mA.month]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      <AdSlot format="horizontal" slotId="compare-mid" />

      {/* Side-by-Side Table */}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white" dir="ltr">
        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Month</th>
              <th className="px-4 py-3 font-semibold">{a.name} High / Rain</th>
              <th className="px-4 py-3 font-semibold">{a.name} Score</th>
              <th className="px-4 py-3 font-semibold">{b.name} High / Rain</th>
              <th className="px-4 py-3 font-semibold">{b.name} Score</th>
              <th className="px-4 py-3 font-semibold">Winner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
            {a.monthly.map((mA, i) => {
              const mB = b.monthly[i];
              const winner = mA.comfortScore > mB.comfortScore ? a.name : mB.comfortScore > mA.comfortScore ? b.name : 'Tie';
              return (
                <tr key={mA.month} className="hover:bg-sky-50/40">
                  <td className="px-4 py-2.5 font-sans font-semibold text-slate-900">{MONTH_LABELS[mA.month]}</td>
                  <td className="px-4 py-2.5">{formatTemp(mA.highC, unit)} · {mA.rainMm} mm</td>
                  <td className="px-4 py-2.5 font-semibold">{mA.comfortScore}</td>
                  <td className="px-4 py-2.5">{formatTemp(mB.highC, unit)} · {mB.rainMm} mm</td>
                  <td className="px-4 py-2.5 font-semibold text-sky-800">{mB.comfortScore}</td>
                  <td className="px-4 py-2.5 font-sans text-xs font-semibold text-emerald-800">{winner}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Other Compare Presets */}
      <section className="mt-10">
        <h2 className="font-editorial text-xl font-bold text-slate-900">More Popular Comparisons</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {COMPARE_PRESETS.filter((p) => p.slug !== preset.slug).slice(0, 10).map((p) => (
            <a
              key={p.slug}
              href={buildPath(locale, `compare/${p.slug}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, `compare/${p.slug}`));
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-sky-600"
            >
              {p.label}
            </a>
          ))}
        </div>
      </section>

      <FAQSection heading={t.faqHeading} faqs={faqs} />
    </div>
  );
};
