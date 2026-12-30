import { LOCALE_MAP, SITE_URL, SUPPORTED_LOCALES } from '../i18n/config.ts';
import type { FAQItem, LocaleCode } from '../types/travel.ts';

interface HeadConfig {
  locale: LocaleCode;
  canonicalPath: string; // e.g. "/en/best-time-to-visit/kyoto/"
  unlocalizedPath: string; // e.g. "best-time-to-visit/kyoto/" or ""
  title: string;
  description: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  schemas?: Record<string, unknown>[];
}

function setMeta(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function ensureTrailingSlash(path: string): string {
  const clean = path.split('?')[0].split('#')[0].replace(/\/+$/, '');
  if (!clean || clean === '/') return '/';
  return clean.startsWith('/') ? `${clean}/` : `/${clean}/`;
}

export function applySeoHead({
  locale,
  canonicalPath,
  unlocalizedPath,
  title,
  description,
  ogType = 'article',
  noindex = false,
  schemas = [],
}: HeadConfig) {
  const localeMeta = LOCALE_MAP[locale];
  document.documentElement.lang = locale;
  document.documentElement.dir = localeMeta.dir;

  document.title = title;
  setMeta('meta[name="description"]', { name: 'description', content: description });
  setMeta('meta[name="robots"]', {
    name: 'robots',
    content: noindex ? 'noindex, nofollow' : 'index, follow',
  });

  // Always clear stale hreflang and JSON-LD blocks before updating
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((n) => n.remove());
  document.head.querySelectorAll('script[data-dynamic-ld="true"]').forEach((n) => n.remove());

  if (noindex) {
    document.head.querySelectorAll('link[rel="canonical"]').forEach((n) => n.remove());
    setMeta('meta[property="og:title"]', { property: 'og:title', content: title });
    setMeta('meta[property="og:description"]', { property: 'og:description', content: description });
    setMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
    return;
  }

  const normalizedCanonicalPath = ensureTrailingSlash(canonicalPath);
  const canonicalUrl = `${SITE_URL}${normalizedCanonicalPath}`;
  setLink('canonical', canonicalUrl);

  // OpenGraph & Twitter cards
  setMeta('meta[property="og:title"]', { property: 'og:title', content: title });
  setMeta('meta[property="og:description"]', { property: 'og:description', content: description });
  setMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
  setMeta('meta[property="og:type"]', { property: 'og:type', content: ogType });
  setMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: 'bestmonthtovisit.net' });
  setMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
  setMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
  setMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: description });

  const cleanSub = unlocalizedPath.split('?')[0].split('#')[0].replace(/^\/+/, '').replace(/\/+$/, '');
  const suffix = cleanSub ? `${cleanSub}/` : '';

  SUPPORTED_LOCALES.forEach((loc) => {
    setLink('alternate', `${SITE_URL}/${loc.code}/${suffix}`, loc.hreflang);
  });
  setLink('alternate', `${SITE_URL}/en/${suffix}`, 'x-default');

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'bestmonthtovisit.net',
    url: SITE_URL,
    description:
      'Independent global travel climate atlas providing monthly weather curves, crowd indices, daily budget trends, and festival guides.',
  };

  [orgSchema, ...schemas].forEach((schema) => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-dynamic-ld', 'true');
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  });
}

export function buildBreadcrumbSchema(
  items: { name: string; path: string }[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${ensureTrailingSlash(item.path)}`,
    })),
  };
}

export function buildFaqSchema(faqs: FAQItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildWebAppSchema(
  name: string,
  description: string,
  path: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    url: `${SITE_URL}${ensureTrailingSlash(path)}`,
    applicationCategory: 'TravelApplication',
    operatingSystem: 'All',
    description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
}

export function buildArticleSchema(
  headline: string,
  description: string,
  path: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    mainEntityOfPage: `${SITE_URL}${ensureTrailingSlash(path)}`,
    author: {
      '@type': 'Organization',
      name: 'bestmonthtovisit.net Editorial Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'bestmonthtovisit.net',
    },
    dateModified: '2026-12-30',
  };
}

export function buildCollectionSchema(
  name: string,
  description: string,
  path: string,
  items: { name: string; path: string }[],
): Record<string, unknown> {
  const url = `${SITE_URL}${ensureTrailingSlash(path)}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        url: `${SITE_URL}${ensureTrailingSlash(item.path)}`,
      })),
    },
  };
}
