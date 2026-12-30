import React, { useEffect, useState } from 'react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { FAQItem, LocaleCode } from '../types/baking';
import {
  GAS_MARKS,
  buildPath,
  cToClosestGasMark,
  cToF,
  cToFanC,
  fToC,
  fanCToC,
  formatNumber,
} from '../utils/baking';
import { applySeoHead } from '../utils/seo';

interface OvenTempConverterPageProps {
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

const TITLE = 'Oven Temperature Converter 2027: °C, °F, Fan & Gas Mark';
const DESC =
  'Convert baking oven temperatures between Celsius, Fahrenheit, Fan/Convection, and UK Gas Marks 1/4–10. Includes free 2027 roast and cake chart.';
const QUICK_ANSWER =
  'The standard baking temperature 350°F equals 180°C conventional (177°C exact), 160°C fan-assisted/convection, or UK Gas Mark 4. As a general rule, subtract 20°C (or 25°F) when switching from a conventional oven recipe to a fan-forced convection oven for even browning.';

const FAQS: FAQItem[] = [
  {
    q: 'What is 180°C in Fahrenheit and Gas Mark?',
    a: '180°C conventional is approximately 350°F (356°F mathematically, rounded to 350°F on most American dials), 160°C on a fan/convection oven, and UK Gas Mark 4.',
  },
  {
    q: 'How much lower should I set a fan or convection oven?',
    a: 'Subtract 20°C (about 25°F) from the conventional temperature listed in the recipe, and start checking baked goods 5 minutes earlier because circulating air accelerates browning.',
  },
  {
    q: 'Why do recipes round 177°C to 180°C?',
    a: 'Most European oven dials mark temperatures in 10°C increments. Rounding 350°F (176.7°C) to 180°C and 400°F (204.4°C) to 200°C reflects practical home-oven accuracy.',
  },
];

export const OvenTempConverterPage: React.FC<OvenTempConverterPageProps> = ({ locale, onNavigate }) => {
  const t = getTranslations(locale);
  const [conventionalC, setConventionalC] = useState(180);

  useEffect(() => {
    applySeoHead({
      title: TITLE,
      description: DESC,
      locale,
      subpath: 'oven-temperature-converter',
      webAppName: 'Oven Temperature Converter',
      webAppDescription: DESC,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: 'Oven Temp Converter', url: `${SITE_URL}${buildPath(locale, 'oven-temperature-converter')}` },
      ],
      faqs: FAQS,
    });
  }, [locale]);

  const fVal = cToF(conventionalC);
  const fanCVal = cToFanC(conventionalC);
  const closestGas = cToClosestGasMark(conventionalC);

  const quickPresets = [120, 150, 165, 180, 190, 200, 220, 230, 250];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: 'Oven Temperature Converter' },
        ]}
        onNavigate={onNavigate}
      />

      <h1 className="font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
        Oven Temperature Converter (°C, °F, Fan &amp; Gas Mark)
      </h1>
      <QuickAnswerBox label={t.quickAnswerLabel} text={QUICK_ANSWER} />

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label htmlFor="oven-c" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Conventional (°C)
            </label>
            <input
              id="oven-c"
              type="number"
              min={60}
              max={300}
              value={Math.round(conventionalC)}
              onChange={(e) => setConventionalC(Number(e.target.value) || 0)}
              className="h-14 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-2xl font-semibold tabular-nums text-slate-900 focus:border-amber-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="oven-f" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Fahrenheit (°F)
            </label>
            <input
              id="oven-f"
              type="number"
              min={150}
              max={575}
              value={Math.round(fVal)}
              onChange={(e) => setConventionalC(fToC(Number(e.target.value) || 0))}
              className="h-14 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-2xl font-semibold tabular-nums text-slate-900 focus:border-amber-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="oven-fan" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Fan / Convection (°C)
            </label>
            <input
              id="oven-fan"
              type="number"
              min={40}
              max={280}
              value={Math.round(fanCVal)}
              onChange={(e) => setConventionalC(fanCToC(Number(e.target.value) || 0))}
              className="h-14 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-2xl font-semibold tabular-nums text-slate-900 focus:border-amber-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-slate-900 p-3.5 text-white">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Closest Gas Mark
            </span>
            <span className="font-mono text-3xl font-semibold tabular-nums text-amber-400">
              Mark {closestGas}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {quickPresets.map((c) => {
            const active = Math.abs(Math.round(conventionalC) - c) <= 2;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setConventionalC(c)}
                className={`h-9 rounded-lg border px-3 font-mono text-xs font-medium tabular-nums transition-colors ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
              >
                {c}°C / {formatNumber(Math.round(cToF(c) / 5) * 5, 0)}°F
              </button>
            );
          })}
        </div>
      </section>

      <AdSlot format="horizontal" slotId="oven-mid" />

      <section className="mt-8" aria-labelledby="gas-table-heading">
        <h2 id="gas-table-heading" className="font-editorial text-2xl font-bold text-slate-900">
          Oven Temperature &amp; UK Gas Mark Reference Chart
        </h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white" dir="ltr">
          <table className="w-full min-w-[580px] border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Gas Mark</th>
                <th className="px-4 py-3 font-semibold">Conventional (°C)</th>
                <th className="px-4 py-3 font-semibold">Fan / Convection (°C)</th>
                <th className="px-4 py-3 font-semibold">Fahrenheit (°F)</th>
                <th className="px-4 py-3 font-semibold">Typical Use</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {GAS_MARKS.map((row) => (
                <tr key={row.mark} className="hover:bg-amber-50/40">
                  <td className="px-4 py-2.5 font-mono font-semibold text-amber-900">Mark {row.mark}</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-slate-900">{row.c}°C</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-slate-700">{row.fanC}°C</td>
                  <td className="px-4 py-2.5 font-mono tabular-nums text-slate-700">{row.f}°F</td>
                  <td className="px-4 py-2.5 text-slate-600">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <FAQSection heading={t.faqHeading} faqs={FAQS} />
    </div>
  );
};
