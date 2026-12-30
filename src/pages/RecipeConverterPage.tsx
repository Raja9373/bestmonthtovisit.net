import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Printer, RotateCcw } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { INGREDIENTS, SAMPLE_RECIPE_TEXT } from '../data';
import { SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { FAQItem, LocaleCode } from '../types/baking';
import { buildPath, convertRecipeText } from '../utils/baking';
import { applySeoHead } from '../utils/seo';

interface RecipeConverterPageProps {
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

const TITLE = 'Whole Recipe Converter 2027: Cups to Grams Bulk Tool';
const DESC =
  'Paste any baking recipe to convert cups, tablespoons, teaspoons, ounces, and grams in bulk. Scale batches from 0.5x to 3x instantly with zero sign-up.';
const QUICK_ANSWER =
  'Paste a full multi-line ingredient list to convert US cups, tablespoons, teaspoons, and ounces into Metric grams, UK Imperial ounces, or back to US cups in one click. Every line matches against our 40-ingredient density library with an optional batch scaling multiplier from 0.5x to 3x.';

const FAQS: FAQItem[] = [
  {
    q: 'How do I convert an entire baking recipe from cups to grams?',
    a: 'Paste each ingredient on its own line (for example, "2 cups all-purpose flour" or "3/4 cup brown sugar"). Choose Metric Grams, optionally select a batch multiplier, and copy or print the converted list immediately.',
  },
  {
    q: 'Does the recipe converter handle Unicode fractions like ½ or ¾?',
    a: 'Yes. The client-side parser normalizes Unicode fractions (½, ⅓, ⅔, ¼, ¾, ⅛), mixed numbers (1 1/2), and decimals automatically before applying ingredient-specific densities.',
  },
  {
    q: 'What happens if an ingredient is not in the 40-item density table?',
    a: 'Unrecognized ingredients still convert cleanly by volume (cups, tbsp, tsp to mL) or weight (oz to grams) using standard US conversion factors, and remain clearly marked so you can review them.',
  },
];

export const RecipeConverterPage: React.FC<RecipeConverterPageProps> = ({ locale, onNavigate }) => {
  const t = getTranslations(locale);
  const [rawText, setRawText] = useState(SAMPLE_RECIPE_TEXT);
  const [mode, setMode] = useState<'to-metric' | 'to-us-cups' | 'to-uk-imperial'>('to-metric');
  const [scale, setScale] = useState(1);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    applySeoHead({
      title: TITLE,
      description: DESC,
      locale,
      subpath: 'recipe-converter',
      webAppName: 'Whole-Recipe Baking Converter',
      webAppDescription: DESC,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: 'Recipe Converter', url: `${SITE_URL}${buildPath(locale, 'recipe-converter')}` },
      ],
      faqs: FAQS,
    });
  }, [locale]);

  const parsedLines = useMemo(
    () => convertRecipeText(rawText, mode, INGREDIENTS, scale),
    [rawText, mode, scale]
  );

  const matchedCount = parsedLines.filter((l) => l.matched).length;
  const outputPlainText = parsedLines.map((l) => l.converted).join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputPlainText);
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
          { label: 'Recipe Converter' },
        ]}
        onNavigate={onNavigate}
      />

      <h1 className="font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
        Whole-Recipe Converter (Bulk Cups to Grams)
      </h1>
      <QuickAnswerBox label={t.quickAnswerLabel} text={QUICK_ANSWER} />

      {/* Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 no-print">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Conversion target">
          {(
            [
              { key: 'to-metric', label: 'Metric (Grams)' },
              { key: 'to-us-cups', label: 'US Cups & Spoons' },
              { key: 'to-uk-imperial', label: 'UK Imperial (oz)' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setMode(opt.key)}
              className={`h-9 rounded-lg px-3 text-xs font-semibold transition-colors ${
                mode === opt.key
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Batch scale factor">
          <span className="me-1 text-xs font-semibold text-slate-600">Scale:</span>
          {[0.5, 1, 1.5, 2, 3].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setScale(f)}
              className={`h-9 min-w-[44px] rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors ${
                scale === f
                  ? 'border-amber-800 bg-amber-800 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {f}x
            </button>
          ))}
        </div>
      </div>

      {/* Dual Pane Input / Output */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 no-print">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="recipe-input" className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Original Ingredient List (One per line)
            </label>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_RECIPE_TEXT)}
              className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Sample
            </button>
          </div>
          <textarea
            id="recipe-input"
            rows={11}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="2 cups all-purpose flour&#10;3/4 cup brown sugar&#10;1/2 cup unsalted butter"
            className="mt-3 w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 font-mono text-sm leading-relaxed text-slate-900 focus:border-amber-700 focus:bg-white focus:outline-none"
          />
        </section>

        <section className="print-card rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-600">
                Converted Output
              </h2>
              <p className="font-mono text-[11px] text-slate-500">
                {matchedCount} of {parsedLines.filter((l) => l.original.trim()).length} lines converted
              </p>
            </div>
            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? t.copied : t.copyResult}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" />
                {t.printCard}
              </button>
            </div>
          </div>

          <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 p-2 font-mono text-sm">
            {parsedLines.map((line, idx) => {
              if (!line.original.trim()) return null;
              return (
                <li key={idx} className="flex items-center justify-between gap-3 px-2.5 py-2">
                  <span className={line.matched ? 'font-medium text-slate-900' : 'text-slate-500'}>
                    {line.converted}
                  </span>
                  {line.ingredientName && (
                    <span className="hidden shrink-0 text-[10px] font-sans text-amber-800 sm:inline">
                      matched
                    </span>
                  )}
                </li>
              );
            })}
            {parsedLines.every((l) => !l.original.trim()) && (
              <li className="px-3 py-8 text-center font-sans text-xs text-slate-500">
                Paste ingredients on the left to convert instantly.
              </li>
            )}
          </ul>
        </section>
      </div>

      <AdSlot format="horizontal" slotId="recipe-mid" />
      <FAQSection heading={t.faqHeading} faqs={FAQS} />
    </div>
  );
};
