import React, { useEffect, useMemo } from 'react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { DestinationCard } from '../components/DestinationCard';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { DESTINATIONS, REGION_META, getCollectionBySlug, getDestinationsByRegion } from '../data';
import { SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { CollectionSlug, LocaleCode, RegionSlug } from '../types/travel';
import { TempUnit, buildPath } from '../utils/scoring';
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
        return DESTINATIONS.filter((d) => d.coastal).sort((a, b) => {
          const maxA = Math.max(...a.monthly.map((m) => m.seaTempC || 0));
          const maxB = Math.max(...b.monthly.map((m) => m.seaTempC || 0));
          return maxB - maxA;
        }).slice(0, 24);
      case 'warm-winter-escapes':
        return [...DESTINATIONS].sort((a, b) => {
          const winter = ['november', 'december', 'january', 'february'];
          const score = (d: typeof a) =>
            d.monthly.filter((m) => winter.includes(m.month)).reduce((acc, m) => acc + m.comfortScore + (m.highC >= 22 ? 12 : 0), 0);
          return score(b) - score(a);
        }).slice(0, 24);
      case 'budget-friendly-destinations':
        return [...DESTINATIONS].sort((a, b) => a.avgDailyBudgetUsd - b.avgDailyBudgetUsd).slice(0, 24);
      case 'cherry-blossom-and-spring':
        return [...DESTINATIONS].sort((a, b) => {
          const spring = ['march', 'april', 'may'];
          const score = (d: typeof a) =>
            d.monthly.filter((m) => spring.includes(m.month)).reduce((acc, m) => acc + m.comfortScore, 0) +
            (d.tags.includes('spring') ? 25 : 0);
          return score(b) - score(a);
        }).slice(0, 24);
      case 'autumn-foliage-and-culture':
        return [...DESTINATIONS].sort((a, b) => {
          const aut = ['september', 'october', 'november'];
          const score = (d: typeof a) =>
            d.monthly.filter((m) => aut.includes(m.month)).reduce((acc, m) => acc + m.comfortScore, 0) +
            (d.tags.includes('autumn') ? 25 : 0);
          return score(b) - score(a);
        }).slice(0, 24);
      case 'avoid-crowds-shoulder-season':
        return [...DESTINATIONS].sort((a, b) => {
          const sh = (d: typeof a) =>
            d.monthly.filter((m) => m.season === 'shoulder').reduce((acc, m) => acc + (m.comfortScore - m.crowdIndex * 0.3), 0);
          return sh(b) - sh(a);
        }).slice(0, 24);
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
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: collection ? collection.shortTitle : regionMeta?.name || 'Hub', url: `${SITE_URL}${buildPath(locale, subpath)}` },
      ],
      itemList: items.map((d) => ({
        name: d.name,
        url: `${SITE_URL}${buildPath(locale, `best-time-to-visit/${d.slug}`)}`,
      })),
      faqs: collection?.faqs,
    });
  }, [locale, title, desc, subpath, collection, regionMeta, items]);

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
      <QuickAnswerBox label={t.quickAnswerLabel} text={qa} />

      <AdSlot format="horizontal" slotId="hub-top" />

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {items.map((dest) => (
          <DestinationCard key={dest.slug} locale={locale} destination={dest} unit={unit} onNavigate={onNavigate} />
        ))}
      </div>

      {collection?.faqs && <FAQSection heading={t.faqHeading} faqs={collection.faqs} />}
    </div>
  );
};
