import React, { useEffect, useMemo } from 'react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { getDestinationsRankedByMonth } from '../data';
import { MONTHS, MONTH_LABELS, SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { FAQItem, LocaleCode, MonthSlug } from '../types/travel';
import { TempUnit, buildPath, formatTemp } from '../utils/scoring';
import { applySeoHead } from '../utils/seo';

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
  const ranked = useMemo(() => getDestinationsRankedByMonth(month), [month]);
  const top5 = ranked.slice(0, 5).map((r) => r.destination.name).join(', ');

  const qa = `The highest-rated places to visit in ${mLabel} 2027 include ${top5}, all scoring above ${ranked[4]?.data.comfortScore || 80}/100 on our Travel Comfort Score. Compare all 100 global destinations below by daytime high temperatures, monthly rainfall, crowd index, and estimated daily travel budget.`;

  const faqs: FAQItem[] = [
    {
      q: `Where is the best weather in ${mLabel} 2027?`,
      a: `${ranked[0]?.destination.name} (${ranked[0]?.data.comfortScore}/100), ${ranked[1]?.destination.name}, and ${ranked[2]?.destination.name} lead our global climate rankings for ${mLabel}.`,
    },
    {
      q: `Which ${mLabel} destinations offer the best budget value?`,
      a: `Among top-half ${mLabel} weather performers, Southeast Asia and South Asia picks regularly average under $65 USD per day.`,
    },
    {
      q: `How do I compare beach warmth during ${mLabel}?`,
      a: `Coastal picks in the ranking table below display monthly average sea surface temperatures so you can spot ideal 24–29°C swimming windows.`,
    },
  ];

  useEffect(() => {
    const title = `Where to Go in ${mLabel} 2027: Top 100 Destinations`.slice(0, 62);
    const desc = `Ranked 100 global destinations for ${mLabel} 2027 by Travel Comfort Score, rainfall, sea warmth, crowds, and budget. Top picks: ${top5}.`.slice(0, 158);
    applySeoHead({
      title: title.length >= 50 ? title : `Best Places to Visit in ${mLabel} 2027 | Top 100 Ranked`.slice(0, 62),
      description: desc.length >= 140 ? desc : `${desc} Free monthly climate planner.`.slice(0, 158),
      locale,
      subpath: `where-to-go-in/${month}`,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: mLabel, url: `${SITE_URL}${buildPath(locale, `where-to-go-in/${month}`)}` },
      ],
      faqs,
    });
  }, [locale, month, mLabel, top5]);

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
      <QuickAnswerBox label={t.quickAnswerLabel} text={qa} />

      <div className="mt-4 flex flex-wrap gap-1.5">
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

      <AdSlot format="horizontal" slotId="month-hub-top" />

      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white" dir="ltr">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">#</th>
              <th className="px-4 py-3 font-semibold">Destination</th>
              <th className="px-4 py-3 font-semibold">Score</th>
              <th className="px-4 py-3 font-semibold">High / Low</th>
              <th className="px-4 py-3 font-semibold">Rain</th>
              <th className="px-4 py-3 font-semibold">Crowds</th>
              <th className="px-4 py-3 font-semibold">Budget/d</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ranked.slice(0, 50).map(({ destination: d, data }, idx) => {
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
