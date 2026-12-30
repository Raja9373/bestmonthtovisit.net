import React, { useEffect, useState } from 'react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { FAQItem, LocaleCode } from '../types/baking';
import { YeastType, buildPath, convertYeast, formatNumber, gramsToOunces } from '../utils/baking';
import { applySeoHead } from '../utils/seo';

interface YeastButterConverterPageProps {
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

const TITLE = 'Yeast & Butter Stick Converter 2027: Fresh, Dry, Grams';
const DESC =
  'Convert between fresh compressed yeast, active dry yeast, and instant yeast by weight. Plus convert US butter sticks to grams, cups, and tablespoons.';
const QUICK_ANSWER =
  'For yeast swaps by weight, use a 1 : 1.25 : 3 ratio—1 g instant yeast equals 1.25 g active dry yeast or 3 g fresh compressed yeast. One standard US packet holds 7 g (2 1/4 tsp) dry yeast. One US stick of butter equals 1/2 cup, 8 tablespoons, 4 oz, or 113.4 grams.';

const FAQS: FAQItem[] = [
  {
    q: 'How much fresh yeast equals one 7 g packet of active dry yeast?',
    a: 'Multiply 7 g of active dry yeast by 2.4 to get roughly 17 g of fresh compressed yeast (or round to 18–20 g in traditional European bread recipes).',
  },
  {
    q: 'Can I swap instant yeast directly for active dry yeast?',
    a: 'Yes. Use about 20–25% less instant yeast by weight than active dry yeast, and mix it directly with flour without blooming in warm water first.',
  },
  {
    q: 'How many grams is 1 stick of butter in the US?',
    a: 'One US stick of butter equals 113.4 grams (rounded to 113 g), 4 ounces, 8 tablespoons, or 1/2 US cup. Two sticks equal 1 cup (227 g), and four sticks equal 1 pound (454 g).',
  },
];

export const YeastButterConverterPage: React.FC<YeastButterConverterPageProps> = ({
  locale,
  onNavigate,
}) => {
  const t = getTranslations(locale);
  const [yeastAmt, setYeastAmt] = useState(7);
  const [yeastFrom, setYeastFrom] = useState<YeastType>('active-dry');
  const [sticks, setSticks] = useState(1);

  useEffect(() => {
    applySeoHead({
      title: TITLE,
      description: DESC,
      locale,
      subpath: 'yeast-converter',
      webAppName: 'Yeast & Butter Stick Converter',
      webAppDescription: DESC,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: 'Yeast & Butter Converter', url: `${SITE_URL}${buildPath(locale, 'yeast-converter')}` },
      ],
      faqs: FAQS,
    });
  }, [locale]);

  const instantG = convertYeast(yeastAmt, yeastFrom, 'instant');
  const activeDryG = convertYeast(yeastAmt, yeastFrom, 'active-dry');
  const freshG = convertYeast(yeastAmt, yeastFrom, 'fresh');

  const butterG = sticks * 113.398;
  const butterOz = gramsToOunces(butterG);
  const butterTbsp = sticks * 8;
  const butterCups = sticks * 0.5;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: 'Yeast & Butter Converter' },
        ]}
        onNavigate={onNavigate}
      />

      <h1 className="font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
        Yeast &amp; Butter Stick Converter
      </h1>
      <QuickAnswerBox label={t.quickAnswerLabel} text={QUICK_ANSWER} />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Yeast Calculator */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="font-editorial text-xl font-bold text-slate-900">Yeast Type Converter (grams)</h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="yeast-amt" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Amount (g)
              </label>
              <input
                id="yeast-amt"
                type="number"
                min={0}
                step={0.5}
                value={yeastAmt}
                onChange={(e) => setYeastAmt(Math.max(0, Number(e.target.value) || 0))}
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-xl font-semibold tabular-nums text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="yeast-type" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Starting Yeast
              </label>
              <select
                id="yeast-type"
                value={yeastFrom}
                onChange={(e) => setYeastFrom(e.target.value as YeastType)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900"
              >
                <option value="instant">Instant / Rapid-Rise</option>
                <option value="active-dry">Active Dry Yeast</option>
                <option value="fresh">Fresh Compressed Yeast</option>
              </select>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-slate-900 p-4 text-white">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">Instant</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{formatNumber(instantG, 1)} g</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">Active Dry</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-400">{formatNumber(activeDryG, 1)} g</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">Fresh Cake</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">{formatNumber(freshG, 1)} g</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-600">
            Standard 1 US packet = 7 g (2 1/4 tsp) dry yeast ≈ 17 g fresh cake yeast.
          </p>
        </section>

        {/* Butter Stick Converter */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="font-editorial text-xl font-bold text-slate-900">US Butter Stick Converter</h2>
          <div className="mt-4">
            <label htmlFor="butter-sticks" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Number of US Butter Sticks
            </label>
            <input
              id="butter-sticks"
              type="number"
              min={0}
              step={0.25}
              value={sticks}
              onChange={(e) => setSticks(Math.max(0, Number(e.target.value) || 0))}
              className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-xl font-semibold tabular-nums text-slate-900"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[0.25, 0.5, 1, 1.5, 2, 3, 4].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setSticks(v)}
                className={`h-8 rounded-lg border px-2.5 font-mono text-xs font-medium tabular-nums ${
                  sticks === v ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {v} {v === 1 ? 'stick' : 'sticks'}
              </button>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-900 p-4 text-white sm:grid-cols-4">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">Grams</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-amber-400">{formatNumber(butterG, 0)} g</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">Ounces</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums">{formatNumber(butterOz, 1)} oz</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">Tbsp</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums">{formatNumber(butterTbsp, 1)}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide text-slate-400">US Cups</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums">{formatNumber(butterCups, 2)}</p>
            </div>
          </div>
        </section>
      </div>

      <AdSlot format="horizontal" slotId="yeast-mid" />
      <FAQSection heading={t.faqHeading} faqs={FAQS} />
    </div>
  );
};
