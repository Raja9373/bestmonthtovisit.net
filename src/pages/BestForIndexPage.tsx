import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { ALL_REGION_SLUGS, CURATED_COLLECTIONS, DESTINATIONS, REGION_META } from '../data';
import { SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { LocaleCode } from '../types/travel';
import { buildPath } from '../utils/scoring';
import { applySeoHead } from '../utils/seo';

interface BestForIndexPageProps {
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

const TITLE = 'Best Destinations by Season & Style 2027 | Travel Hubs';
const DESC =
  'Browse curated 2027 travel collections covering beaches, warm winter escapes, budget-friendly cities, spring blossoms, autumn foliage, and world regions.';
const QA =
  'Filter our 100-destination climate dataset by travel goal: browse six seasonal and style collections (beach sea temps, warm winter sun, lowest daily budgets, cherry blossoms, autumn culture, and crowd-free shoulder windows) plus six regional pillar hubs spanning Asia, Europe, Americas, Middle East, Africa, and Oceania.';

export const BestForIndexPage: React.FC<BestForIndexPageProps> = ({ locale, onNavigate }) => {
  const t = getTranslations(locale);

  useEffect(() => {
    applySeoHead({
      title: TITLE,
      description: DESC,
      locale,
      subpath: 'best-for',
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: 'Best For Collections', url: `${SITE_URL}${buildPath(locale, 'best-for')}` },
      ],
    });
  }, [locale]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: 'Best For Collections' },
        ]}
        onNavigate={onNavigate}
      />

      <h1 className="font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
        Curated Seasonal &amp; Regional Travel Hubs (2027)
      </h1>
      <QuickAnswerBox label={t.quickAnswerLabel} text={QA} />

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CURATED_COLLECTIONS.map((col) => {
          const href = buildPath(locale, `best-for/${col.slug}`);
          return (
            <a
              key={col.slug}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(href);
              }}
              className="group rounded-2xl border border-slate-200 bg-white p-6 hover:border-sky-600 transition-all"
            >
              <h2 className="font-editorial text-xl font-bold text-slate-900 group-hover:text-sky-800">{col.shortTitle}</h2>
              <p className="mt-2 text-sm text-slate-600">{col.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-800">
                Open collection <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </span>
            </a>
          );
        })}
      </div>

      <AdSlot format="horizontal" slotId="best-for-mid" />

      <section className="mt-10">
        <h2 className="font-editorial text-2xl font-bold text-slate-900">6 Regional Pillar Hubs</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_REGION_SLUGS.map((r) => {
            const count = DESTINATIONS.filter((d) => d.region === r).length;
            const href = buildPath(locale, `region/${r}`);
            return (
              <a
                key={r}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-sky-600 transition-all"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-xl font-bold text-slate-900 group-hover:text-sky-800">
                    {REGION_META[r].name}
                  </h3>
                  <span className="font-mono text-xs text-slate-500">{count} guides</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{REGION_META[r].intro}</p>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
};
