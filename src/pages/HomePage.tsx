import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChefHat,
  Copy,
  Flame,
  LayoutGrid,
  Percent,
  Wheat,
} from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import {
  CORE_CALCULATORS,
  FRACTION_PRESETS,
  INGREDIENTS,
  TRENDING_CONVERSIONS,
  getIngredientBySlug,
  getPopularIngredients,
} from '../data';
import { getDefaultCupStandard } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { CupStandard, DensitySource, FAQItem, LocaleCode } from '../types/baking';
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

interface HomePageProps {
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

const HOME_TITLE = 'Baking Converter 2027: Cups to Grams & Precision Tools';
const HOME_DESC =
  "Convert baking cups to grams with King Arthur and USDA densities. Use free 2027 oven, pan size, recipe scaling, yeast, and baker's percentage tools.";
const HOME_QUICK_ANSWER =
  'Convert baking cups to grams by multiplying your cup volume by the ingredient density: one US customary cup (236.59 mL) equals 120 g all-purpose flour, 198 g granulated sugar, 213 g packed brown sugar, or 227 g butter. Switch between US, Metric (250 mL), UK Imperial, and Japanese (200 mL) cup standards instantly.';

const HOME_FAQS: FAQItem[] = [
  {
    q: 'Why does 1 cup of flour weigh less than 1 cup of sugar?',
    a: 'Cup measures volume, while grams measure mass. Granulated sugar crystals pack tightly with little air (198–200 g per US cup), whereas aerated all-purpose flour traps air pockets between fine starch particles (120 g per US cup under King Arthur standards).',
  },
  {
    q: 'What is the difference between a US cup, Metric cup, and UK cup?',
    a: 'A US customary cup holds 236.59 mL, a US legal FDA cup holds 240 mL, a Metric cup (Australia, Canada, New Zealand) holds 250 mL, a UK Imperial cup holds 284.13 mL, and a Japanese go cup holds 200 mL. Choosing the right cup standard prevents over- or under-measuring.',
  },
  {
    q: 'Which density source should I use: King Arthur or USDA?',
    a: 'King Arthur Baking benchmarks reflect real test-kitchen spoon-and-level scooping (e.g., 120 g per cup for all-purpose flour). USDA FoodData Central uses lab-settled weights (e.g., 125 g per cup). Most modern baking recipes calibrate closest to King Arthur weights.',
  },
];

const TOOL_ICONS: Record<string, React.ReactNode> = {
  'recipe-converter': <ChefHat className="h-5 w-5" aria-hidden="true" />,
  'oven-temp': <Flame className="h-5 w-5" aria-hidden="true" />,
  'pan-size': <LayoutGrid className="h-5 w-5" aria-hidden="true" />,
  'bakers-percentage': <Percent className="h-5 w-5" aria-hidden="true" />,
  'yeast-converter': <Wheat className="h-5 w-5" aria-hidden="true" />,
  ingredients: <BookOpen className="h-5 w-5" aria-hidden="true" />,
};

export const HomePage: React.FC<HomePageProps> = ({ locale, onNavigate }) => {
  const t = getTranslations(locale);
  const [slug, setSlug] = useState('all-purpose-flour');
  const [amountRaw, setAmountRaw] = useState('1');
  const [cupStandard, setCupStandard] = useState<CupStandard>(() => getDefaultCupStandard(locale));
  const [densitySource, setDensitySource] = useState<DensitySource>('standard');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCupStandard(getDefaultCupStandard(locale));
  }, [locale]);

  useEffect(() => {
    applySeoHead({
      title: HOME_TITLE,
      description: HOME_DESC,
      locale,
      subpath: '',
      ogType: 'website',
      webAppName: 'bakingconverter.org — Cups to Grams Baking Converter',
      webAppDescription: HOME_DESC,
      faqs: HOME_FAQS,
    });
  }, [locale]);

  const ingredient = useMemo(
    () => getIngredientBySlug(slug) || INGREDIENTS[0],
    [slug]
  );

  const cups = parseFractionInput(amountRaw);
  const gramsPerCup = getGramsPerCup(ingredient, cupStandard, densitySource);
  const totalGrams = cups * gramsPerCup;
  const totalOz = gramsToOunces(totalGrams);
  const totalMl = cupsToMl(cups, cupStandard);
  const totalTbsp = cupsToTbsp(cups, cupStandard);

  const popularIngredients = useMemo(() => getPopularIngredients(), []);

  const handleCopy = async () => {
    const summary = `${amountRaw} ${CUP_STANDARD_LABELS[cupStandard].short} ${ingredient.name} = ${formatNumber(totalGrams, 1)} g (${formatNumber(totalOz, 2)} oz, ${formatNumber(totalMl, 0)} mL)`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted contexts
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero & Instant Converter */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <p className="font-sans text-xs font-semibold uppercase tracking-widest text-amber-800">
            {t.siteTagline}
          </p>
          <h1 className="mt-2 font-editorial text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            {t.heroTitle}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">{t.heroSubtitle}</p>

          <QuickAnswerBox label={t.quickAnswerLabel} text={HOME_QUICK_ANSWER} />

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-500">
            <span>40 ingredients</span>
            <span aria-hidden="true">·</span>
            <span>5 cup standards</span>
            <span aria-hidden="true">·</span>
            <span>Zero API calls</span>
          </div>
        </div>

        {/* Interactive Hero Calculator Card */}
        <section
          aria-label="Instant cups to grams converter"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="hero-ingredient" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                {t.ingredientLabel}
              </label>
              <select
                id="hero-ingredient"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900 focus:border-amber-700 focus:bg-white focus:outline-none"
              >
                {INGREDIENTS.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name} ({item.gramsPerUsCup} g/cup)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="hero-amount" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                {t.cupsLabel}
              </label>
              <input
                id="hero-amount"
                type="text"
                inputMode="decimal"
                value={amountRaw}
                onChange={(e) => setAmountRaw(e.target.value)}
                placeholder="e.g. 1 1/2"
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-base font-medium tabular-nums text-slate-900 focus:border-amber-700 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Fraction Quick-Select Buttons */}
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Common cup fractions">
            {FRACTION_PRESETS.slice(0, 9).map((preset) => {
              const active = Math.abs(cups - preset.value) < 0.005;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setAmountRaw(preset.label)}
                  className={`h-9 min-w-[44px] rounded-lg border px-2.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 hover:bg-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Cup Standard & Density Benchmark */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="hero-standard" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                {t.cupStandardLabel}
              </label>
              <select
                id="hero-standard"
                value={cupStandard}
                onChange={(e) => setCupStandard(e.target.value as CupStandard)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900 focus:border-amber-700 focus:outline-none"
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
              <div className="grid h-11 grid-cols-3 rounded-xl border border-slate-300 bg-slate-50 p-1">
                {(
                  [
                    { key: 'standard', label: 'Std' },
                    { key: 'king-arthur', label: 'K.A.' },
                    { key: 'usda', label: 'USDA' },
                  ] as Array<{ key: DensitySource; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setDensitySource(opt.key)}
                    className={`rounded-lg text-xs font-semibold transition-colors ${
                      densitySource === opt.key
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

          {/* Live Numeric Readout */}
          <div className="mt-5 rounded-xl bg-slate-900 p-5 text-white">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  {t.resultGrams}
                </p>
                <p className="mt-1 font-mono text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl">
                  {formatNumber(totalGrams, 1)} <span className="text-xl text-amber-400">g</span>
                </p>
                <p className="mt-1.5 text-xs text-slate-300">
                  {t.methods[ingredient.measuringMethod]}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 text-xs font-medium text-white hover:bg-slate-700 transition-colors"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? t.copied : t.copyResult}
              </button>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-800 pt-4">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-400">{t.resultOunces}</p>
                <p className="mt-0.5 font-mono text-lg font-medium tabular-nums">
                  {formatNumber(totalOz, 2)} oz
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-400">{t.resultMl}</p>
                <p className="mt-0.5 font-mono text-lg font-medium tabular-nums">
                  {formatNumber(totalMl, 0)} mL
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-400">{t.resultTbsp}</p>
                <p className="mt-0.5 font-mono text-lg font-medium tabular-nums">
                  {formatNumber(totalTbsp, 1)} tbsp
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-mono">
              1 US cup = {ingredient.gramsPerUsCup} g · 1 tbsp = {ingredient.gramsPerTbsp} g · 1 tsp = {ingredient.gramsPerTsp} g
            </span>
            <a
              href={buildPath(locale, `convert/${ingredient.slug}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, `convert/${ingredient.slug}`));
              }}
              className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:text-amber-700"
            >
              Full {ingredient.shortName} chart <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </a>
          </div>
        </section>
      </div>

      {/* 6 Core Baking Calculators */}
      <section className="mt-14" aria-labelledby="core-tools-heading">
        <div className="flex items-end justify-between gap-4">
          <h2 id="core-tools-heading" className="font-editorial text-2xl font-bold text-slate-900">
            {t.coreToolsHeading}
          </h2>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_CALCULATORS.map((tool) => {
            const href = buildPath(locale, tool.subpath);
            return (
              <a
                key={tool.key}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-all hover:border-amber-700/60 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-900 group-hover:bg-amber-800 group-hover:text-white transition-colors">
                      {TOOL_ICONS[tool.key]}
                    </span>
                    <span className="font-mono text-xs text-slate-500">{tool.badge}</span>
                  </div>
                  <h3 className="mt-4 font-editorial text-lg font-semibold text-slate-900 group-hover:text-amber-800">
                    {tool.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{tool.summary}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                  {t.viewConverter} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <AdSlot format="horizontal" slotId="home-mid" />

      {/* Popular Ingredients Grid */}
      <section className="mt-10" aria-labelledby="popular-ingredients-heading">
        <div className="flex items-end justify-between gap-4">
          <h2 id="popular-ingredients-heading" className="font-editorial text-2xl font-bold text-slate-900">
            {t.popularIngredientsHeading}
          </h2>
          <a
            href={buildPath(locale, 'ingredients')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(buildPath(locale, 'ingredients'));
            }}
            className="text-sm font-semibold text-amber-800 hover:underline underline-offset-2"
          >
            View all 40 →
          </a>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {popularIngredients.map((item) => {
            const href = buildPath(locale, `convert/${item.slug}`);
            return (
              <a
                key={item.slug}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-amber-700/60 transition-colors"
              >
                <div>
                  <p className="text-xs text-slate-500">{t.categories[item.category]}</p>
                  <h3 className="mt-1 font-sans text-sm font-semibold text-slate-900">{item.name}</h3>
                </div>
                <div className="mt-3 flex items-baseline justify-between border-t border-slate-100 pt-2.5">
                  <span className="font-mono text-base font-semibold tabular-nums text-slate-900">
                    {item.gramsPerUsCup} g
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">1 US cup</span>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Trending Conversions Internal Links */}
      <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6" aria-labelledby="trending-heading">
        <h2 id="trending-heading" className="font-editorial text-xl font-bold text-slate-900">
          {t.trendingConversionsHeading}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TRENDING_CONVERSIONS.map((item) => {
            const href = `${buildPath(locale, `convert/${item.slug}`)}`;
            return (
              <a
                key={item.label}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-amber-800 transition-colors"
              >
                <span>{item.label}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 rtl:rotate-180" aria-hidden="true" />
              </a>
            );
          })}
        </div>
      </section>

      <FAQSection heading={t.faqHeading} faqs={HOME_FAQS} />
    </div>
  );
};
