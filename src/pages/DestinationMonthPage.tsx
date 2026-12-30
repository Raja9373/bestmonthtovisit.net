import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { MONTHS, MONTH_LABELS, SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { Destination, FAQItem, LocaleCode, MonthSlug } from '../types/travel';
import { TempUnit, buildPath, crowdLabel, formatTemp, uvLabel } from '../utils/scoring';
import { applySeoHead } from '../utils/seo';

interface DestinationMonthPageProps {
  locale: LocaleCode;
  destination: Destination;
  month: MonthSlug;
  unit: TempUnit;
  onNavigate: (path: string) => void;
}

export const DestinationMonthPage: React.FC<DestinationMonthPageProps> = ({
  locale,
  destination,
  month,
  unit,
  onNavigate,
}) => {
  const t = getTranslations(locale);
  const data = destination.monthly.find((m) => m.month === month) || destination.monthly[0];
  const mLabel = MONTH_LABELS[month];
  const mIdx = MONTHS.indexOf(month);
  const prevMonth = MONTHS[(mIdx + 11) % 12];
  const nextMonth = MONTHS[(mIdx + 1) % 12];

  const qa = `${mLabel} in ${destination.name}, ${destination.country} brings average daytime highs of ${data.highC}°C (${Math.round((data.highC * 9) / 5 + 32)}°F), overnight lows of ${data.lowC}°C, ${data.rainMm} mm rainfall across ${data.rainDays} rain days, and ${data.sunHours} daily sunshine hours. Our Travel Comfort Score is ${data.comfortScore}/100 with ${crowdLabel(data.crowdIndex).toLowerCase()} crowds (${data.crowdIndex}/100).`;

  const faqs: FAQItem[] = [
    {
      q: `Is ${mLabel} a good time to visit ${destination.name}?`,
      a: `${data.verdict} It sits in ${destination.name}'s ${data.season} season with ${data.humidityPct}% humidity and ${data.daylightHours} hours of daylight.`,
    },
    {
      q: `What should I pack for ${destination.name} in ${mLabel}?`,
      a: data.packingTip,
    },
    {
      q: `Are there major festivals in ${destination.name} during ${mLabel}?`,
      a: `Seasonal highlight: ${data.festival}. Expect a relative budget index of ${data.priceIndex}/100 against an average daily spend of $${destination.avgDailyBudgetUsd} USD.`,
    },
  ];

  useEffect(() => {
    const title = `${destination.name} in ${mLabel} 2027: Weather & Crowd Guide`.slice(0, 62);
    const desc = `Is ${mLabel} a good time for ${destination.name}? Expect ${data.highC}°C highs, ${data.rainMm} mm rain, ${data.sunHours}h sun, and ${data.comfortScore}/100 comfort score for 2027.`.slice(0, 158);
    applySeoHead({
      title: title.length >= 50 ? title : `${title} | Climate Data`.slice(0, 62),
      description: desc.length >= 140 ? desc : `${desc} Packing tips & crowd index included.`.slice(0, 158),
      locale,
      subpath: `best-time-to-visit/${destination.slug}/${month}`,
      ogType: 'article',
      articleHeadline: `${destination.name} Weather & Travel Guide in ${mLabel} (2027)`,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: destination.name, url: `${SITE_URL}${buildPath(locale, `best-time-to-visit/${destination.slug}`)}` },
        { name: mLabel, url: `${SITE_URL}${buildPath(locale, `best-time-to-visit/${destination.slug}/${month}`)}` },
      ],
      faqs,
    });
  }, [locale, destination, month, data, mLabel]);

  const metrics = [
    { label: 'Avg High / Low', value: `${formatTemp(data.highC, unit)} / ${formatTemp(data.lowC, unit)}` },
    { label: 'Rainfall', value: `${data.rainMm} mm (${data.rainDays} d)` },
    { label: 'Sunshine', value: `${data.sunHours} hrs / day` },
    { label: 'Daylight', value: `${data.daylightHours} hrs` },
    { label: 'Humidity', value: `${data.humidityPct}%` },
    { label: 'UV Index', value: `${data.uvIndex} (${uvLabel(data.uvIndex)})` },
    { label: 'Comfort Score', value: `${data.comfortScore} / 100` },
    { label: 'Crowds / Price', value: `${data.crowdIndex} / ${data.priceIndex}` },
  ];
  if (destination.coastal && data.seaTempC !== null) {
    metrics.push({ label: 'Sea Temperature', value: formatTemp(data.seaTempC, unit) });
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: destination.name, href: buildPath(locale, `best-time-to-visit/${destination.slug}`) },
          { label: mLabel },
        ]}
        onNavigate={onNavigate}
      />

      <p className="text-xs font-semibold uppercase tracking-widest text-sky-800 capitalize">
        {data.season} season · {destination.country}
      </p>
      <h1 className="mt-1 font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
        {destination.name} in {mLabel} (2027)
      </h1>
      <QuickAnswerBox label={t.quickAnswerLabel} text={qa} />

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{m.label}</p>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-900">{m.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-editorial text-lg font-bold text-slate-900">What to Pack in {mLabel}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{data.packingTip}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-editorial text-lg font-bold text-slate-900">Seasonal Event Highlight</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{data.festival}</p>
        </div>
      </div>

      <AdSlot format="horizontal" slotId="dest-month-mid" />

      {/* Prev / Next Month Navigation */}
      <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-200 pt-6">
        <a
          href={buildPath(locale, `best-time-to-visit/${destination.slug}/${prevMonth}`)}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${prevMonth}`));
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {MONTH_LABELS[prevMonth]}
        </a>
        <a
          href={buildPath(locale, `best-time-to-visit/${destination.slug}/${nextMonth}`)}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildPath(locale, `best-time-to-visit/${destination.slug}/${nextMonth}`));
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          {MONTH_LABELS[nextMonth]} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </a>
      </div>

      <FAQSection heading={t.faqHeading} faqs={faqs} />
    </div>
  );
};
