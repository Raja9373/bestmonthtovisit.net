import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, Printer } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { FRACTION_PRESETS, getIngredientsByCategory } from '../data';
import { SITE_URL, getDefaultCupStandard } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { CupStandard, DensitySource, Ingredient, LocaleCode } from '../types/baking';
import {
  CUP_STANDARD_LABELS,
  buildPath,
  cupsToMl,
  cupsToTbsp,
  formatNumber,
  getGramsPerCup,
  gramsToOunces,
  parseFractionInput,
} from '../utils/baking';
import { applySeoHead } from '../utils/seo';

interface IngredientConverterPageProps {
  locale: LocaleCode;
  ingredient: Ingredient;
  onNavigate: (path: string) => void;
}

export const IngredientConverterPage: React.FC<IngredientConverterPageProps> = ({
  locale,
  ingredient,
  onNavigate,
}) => {
  const t = getTranslations(locale);
  const [amountRaw, setAmountRaw] = useState('1');
  const [cupStandard, setCupStandard] = useState<CupStandard>(() => getDefaultCupStandard(locale));
  const [source, setSource] = useState<DensitySource>('standard');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setAmountRaw('1');
    setSource('standard');
  }, [ingredient.slug]);

  useEffect(() => {
    setCupStandard(getDefaultCupStandard(locale));
  }, [locale]);

  useEffect(() => {
    applySeoHead({
      title: ingredient.seoTitle,
      description: ingredient.seoDescription,
      locale,
      subpath: `convert/${ingredient.slug}`,
      ogType: 'article',
      articleHeadline: `${ingredient.name} Cups to Grams Conversion Chart (2027)`,
      webAppName: `${ingredient.name} Cups to Grams Converter`,
      webAppDescription: ingredient.seoDescription,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: 'Ingredients', url: `${SITE_URL}${buildPath(locale, 'ingredients')}` },
        { name: ingredient.name, url: `${SITE_URL}${buildPath(locale, `convert/${ingredient.slug}`)}` },
      ],
      faqs: ingredient.faqs,
    });
  }, [ingredient, locale]);

  const cups = parseFractionInput(amountRaw);
  const gPerCup = getGramsPerCup(ingredient, cupStandard, source);
  const totalGrams = cups * gPerCup;
  const totalOz = gramsToOunces(totalGrams);
  const totalMl = cupsToMl(cups, cupStandard);
  const totalTbsp = cupsToTbsp(cups, cupStandard);

  const related = useMemo(
    () =>
      getIngredientsByCategory(ingredient.category)
        .filter((i) => i.slug !== ingredient.slug)
        .slice(0, 6),
    [ingredient]
  );

  // SVG chart benchmark values for 1 cup across standards
  const chartBars = [
    { label: 'JP 200 mL', grams: ingredient.gramsPerJpCup, fill: '#64748b' },
    { label: 'US 237 mL', grams: ingredient.gramsPerUsCup, fill: '#0f172a' },
    { label: 'King Arthur', grams: ingredient.kingArthurGramsPerCup, fill: '#9a3412' },
    { label: 'USDA', grams: ingredient.usdaGramsPerCup, fill: '#b45309' },
    { label: 'Metric 250 mL', grams: ingredient.gramsPerMetricCup, fill: '#334155' },
    { label: 'UK 284 mL', grams: ingredient.gramsPerUkCup, fill: '#475569' },
  ];
  const maxBar = Math.max(...chartBars.map((b) => b.grams), 1);

  const handleCopy = async () => {
    const text = `${amountRaw} ${CUP_STANDARD_LABELS[cupStandard].short} ${ingredient.name} = ${formatNumber(totalGrams, 1)} g (${formatNumber(totalOz, 2)} oz)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: t.navIngredients, href: buildPath(locale, 'ingredients') },
          { label: ingredient.name },
        ]}
        onNavigate={onNavigate}
      />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
            {t.categories[ingredient.category]}
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
            {ingredient.name}: Cups to Grams
          </h1>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 no-print"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          {t.printCard}
        </button>
      </div>

      <QuickAnswerBox label={t.quickAnswerLabel} text={ingredient.quickAnswer} />

      {/* Interactive Ingredient Converter */}
      <section
        aria-label={`${ingredient.name} calculator`}
        className="print-card mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="ing-cups" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              {t.cupsLabel}
            </label>
            <input
              id="ing-cups"
              type="text"
              inputMode="decimal"
              value={amountRaw}
              onChange={(e) => setAmountRaw(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-base font-medium tabular-nums text-slate-900 focus:border-amber-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ing-std" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              {t.cupStandardLabel}
            </label>
            <select
              id="ing-std"
              value={cupStandard}
              onChange={(e) => setCupStandard(e.target.value as CupStandard)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900 focus:border-amber-700 focus:outline-none"
            >
              {(Object.keys(CUP_STANDARD_LABELS) as CupStandard[]).map((std) => (
                <option key={std} value={std}>
                  {CUP_STANDARD_LABELS[std].label} ({CUP_STANDARD_LABELS[std].ml})
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              {t.benchmarkLabel}
            </span>
            <div className="grid h-12 grid-cols-3 rounded-xl border border-slate-300 bg-slate-50 p-1">
              {(
                [
                  { key: 'standard', label: 'Standard' },
                  { key: 'king-arthur', label: 'K.A.' },
                  { key: 'usda', label: 'USDA' },
                ] as Array<{ key: DensitySource; label: string }>
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setSource(opt.key)}
                  className={`rounded-lg text-xs font-semibold transition-colors ${
                    source === opt.key
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {FRACTION_PRESETS.map((p) => {
            const active = Math.abs(cups - p.value) < 0.005;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => setAmountRaw(p.label)}
                className={`h-9 min-w-[44px] rounded-lg border px-2.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-slate-900 p-5 text-white sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">{t.resultGrams}</p>
            <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">
              {formatNumber(totalGrams, 1)} <span className="text-base text-amber-400">g</span>
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">{t.resultOunces}</p>
            <p className="mt-1 font-mono text-xl font-medium tabular-nums">{formatNumber(totalOz, 2)} oz</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">{t.resultMl}</p>
            <p className="mt-1 font-mono text-xl font-medium tabular-nums">{formatNumber(totalMl, 0)} mL</p>
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">{t.resultTbsp}</p>
              <p className="mt-1 font-mono text-xl font-medium tabular-nums">{formatNumber(totalTbsp, 1)} tbsp</p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy conversion result"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-white hover:bg-slate-700 no-print"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-600">
          <strong>Measuring method:</strong> {t.methods[ingredient.measuringMethod]}. Density:{' '}
          <span className="font-mono tabular-nums">{ingredient.densityGPerMl} g/mL</span>.
        </p>
      </section>

      {/* Fraction Reference Table */}
      <section className="print-card mt-10" aria-labelledby="fraction-table-heading">
        <h2 id="fraction-table-heading" className="font-editorial text-2xl font-bold text-slate-900">
          {ingredient.name} Cups to Grams Chart (1/8 to 4 Cups)
        </h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white" dir="ltr">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Cups</th>
                <th className="px-4 py-3 font-semibold">US Cup (g)</th>
                <th className="px-4 py-3 font-semibold">Metric 250 mL (g)</th>
                <th className="px-4 py-3 font-semibold">UK 284 mL (g)</th>
                <th className="px-4 py-3 font-semibold">JP 200 mL (g)</th>
                <th className="px-4 py-3 font-semibold">US Ounces</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {FRACTION_PRESETS.map((p) => {
                const usG = p.value * ingredient.gramsPerUsCup;
                const metG = p.value * ingredient.gramsPerMetricCup;
                const ukG = p.value * ingredient.gramsPerUkCup;
                const jpG = p.value * ingredient.gramsPerJpCup;
                return (
                  <tr key={p.label} className="hover:bg-amber-50/40">
                    <td className="px-4 py-2.5 font-sans font-semibold text-slate-900">
                      {p.label} {p.value === 1 ? 'cup' : 'cups'}
                    </td>
                    <td className="px-4 py-2.5 text-slate-900">{formatNumber(usG, 1)} g</td>
                    <td className="px-4 py-2.5 text-slate-700">{formatNumber(metG, 1)} g</td>
                    <td className="px-4 py-2.5 text-slate-700">{formatNumber(ukG, 1)} g</td>
                    <td className="px-4 py-2.5 text-slate-700">{formatNumber(jpG, 1)} g</td>
                    <td className="px-4 py-2.5 text-slate-600">{formatNumber(gramsToOunces(usG), 2)} oz</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 font-mono text-xs text-slate-600">
          Spoon weights: 1 tablespoon = {ingredient.gramsPerTbsp} g · 1 teaspoon = {ingredient.gramsPerTsp} g · 1/4 tsp = {formatNumber(ingredient.gramsPerTsp / 4, 2)} g
        </p>
      </section>

      <AdSlot format="horizontal" slotId="ingredient-mid" />

      {/* Inline SVG Density Benchmark Comparison */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6" aria-labelledby="density-chart-heading">
        <h2 id="density-chart-heading" className="font-editorial text-xl font-bold text-slate-900">
          1 Cup Benchmark Comparison: Cup Standards &amp; Lab Sources
        </h2>
        <p className="mt-1 text-sm text-slate-600">{ingredient.densityNote}</p>
        <div className="mt-4 overflow-x-auto" dir="ltr">
          <svg
            viewBox="0 0 640 220"
            className="h-auto w-full min-w-[480px]"
            role="img"
            aria-label={`Bar chart comparing 1 cup weights of ${ingredient.name} across Japanese, US, King Arthur, USDA, Metric, and UK standards`}
          >
            {chartBars.map((bar, idx) => {
              const y = 16 + idx * 32;
              const width = Math.max(24, Math.round((bar.grams / maxBar) * 390));
              return (
                <g key={bar.label}>
                  <text
                    x="130"
                    y={y + 15}
                    textAnchor="end"
                    fontSize="12"
                    fill="#334155"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {bar.label}
                  </text>
                  <rect x="142" y={y + 2} width={width} height="18" rx="4" fill={bar.fill} />
                  <text
                    x={152 + width}
                    y={y + 15}
                    fontSize="12"
                    fontWeight="600"
                    fill="#0f172a"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {bar.grams} g
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Baking Tips & Substitutions */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-editorial text-xl font-bold text-slate-900">Measuring &amp; Baking Tips</h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700">
            {ingredient.tips.map((tip, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-0.5 font-mono text-xs font-semibold text-amber-800">{i + 1}.</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-editorial text-xl font-bold text-slate-900">Common Substitutions</h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700">
            {ingredient.substitutions.map((sub, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-0.5 font-mono text-xs font-semibold text-amber-800">•</span>
                <span>{sub}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Related Ingredients */}
      {related.length > 0 && (
        <section className="mt-10" aria-labelledby="related-heading">
          <h2 id="related-heading" className="font-editorial text-xl font-bold text-slate-900">
            More {t.categories[ingredient.category]}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => {
              const href = buildPath(locale, `convert/${item.slug}`);
              return (
                <a
                  key={item.slug}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(href);
                  }}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm hover:border-amber-700/60 transition-colors"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="font-mono text-xs text-slate-500">1 US cup = {item.gramsPerUsCup} g</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 rtl:rotate-180" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </section>
      )}

      <FAQSection heading={t.faqHeading} faqs={ingredient.faqs} />
    </div>
  );
};
