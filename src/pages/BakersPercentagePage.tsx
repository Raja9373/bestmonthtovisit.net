import React, { useEffect, useState } from 'react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { FAQItem, LocaleCode } from '../types/baking';
import { buildPath, formatNumber } from '../utils/baking';
import { applySeoHead } from '../utils/seo';

interface BakersPercentagePageProps {
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

const TITLE = "Baker's Percentage Calculator 2027: Dough Hydration Tool";
const DESC =
  "Calculate exact dough hydration and baker's percentages for sourdough, pizza, and artisan bread. Adjust flour, water, salt, starter, and yeast live.";
const QUICK_ANSWER =
  "Baker's percentages express every bread ingredient as a ratio of total flour weight (always fixed at 100%). For example, a dough with 500 g flour, 350 g water, 10 g salt, and 100 g levain (100% hydration) yields 400 g total water against 550 g total flour—72.7% true dough hydration.";

const FAQS: FAQItem[] = [
  {
    q: 'Why is total flour always equal to 100% in baker’s math?',
    a: 'Anchoring total flour at 100% lets bakers scale a formula to any loaf size in seconds without changing texture ratios. Two loaves or two hundred loaves use identical hydration, salt, and yeast percentages.',
  },
  {
    q: 'Does sourdough starter count toward total flour and hydration?',
    a: 'Yes. A standard 100%-hydration sourdough starter is half flour and half water by weight. For true hydration accuracy, add 50% of your starter weight to total flour and 50% to total water.',
  },
  {
    q: 'What hydration percentage is best for beginners vs. open-crumb sourdough?',
    a: 'Beginners enjoy easy shaping around 65–68% hydration. Classic country sourdough thrives around 70–75%, while wet ciabatta and focaccia doughs reach 80–85% hydration.',
  },
];

export const BakersPercentagePage: React.FC<BakersPercentagePageProps> = ({ locale, onNavigate }) => {
  const t = getTranslations(locale);
  const [flour, setFlour] = useState(500);
  const [water, setWater] = useState(350);
  const [salt, setSalt] = useState(10);
  const [starter, setStarter] = useState(100);
  const [starterHydration, setStarterHydration] = useState(100);
  const [yeast, setYeast] = useState(0);
  const [enrichment, setEnrichment] = useState(0); // oil / butter / sugar

  useEffect(() => {
    applySeoHead({
      title: TITLE,
      description: DESC,
      locale,
      subpath: 'bakers-percentage-calculator',
      webAppName: "Baker's Percentage & Hydration Calculator",
      webAppDescription: DESC,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: "Baker's Percentage", url: `${SITE_URL}${buildPath(locale, 'bakers-percentage-calculator')}` },
      ],
      faqs: FAQS,
    });
  }, [locale]);

  const starterFlour = starter / (1 + starterHydration / 100);
  const starterWater = starter - starterFlour;
  const totalFlour = flour + starterFlour;
  const totalWater = water + starterWater;
  const totalWeight = flour + water + salt + starter + yeast + enrichment;

  const hydrationPct = totalFlour > 0 ? (totalWater / totalFlour) * 100 : 0;
  const saltPct = totalFlour > 0 ? (salt / totalFlour) * 100 : 0;
  const yeastPct = totalFlour > 0 ? (yeast / totalFlour) * 100 : 0;
  const starterPct = flour > 0 ? (starter / flour) * 100 : 0;
  const enrichPct = totalFlour > 0 ? (enrichment / totalFlour) * 100 : 0;

  const styleHint =
    hydrationPct < 60
      ? 'Stiff dough (bagels, pretzels, pasta)'
      : hydrationPct < 68
      ? 'Balanced everyday dough (sandwich bread, pizza)'
      : hydrationPct < 77
      ? 'Artisan open-crumb dough (country sourdough, boule)'
      : 'High-hydration wet dough (ciabatta, focaccia)';

  // SVG stacked bar widths
  const barSegments = [
    { label: 'Flour', weight: totalFlour, color: '#0f172a' },
    { label: 'Water', weight: totalWater, color: '#0284c7' },
    { label: 'Salt/Yeast', weight: salt + yeast, color: '#9a3412' },
    { label: 'Fat/Sugar', weight: enrichment, color: '#d97706' },
  ].filter((s) => s.weight > 0);
  const sumW = Math.max(barSegments.reduce((acc, s) => acc + s.weight, 0), 1);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: "Baker's Percentage Calculator" },
        ]}
        onNavigate={onNavigate}
      />

      <h1 className="font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
        Baker's Percentage &amp; Dough Hydration Calculator
      </h1>
      <QuickAnswerBox label={t.quickAnswerLabel} text={QUICK_ANSWER} />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-7">
          <h2 className="font-editorial text-xl font-bold text-slate-900">Dough Formula Weights (grams)</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { id: 'bp-flour', label: 'Base Flour (g)', val: flour, set: setFlour },
              { id: 'bp-water', label: 'Water (g)', val: water, set: setWater },
              { id: 'bp-salt', label: 'Salt (g)', val: salt, set: setSalt },
              { id: 'bp-starter', label: 'Sourdough Starter / Levain (g)', val: starter, set: setStarter },
              { id: 'bp-shyd', label: 'Starter Hydration (%)', val: starterHydration, set: setStarterHydration },
              { id: 'bp-yeast', label: 'Commercial Yeast (g)', val: yeast, set: setYeast },
              { id: 'bp-enr', label: 'Oil / Butter / Sugar (g)', val: enrichment, set: setEnrichment },
            ].map((field) => (
              <div key={field.id}>
                <label htmlFor={field.id} className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type="number"
                  min={0}
                  step={field.id === 'bp-salt' || field.id === 'bp-yeast' ? 0.5 : 5}
                  value={field.val}
                  onChange={(e) => field.set(Math.max(0, Number(e.target.value) || 0))}
                  className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-base tabular-nums text-slate-900 focus:border-amber-700 focus:bg-white focus:outline-none"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-2xl bg-slate-900 p-6 text-white lg:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              True Dough Hydration
            </p>
            <p className="mt-1 font-mono text-5xl font-semibold tabular-nums text-amber-400">
              {formatNumber(hydrationPct, 1)}%
            </p>
            <p className="mt-2 text-sm text-slate-300">{styleHint}</p>

            <dl className="mt-6 space-y-2.5 border-t border-slate-800 pt-4 font-mono text-sm tabular-nums">
              <div className="flex justify-between">
                <dt className="text-slate-400">Total Flour (incl. starter)</dt>
                <dd>{formatNumber(totalFlour, 0)} g (100%)</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Total Water (incl. starter)</dt>
                <dd>{formatNumber(totalWater, 0)} g ({formatNumber(hydrationPct, 1)}%)</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Salt Ratio</dt>
                <dd>{formatNumber(saltPct, 2)}%</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Levain Inoculation</dt>
                <dd>{formatNumber(starterPct, 1)}%</dd>
              </div>
              {yeast > 0 && (
                <div className="flex justify-between">
                  <dt className="text-slate-400">Commercial Yeast</dt>
                  <dd>{formatNumber(yeastPct, 2)}%</dd>
                </div>
              )}
              {enrichment > 0 && (
                <div className="flex justify-between">
                  <dt className="text-slate-400">Enrichment</dt>
                  <dd>{formatNumber(enrichPct, 1)}%</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="mt-6 border-t border-slate-800 pt-4">
            <p className="text-xs uppercase tracking-wider text-slate-400">Total Dough Weight</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
              {formatNumber(totalWeight, 0)} g
            </p>
          </div>
        </section>
      </div>

      {/* Inline SVG Composition Bar */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-editorial text-lg font-bold text-slate-900">Dough Composition Breakdown</h2>
        <div className="mt-3 overflow-x-auto" dir="ltr">
          <svg viewBox="0 0 600 48" className="h-auto w-full min-w-[360px]" role="img" aria-label="Dough composition stacked bar">
            {barSegments.reduce<{ x: number; els: React.ReactNode[] }>(
              (acc, seg) => {
                const w = (seg.weight / sumW) * 600;
                acc.els.push(
                  <rect key={seg.label} x={acc.x} y={6} width={Math.max(w, 2)} height={28} fill={seg.color} />
                );
                acc.x += w;
                return acc;
              },
              { x: 0, els: [] }
            ).els}
          </svg>
        </div>
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
          {barSegments.map((seg) => (
            <span key={seg.label} className="inline-flex items-center gap-1.5 font-mono">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: seg.color }} aria-hidden="true" />
              {seg.label}: {formatNumber((seg.weight / sumW) * 100, 1)}%
            </span>
          ))}
        </div>
      </section>

      <AdSlot format="horizontal" slotId="bakers-mid" />
      <FAQSection heading={t.faqHeading} faqs={FAQS} />
    </div>
  );
};
