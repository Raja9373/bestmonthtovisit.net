import React, { useEffect, useMemo } from 'react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { DestinationCard } from '../components/DestinationCard';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import {
  ALL_REGION_SLUGS,
  CURATED_COLLECTIONS,
  DESTINATIONS,
  REGION_META,
  getCollectionBySlug,
  getDestinationsByRegion,
} from '../data';
import { LAST_VERIFIED_LABEL, MONTH_SHORT, SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { CollectionSlug, LocaleCode, RegionSlug } from '../types/travel';
import { TempUnit, buildPath, formatTemp } from '../utils/scoring';
import { applySeoHead } from '../utils/seo';

interface CuratedHubPageProps {
  locale: LocaleCode;
  unit: TempUnit;
  collectionSlug?: CollectionSlug;
  regionSlug?: RegionSlug;
  onNavigate: (path: string) => void;
}

export const CuratedHubPage: React.FC<CuratedHubPageProps> = ({
  locale,
  unit,
  collectionSlug,
  regionSlug,
  onNavigate,
}) => {
  const t = getTranslations(locale);
  const collection = collectionSlug ? getCollectionBySlug(collectionSlug) : undefined;
  const regionMeta = regionSlug ? REGION_META[regionSlug] : undefined;

  const items = useMemo(() => {
    if (regionSlug) {
      return getDestinationsByRegion(regionSlug);
    }
    if (!collectionSlug) return DESTINATIONS;
    switch (collectionSlug) {
      case 'beach-destinations':
        return DESTINATIONS.filter((d) => d.coastal)
          .sort((a, b) => {
            const maxA = Math.max(...a.monthly.map((m) => m.seaTempC || 0));
            const maxB = Math.max(...b.monthly.map((m) => m.seaTempC || 0));
            return maxB - maxA;
          })
          .slice(0, 24);
      case 'warm-winter-escapes':
        return [...DESTINATIONS]
          .sort((a, b) => {
            const winter = ['november', 'december', 'january', 'february'];
            const score = (d: typeof a) =>
              d.monthly
                .filter((m) => winter.includes(m.month))
                .reduce((acc, m) => acc + m.comfortScore + (m.highC >= 22 ? 12 : 0), 0);
            return score(b) - score(a);
          })
          .slice(0, 24);
      case 'budget-friendly-destinations':
        return [...DESTINATIONS].sort((a, b) => a.avgDailyBudgetUsd - b.avgDailyBudgetUsd).slice(0, 24);
      case 'cherry-blossom-and-spring':
        return [...DESTINATIONS]
          .sort((a, b) => {
            const spring = ['march', 'april', 'may'];
            const score = (d: typeof a) =>
              d.monthly.filter((m) => spring.includes(m.month)).reduce((acc, m) => acc + m.comfortScore, 0) +
              (d.tags.includes('spring') ? 25 : 0);
            return score(b) - score(a);
          })
          .slice(0, 24);
      case 'autumn-foliage-and-culture':
        return [...DESTINATIONS]
          .sort((a, b) => {
            const aut = ['september', 'october', 'november'];
            const score = (d: typeof a) =>
              d.monthly.filter((m) => aut.includes(m.month)).reduce((acc, m) => acc + m.comfortScore, 0) +
              (d.tags.includes('autumn') ? 25 : 0);
            return score(b) - score(a);
          })
          .slice(0, 24);
      case 'avoid-crowds-shoulder-season':
        return [...DESTINATIONS]
          .sort((a, b) => {
            const sh = (d: typeof a) =>
              d.monthly
                .filter((m) => m.season === 'shoulder')
                .reduce((acc, m) => acc + (m.comfortScore - m.crowdIndex * 0.3), 0);
            return sh(b) - sh(a);
          })
          .slice(0, 24);
      default:
        return DESTINATIONS;
    }
  }, [collectionSlug, regionSlug]);

  const title = collection ? collection.seoTitle : regionMeta ? regionMeta.seoTitle : 'Curated Destinations 2027';
  const desc = collection ? collection.seoDescription : regionMeta ? regionMeta.seoDescription : '';
  const heading = collection ? collection.title : regionMeta ? `Best Month to Visit ${regionMeta.name} (2027)` : '';
  const qa = collection ? collection.quickAnswer : regionMeta ? regionMeta.quickAnswer : '';
  const subpath = collection ? `best-for/${collection.slug}` : regionSlug ? `region/${regionSlug}` : 'best-for';

  useEffect(() => {
    applySeoHead({
      title,
      description: desc,
      locale,
      subpath,
      ogType: 'article',
      articleHeadline: heading,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        ...(collection ? [{ name: 'Best For', url: `${SITE_URL}${buildPath(locale, 'best-for')}` }] : []),
        { name: collection ? collection.shortTitle : regionMeta?.name || 'Hub', url: `${SITE_URL}${buildPath(locale, subpath)}` },
      ],
      itemList: items.map((d) => ({
        name: d.name,
        url: `${SITE_URL}${buildPath(locale, `best-time-to-visit/${d.slug}`)}`,
      })),
      faqs: collection?.faqs,
    });
  }, [locale, title, desc, heading, subpath, collection, regionMeta, items]);

  const metricLabel =
    collectionSlug === 'beach-destinations'
      ? 'Peak Sea'
      : collectionSlug === 'budget-friendly-destinations'
      ? 'Avg Budget'
      : collectionSlug === 'avoid-crowds-shoulder-season'
      ? 'Crowd Drop'
      : 'Peak Score';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          ...(collection ? [{ label: 'Best For', href: buildPath(locale, 'best-for') }, { label: collection.shortTitle }] : [{ label: regionMeta?.name || 'Region' }]),
        ]}
        onNavigate={onNavigate}
      />

      <h1 className="font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">{heading}</h1>
      <p className="mt-1 font-mono text-xs text-slate-500">
        Last verified: {LAST_VERIFIED_LABEL} · {items.length} destinations compared ·{' '}
        <a
          href={buildPath(locale, 'methodology')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildPath(locale, 'methodology'));
          }}
          className="text-sky-800 underline hover:text-sky-900"
        >
          Methodology
        </a>
      </p>
      <QuickAnswerBox label={t.quickAnswerLabel} text={qa} />

      <AdSlot format="horizontal" slotId="hub-top" />

      {/* Data-Driven Comparison Table */}
      <section className="mt-6" aria-labelledby="hub-table-heading">
        <h2 id="hub-table-heading" className="font-editorial text-xl font-bold text-slate-900">
          Side-by-Side Comparison Summary
        </h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white" dir="ltr">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">#</th>
                <th className="px-4 py-3 font-semibold">Destination</th>
                <th className="px-4 py-3 font-semibold">Best Months</th>
                <th className="px-4 py-3 font-semibold">{metricLabel}</th>
                <th className="px-4 py-3 font-semibold">Budget/d</th>
                <th className="px-4 py-3 font-semibold">Headline Event</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.slice(0, 15).map((d, idx) => {
                const peakScore = Math.max(...d.monthly.map((m) => m.comfortScore));
                const peakSea = Math.max(...d.monthly.map((m) => m.seaTempC || 0));
                const peakCrowd = Math.max(...d.monthly.map((m) => m.crowdIndex));
                const shoulderRows = d.monthly.filter((m) => m.season === 'shoulder');
                const avgShoulderCrowd = shoulderRows.length
                  ? Math.round(shoulderRows.reduce((acc, m) => acc + m.crowdIndex, 0) / shoulderRows.length)
                  : peakCrowd;
                const drop = Math.max(0, peakCrowd - avgShoulderCrowd);
                const metricValue =
                  collectionSlug === 'beach-destinations'
                    ? formatTemp(peakSea, unit)
                    : collectionSlug === 'budget-friendly-destinations'
                    ? `$${d.avgDailyBudgetUsd}`
                    : collectionSlug === 'avoid-crowds-shoulder-season'
                    ? `-${drop} pts`
                    : `${peakScore}/100`;
                const href = buildPath(locale, `best-time-to-visit/${d.slug}`);
                return (
                  <tr key={d.slug} className="hover:bg-sky-50/40">
                    <td className="px-4 py-2.5 font-mono text-xs text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-2.5">
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(href);
                        }}
                        className="font-semibold text-slate-900 hover:text-sky-800"
                      >
                        {d.name}
                      </a>
                      <span className="ms-2 text-xs text-slate-500">{d.country}</span>
                    </td>
                    <td className="px-4 py-2.5 text-xs font-medium text-slate-700">
                      {d.bestMonths.map((m) => MONTH_SHORT[m]).join(', ')}
                    </td>
                    <td className="px-4 py-2.5 font-mono font-bold tabular-nums text-emerald-800">{metricValue}</td>
                    <td className="px-4 py-2.5 font-mono tabular-nums">${d.avgDailyBudgetUsd}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">{d.peakFestival}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="hub-cards-heading">
        <h2 id="hub-cards-heading" className="font-editorial text-xl font-bold text-slate-900">
          All {items.length} Destination Guides
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((dest) => (
            <DestinationCard key={dest.slug} locale={locale} destination={dest} unit={unit} onNavigate={onNavigate} />
          ))}
        </div>
      </section>

      {/* Cross-Hub Navigation */}
      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-editorial text-lg font-bold text-slate-900">Explore Related Hubs</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {CURATED_COLLECTIONS.filter((c) => c.slug !== collectionSlug).map((c) => (
            <a
              key={c.slug}
              href={buildPath(locale, `best-for/${c.slug}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, `best-for/${c.slug}`));
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-sky-600"
            >
              {c.shortTitle}
            </a>
          ))}
          {ALL_REGION_SLUGS.filter((r) => r !== regionSlug).map((r) => (
            <a
              key={r}
              href={buildPath(locale, `region/${r}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, `region/${r}`));
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-sky-900 hover:border-sky-600"
            >
              {REGION_META[r].name}
            </a>
          ))}
        </div>
      </section>

      {collection?.faqs && <FAQSection heading={t.faqHeading} faqs={collection.faqs} />}
    </div>
  );
};
