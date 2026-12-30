import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { CATEGORY_ORDER, INGREDIENTS } from '../data';
import { SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { FAQItem, IngredientCategory, LocaleCode } from '../types/baking';
import { buildPath } from '../utils/baking';
import { applySeoHead } from '../utils/seo';

interface IngredientsDirectoryPageProps {
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

const TITLE = 'Baking Ingredient Density Directory 2027: 40 Ingredients';
const DESC =
  'Browse 40 essential baking ingredients with grams per US, Metric, UK Imperial, and Japanese cup plus tablespoon weights calibrated to King Arthur & USDA.';
const QUICK_ANSWER =
  'This searchable directory indexes 40 core baking ingredients across flours, sugars, fats, dairy, leavening, and chocolate. Compare grams per US cup (236.59 mL), Metric cup (250 mL), UK cup (284.13 mL), King Arthur, and USDA densities side by side before opening any full ingredient calculator.';

const FAQS: FAQItem[] = [
  {
    q: 'How are the baking densities in this directory verified?',
    a: 'Every ingredient cross-checks King Arthur Baking test-kitchen weight charts against USDA FoodData Central standard reference masses and exact geometric cup volumes.',
  },
  {
    q: 'Which baking category shows the widest cup-to-gram variation?',
    a: 'Flours and powdered ingredients show the largest spread—scooping directly from the bag packs up to 25% more weight than spooning and leveling cleanly.',
  },
  {
    q: 'Can I search using UK or Australian ingredient names like cornflour or caster sugar?',
    a: 'Yes. Search matches aliases including plain flour, cornflour, caster sugar, icing sugar, bicarbonate of soda, treacle, and double cream automatically.',
  },
];

export const IngredientsDirectoryPage: React.FC<IngredientsDirectoryPageProps> = ({
  locale,
  onNavigate,
}) => {
  const t = getTranslations(locale);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<IngredientCategory | 'all'>('all');

  useEffect(() => {
    applySeoHead({
      title: TITLE,
      description: DESC,
      locale,
      subpath: 'ingredients',
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: 'Ingredients Directory', url: `${SITE_URL}${buildPath(locale, 'ingredients')}` },
      ],
      itemList: INGREDIENTS.map((ing) => ({
        name: `${ing.name} (${ing.gramsPerUsCup} g/cup)`,
        url: `${SITE_URL}${buildPath(locale, `convert/${ing.slug}`)}`,
      })),
      faqs: FAQS,
    });
  }, [locale]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INGREDIENTS.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortName.toLowerCase().includes(q) ||
        item.aliases.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [query, activeCategory]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: t.navIngredients },
        ]}
        onNavigate={onNavigate}
      />

      <h1 className="font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
        Baking Ingredient Density Directory
      </h1>
      <QuickAnswerBox label={t.quickAnswerLabel} text={QUICK_ANSWER} />

      {/* Search + Category Filter */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="h-10 w-full rounded-xl border border-slate-300 bg-white ps-9 pe-3 text-sm text-slate-900 focus:border-amber-700 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`h-9 rounded-lg px-3 text-xs font-semibold transition-colors ${
              activeCategory === 'all'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.allCategories} ({INGREDIENTS.length})
          </button>
          {CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`h-9 rounded-lg px-3 text-xs font-semibold transition-colors ${
                activeCategory === cat
                  ? 'bg-amber-800 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t.categories[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Density Table */}
      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white" dir="ltr">
        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Ingredient</th>
              <th className="px-4 py-3 font-semibold">US Cup (g)</th>
              <th className="px-4 py-3 font-semibold">Metric 250 mL</th>
              <th className="px-4 py-3 font-semibold">UK 284 mL</th>
              <th className="px-4 py-3 font-semibold">1 Tbsp</th>
              <th className="px-4 py-3 font-semibold">K.A. / USDA</th>
              <th className="px-4 py-3 font-semibold"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((item) => {
              const href = buildPath(locale, `convert/${item.slug}`);
              return (
                <tr key={item.slug} className="hover:bg-amber-50/40">
                  <td className="px-4 py-3">
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(href);
                      }}
                      className="font-semibold text-slate-900 hover:text-amber-800"
                    >
                      {item.name}
                    </a>
                    <p className="text-xs text-slate-500">{t.categories[item.category]}</p>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold tabular-nums text-slate-900">
                    {item.gramsPerUsCup} g
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-slate-700">
                    {item.gramsPerMetricCup} g
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-slate-700">
                    {item.gramsPerUkCup} g
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-slate-700">
                    {item.gramsPerTbsp} g
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500">
                    {item.kingArthurGramsPerCup} / {item.usdaGramsPerCup} g
                  </td>
                  <td className="px-4 py-3 text-right">
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(href);
                      }}
                      aria-label={`Open ${item.name} converter`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:underline"
                    >
                      Open <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                  No baking ingredients matched your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AdSlot format="horizontal" slotId="dir-mid" />
      <FAQSection heading={t.faqHeading} faqs={FAQS} />
    </div>
  );
};
