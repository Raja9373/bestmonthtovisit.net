import { useEffect, useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { DESTINATIONS, getDestinationBySlug, TRENDING_COMPARISONS } from '../data/index.ts';
import { getCurrentMonthSlug, isValidMonth, MONTHS, TARGET_YEAR } from '../i18n/config.ts';
import { getTranslations } from '../i18n/translations.ts';
import type { Destination, FAQItem, LocaleCode, MonthSlug, TempUnit } from '../types/travel.ts';
import {
  buildPath,
  computeComfortScore,
  formatTemp,
  getCrowdLabel,
  getDestinationMonth,
  getPriceLabel,
  getSeasonStyle,
} from '../utils/scoring.ts';
import {
  applySeoHead,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebAppSchema,
} from '../utils/seo.ts';
import { AdSlot } from '../components/AdSlot.tsx';
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';
import { FAQSection } from '../components/FAQSection.tsx';
import { QuickAnswerBox } from '../components/QuickAnswerBox.tsx';
import { TempToggle } from '../components/TempToggle.tsx';

interface ComparePageProps {
  initialCityA: string;
  initialCityB: string;
  locale: LocaleCode;
  unit: TempUnit;
  onUnitChange: (u: TempUnit) => void;
  onNavigate: (path: string) => void;
}

const COMPARE_COLORS = ['#1E3A5F', '#0F766E', '#B45309'];

export function ComparePage({
  initialCityA,
  initialCityB,
  locale,
  unit,
  onUnitChange,
  onNavigate,
}: ComparePageProps) {
  const t = getTranslations(locale);

  const initialMonthFromQuery = (): MonthSlug => {
    const q = new URLSearchParams(window.location.search).get('month') ?? undefined;
    return isValidMonth(q) ? q : getCurrentMonthSlug();
  };

  const [cityA, setCityA] = useState(
    getDestinationBySlug(initialCityA)?.slug ?? 'tokyo',
  );
  const [cityB, setCityB] = useState(
    getDestinationBySlug(initialCityB)?.slug ?? 'kyoto',
  );
  const [cityC, setCityC] = useState<string | null>(null);
  const [month, setMonth] = useState<MonthSlug>(initialMonthFromQuery);

  useEffect(() => {
    const validA = getDestinationBySlug(initialCityA)?.slug;
    const validB = getDestinationBySlug(initialCityB)?.slug;
    if (validA) setCityA(validA);
    if (validB) setCityB(validB);
  }, [initialCityA, initialCityB]);

  const selected: Destination[] = useMemo(() => {
    const list = [cityA, cityB, ...(cityC ? [cityC] : [])]
      .map((s) => getDestinationBySlug(s))
      .filter((d): d is Destination => Boolean(d));
    return list;
  }, [cityA, cityB, cityC]);

  const scored = useMemo(
    () =>
      selected.map((d) => {
        const m = getDestinationMonth(d, month);
        return {
          destination: d,
          monthData: m,
          score: computeComfortScore(m),
          festivals: d.festivals.filter((f) => f.month === month),
        };
      }),
    [selected, month],
  );

  const winner = useMemo(() => {
    return scored.reduce((best, cur) => (cur.score > best.score ? cur : best), scored[0]);
  }, [scored]);

  const faqs: FAQItem[] = useMemo(() => {
    const names = selected.map((d) => d.name).join(' vs ');
    return [
      {
        question: `Which is better in ${t.months[month]}: ${names}?`,
        answer: `${winner.destination.name} edges ahead in ${t.months[month]} with a Travel Comfort Score of ${winner.score}/100, offering ${formatTemp(winner.monthData.highC, unit)} highs and ${winner.monthData.rainDays} rain days.`,
      },
      {
        question: `Which destination is cheaper in ${t.months[month]}?`,
        answer: `${scored
          .slice()
          .sort((a, b) => a.destination.avgDailyBudgetUsd - b.destination.avgDailyBudgetUsd)[0]
          .destination.name} generally offers the lowest daily travel cost among your selection (avg $${scored
          .slice()
          .sort((a, b) => a.destination.avgDailyBudgetUsd - b.destination.avgDailyBudgetUsd)[0]
          .destination.avgDailyBudgetUsd} USD/day).`,
      },
      {
        question: `Can I compare three destinations side by side?`,
        answer: `Yes. Click "${t.addThirdCity}" above to add a third city and inspect monthly temperatures, rainfall, crowd pressure, pricing indices, and festival overlaps together.`,
      },
    ];
  }, [month, scored, selected, t.addThirdCity, t.months, unit, winner]);

  useEffect(() => {
    const slugA = selected[0]?.slug ?? 'tokyo';
    const slugB = selected[1]?.slug ?? 'kyoto';
    const nameA = selected[0]?.name ?? 'Tokyo';
    const nameB = selected[1]?.name ?? 'Kyoto';
    const mName = t.months[month];
    const candidates = [
      `${nameA} vs ${nameB} (${TARGET_YEAR}): Best Month, Weather, Cost & Crowds`,
      `${nameA} vs ${nameB} (${TARGET_YEAR}): Best Month, Weather & Costs`,
      `${nameA} vs ${nameB} (${TARGET_YEAR}): Weather, Cost & Crowds`,
      `${nameA} vs ${nameB} (${TARGET_YEAR}): Weather & Crowds`,
      `${nameA} vs ${nameB} (${TARGET_YEAR}): Weather Guide`,
    ];
    const title =
      candidates.find((c) => c.length >= 50 && c.length <= 62) ??
      candidates.find((c) => c.length <= 62) ??
      candidates[0].slice(0, 62);
    const fullDesc = `Compare ${nameA} and ${nameB} side by side across temperature, rainfall, crowd index, daily budgets, festivals, and Travel Comfort Scores in ${mName}.`;
    const description =
      fullDesc.length > 158
        ? `Compare ${nameA} vs ${nameB} in ${mName} across monthly temperatures, rainfall, crowd levels, daily budgets, festivals, and comfort scores.`
        : fullDesc.length < 140
        ? `Compare ${nameA} and ${nameB} side by side in ${mName} across temperatures, rainfall days, crowd indices, daily travel budgets, festivals, and scores.`
        : fullDesc;
    const path = buildPath(locale, `compare/${slugA}-vs-${slugB}`);
    applySeoHead({
      locale,
      canonicalPath: path,
      unlocalizedPath: `compare/${slugA}-vs-${slugB}`,
      title,
      description,
      ogType: 'website',
      schemas: [
        buildWebAppSchema(`${nameA} vs ${nameB} Comparator`, description, path),
        buildBreadcrumbSchema([
          { name: 'Home', path: buildPath(locale, '') },
          { name: `${nameA} vs ${nameB}`, path },
        ]),
        buildFaqSchema(faqs),
      ],
    });
  }, [faqs, locale, month, selected, t.months]);

  // Mini SVG annual comfort curve comparison
  const svgW = 720;
  const svgH = 210;
  const padL = 36;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const innerW = svgW - padL - padR;
  const innerH = svgH - padT - padB;
  const xFor = (i: number) => padL + (i + 0.5) * (innerW / 12);
  const yFor = (score: number) => padT + innerH - (score / 100) * innerH;

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-12">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: `${selected.map((d) => d.name).join(' vs ')}` },
        ]}
        onNavigate={onNavigate}
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900">
            {selected.map((d) => d.name).join(' vs ')} ({TARGET_YEAR})
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Side-by-side comparison of weather comfort, rainfall, crowds, and travel costs for {t.months[month]}.
          </p>
        </div>
        <TempToggle unit={unit} onChange={onUnitChange} />
      </div>

      <QuickAnswerBox
        label={t.quickAnswerLabel}
        summary={`For a ${t.months[month]} trip, ${winner.destination.name} leads this matchup with a ${winner.score}/100 Travel Comfort Score, averaging ${formatTemp(winner.monthData.highC, unit)} highs, ${winner.monthData.rainDays} rain days, and $${winner.destination.avgDailyBudgetUsd}/day in typical spending. Use the selectors below to compare rainfall, crowd pressure, festivals, and seasonal pricing side by side across two or three destinations.`}
      />

      {/* Interactive Controls */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>Destination 1</span>
            <select
              value={cityA}
              onChange={(e) => {
                const nextA = e.target.value;
                setCityA(nextA);
                onNavigate(buildPath(locale, `compare/${nextA}-vs-${cityB}`) + `?month=${month}`);
              }}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            >
              {DESTINATIONS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}, {d.country}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>Destination 2</span>
            <select
              value={cityB}
              onChange={(e) => {
                const nextB = e.target.value;
                setCityB(nextB);
                onNavigate(buildPath(locale, `compare/${cityA}-vs-${nextB}`) + `?month=${month}`);
              }}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            >
              {DESTINATIONS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}, {d.country}
                </option>
              ))}
            </select>
          </label>

          {cityC ? (
            <div className="flex flex-col gap-1 text-xs font-medium text-slate-600">
              <span>Destination 3</span>
              <div className="flex items-center gap-1.5">
                <select
                  value={cityC}
                  onChange={(e) => setCityC(e.target.value)}
                  className="flex-1 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                >
                  {DESTINATIONS.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name}, {d.country}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setCityC(null)}
                  aria-label={t.removeCity}
                  className="rounded-md border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-end">
              <button
                type="button"
                onClick={() => {
                  const spare = DESTINATIONS.find(
                    (d) => d.slug !== cityA && d.slug !== cityB,
                  );
                  setCityC(spare?.slug ?? 'paris');
                }}
                className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-md border border-dashed border-slate-300 px-3 text-xs font-medium text-slate-700 hover:border-[#1E3A5F] hover:text-[#1E3A5F] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.addThirdCity}</span>
              </button>
            </div>
          )}

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span>Comparison Month</span>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value as MonthSlug)}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
            >
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {t.months[m]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Side-by-Side Comparison Matrix */}
      <section className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-5 py-4 text-start text-xs font-semibold text-slate-600">
                Metric ({t.months[month]})
              </th>
              {scored.map((item, idx) => (
                <th
                  key={`${item.destination.slug}-${idx}`}
                  className="px-5 py-4 text-start"
                >
                  <a
                    href={buildPath(locale, `best-time-to-visit/${item.destination.slug}/${month}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(
                        buildPath(locale, `best-time-to-visit/${item.destination.slug}/${month}`),
                      );
                    }}
                    className="font-serif text-lg font-semibold text-slate-900 hover:text-[#1E3A5F]"
                  >
                    {item.destination.name}
                  </a>
                  <div className="text-xs font-normal text-slate-500">
                    {item.destination.country}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="px-5 py-3.5 text-slate-600 font-medium">{t.comfortScore}</td>
              {scored.map((item, idx) => (
                <td
                  key={`score-${idx}`}
                  className="px-5 py-3.5 font-mono text-base font-semibold tabular-nums"
                  style={{ color: COMPARE_COLORS[idx] }}
                >
                  {item.score}/100
                  {item.destination.slug === winner.destination.slug && (
                    <span className="ms-2 font-sans text-xs font-medium text-[#14532D]">
                      Top Pick
                    </span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3 text-slate-600">Season Status</td>
              {scored.map((item, idx) => {
                const st = getSeasonStyle(item.monthData.season);
                return (
                  <td key={`season-${idx}`} className="px-5 py-3">
                    <span className={`text-xs font-semibold ${st.text}`}>{st.label}</span>
                    {item.monthData.warningTag && (
                      <div className="text-xs text-[#9F1239] mt-0.5">
                        {item.monthData.warningTag}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="px-5 py-3 text-slate-600">{t.highTemp} / {t.lowTemp}</td>
              {scored.map((item, idx) => (
                <td key={`temp-${idx}`} className="px-5 py-3 font-mono text-xs tabular-nums">
                  {formatTemp(item.monthData.highC, unit)} / {formatTemp(item.monthData.lowC, unit)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3 text-slate-600">{t.rainfall}</td>
              {scored.map((item, idx) => (
                <td key={`rain-${idx}`} className="px-5 py-3 font-mono text-xs tabular-nums">
                  {item.monthData.rainDays} days ({item.monthData.rainMm} mm)
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3 text-slate-600">{t.humidity}</td>
              {scored.map((item, idx) => (
                <td key={`hum-${idx}`} className="px-5 py-3 font-mono text-xs tabular-nums">
                  {item.monthData.humidityPct}%
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3 text-slate-600">{t.sunshine} / {t.daylight}</td>
              {scored.map((item, idx) => (
                <td key={`sun-${idx}`} className="px-5 py-3 font-mono text-xs tabular-nums">
                  {item.monthData.sunshineHrs}h sun / {item.monthData.daylightHrs}h light
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3 text-slate-600">{t.seaTemp}</td>
              {scored.map((item, idx) => (
                <td key={`sea-${idx}`} className="px-5 py-3 font-mono text-xs tabular-nums">
                  {item.monthData.seaTempC !== null
                    ? formatTemp(item.monthData.seaTempC, unit)
                    : 'Inland'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3 text-slate-600">{t.crowdIndex}</td>
              {scored.map((item, idx) => (
                <td key={`crowd-${idx}`} className="px-5 py-3 font-mono text-xs tabular-nums">
                  {item.monthData.crowdIndex}/100 ({getCrowdLabel(item.monthData.crowdIndex)})
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3 text-slate-600">{t.priceIndex}</td>
              {scored.map((item, idx) => (
                <td key={`price-${idx}`} className="px-5 py-3 font-mono text-xs tabular-nums">
                  {item.monthData.priceIndex}/100 ({getPriceLabel(item.monthData.priceIndex)})
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3 text-slate-600">Avg Daily Budget</td>
              {scored.map((item, idx) => (
                <td key={`bud-${idx}`} className="px-5 py-3 font-mono text-xs tabular-nums">
                  ${item.destination.avgDailyBudgetUsd} USD/day
                </td>
              ))}
            </tr>
            <tr>
              <td className="px-5 py-3 text-slate-600">{t.festivalsHeading}</td>
              {scored.map((item, idx) => (
                <td key={`fest-${idx}`} className="px-5 py-3 text-xs text-slate-700">
                  {item.festivals.length > 0
                    ? item.festivals.map((f) => f.name).join(', ')
                    : 'No major peak festivals'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </section>

      {/* Annual Comfort Score Overlay SVG */}
      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-5 sm:p-7" dir="ltr">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-slate-900">
            12-Month Comfort Score Comparison
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            {scored.map((item, idx) => (
              <span key={`${item.destination.slug}-leg-${idx}`} className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span
                  className="h-0.5 w-4"
                  style={{ backgroundColor: COMPARE_COLORS[idx] }}
                  aria-hidden="true"
                />
                {item.destination.name}
              </span>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            role="img"
            aria-label="Annual Travel Comfort Score comparison chart"
            className="h-auto w-full min-w-[520px]"
          >
            {[25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line
                  x1={padL}
                  x2={svgW - padR}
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

            {scored.map((item, idx) => {
              const pts = item.destination.months
                .map((m, i) => `${xFor(i).toFixed(1)},${yFor(computeComfortScore(m)).toFixed(1)}`)
                .join(' ');
              return (
                <polyline
                  key={`line-${item.destination.slug}-${idx}`}
                  fill="none"
                  stroke={COMPARE_COLORS[idx]}
                  strokeWidth={2.25}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={pts}
                />
              );
            })}

            {MONTHS.map((m, i) => (
              <text
                key={m}
                x={xFor(i)}
                y={svgH - 12}
                textAnchor="middle"
                className={`font-sans text-[11px] ${
                  m === month ? 'fill-[#0F172A] font-semibold' : 'fill-slate-500'
                }`}
              >
                {t.monthsShort[m]}
              </text>
            ))}
          </svg>
        </div>
      </section>

      <AdSlot slotId="compare-mid-1" label={t.adLabel} />

      {/* Other trending comparisons */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-slate-900">Popular Comparisons</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TRENDING_COMPARISONS.map((c) => (
            <a
              key={c.label}
              href={`${buildPath(locale, `compare/${c.cityA}-vs-${c.cityB}`)}?month=${c.month}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(
                  `${buildPath(locale, `compare/${c.cityA}-vs-${c.cityB}`)}?month=${c.month}`,
                );
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 hover:border-[#1E3A5F]/50 hover:text-[#1E3A5F]"
            >
              {c.label}
            </a>
          ))}
        </div>
      </section>

      <FAQSection heading={t.faqHeading} items={faqs} />
    </main>
  );
}
