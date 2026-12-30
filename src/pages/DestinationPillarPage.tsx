import React, { useEffect } from 'react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ClimateChart } from '../components/ClimateChart';
import { CrowdPriceCalendar } from '../components/CrowdPriceCalendar';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { REGION_META } from '../data';
import { MONTH_LABELS, MONTH_SHORT, SITE_URL } from '../i18n/config';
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

      <FAQSection heading={t.faqHeading} faqs={destination.faqs} />
    </div>
  );
};
