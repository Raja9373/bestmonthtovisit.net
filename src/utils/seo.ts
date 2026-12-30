import { SITE_NAME, SITE_URL, SUPPORTED_LOCALES, getLocaleConfig } from '../i18n/config';
import { FAQItem, LocaleCode } from '../types/baking';

export interface SeoConfig {
  title: string;
  description: string;
  locale: LocaleCode;
  subpath: string;
  noindex?: boolean;
  ogType?: 'website' | 'article';
  breadcrumbs?: Array<{ name: string; url: string }>;
  faqs?: FAQItem[];
  webAppName?: string;
  webAppDescription?: string;
  webAppCategory?: string;
  itemList?: Array<{ name: string; url: string }>;
  articleHeadline?: string;
  articleDateModified?: string;
}

function normalizeCanonical(locale: LocaleCode, subpath: string): string {
  const cleanSub = subpath.replace(/^\/+|\/+$/g, '');
  if (!cleanSub) {
    return `${SITE_URL}/${locale}/`;
  }
  return `${SITE_URL}/${locale}/${cleanSub}/`;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeElements(selector: string) {
  document.head.querySelectorAll(selector).forEach((node) => node.remove());
}

export function applySeoHead(config: SeoConfig): void {
  const loc = getLocaleConfig(config.locale);
  document.documentElement.lang = loc.hreflang;
  document.documentElement.dir = loc.dir;
  document.title = config.title;

  setMetaTag('name', 'description', config.description);
  setMetaTag('property', 'og:type', config.ogType || 'website');
  setMetaTag('property', 'og:site_name', SITE_NAME);
  setMetaTag('property', 'og:title', config.title);
  setMetaTag('property', 'og:description', config.description);
  setMetaTag('property', 'og:locale', loc.hreflang);
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', config.title);
  setMetaTag('name', 'twitter:description', config.description);

  // Clean old canonical, hreflang, and JSON-LD tags
  removeElements('link[rel="canonical"]');
  removeElements('link[rel="alternate"][hreflang]');
  removeElements('script[data-baking-schema="true"]');

  if (config.noindex) {
    setMetaTag('name', 'robots', 'noindex, nofollow');
    return;
  }

  setMetaTag('name', 'robots', 'index, follow, max-image-preview:large');

  const canonicalUrl = normalizeCanonical(config.locale, config.subpath);
  setMetaTag('property', 'og:url', canonicalUrl);

  const canonicalLink = document.createElement('link');
  canonicalLink.setAttribute('rel', 'canonical');
  canonicalLink.setAttribute('href', canonicalUrl);
  document.head.appendChild(canonicalLink);

  // Full 13-link bidirectional hreflang cluster (12 locales + x-default -> /en/)
  for (const item of SUPPORTED_LOCALES) {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', item.hreflang);
    link.setAttribute('href', normalizeCanonical(item.code, config.subpath));
    document.head.appendChild(link);
  }
  const xDefault = document.createElement('link');
  xDefault.setAttribute('rel', 'alternate');
  xDefault.setAttribute('hreflang', 'x-default');
  xDefault.setAttribute('href', normalizeCanonical('en', config.subpath));
  document.head.appendChild(xDefault);

  // Structured Data JSON-LD graph
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/en/`,
      description: 'Free precision baking conversion utility based on King Arthur Baking and USDA FoodData Central density standards.',
    },
  ];

  if (config.webAppName) {
    graph.push({
      '@type': 'WebApplication',
      name: config.webAppName,
      url: canonicalUrl,
      applicationCategory: config.webAppCategory || 'UtilityApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      description: config.webAppDescription || config.description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      publisher: { '@id': `${SITE_URL}/#organization` },
    });
  }

  if (config.articleHeadline) {
    graph.push({
      '@type': 'Article',
      headline: config.articleHeadline,
      description: config.description,
      dateModified: config.articleDateModified || '2027-01-01',
      mainEntityOfPage: canonicalUrl,
      author: { '@id': `${SITE_URL}/#organization` },
      publisher: { '@id': `${SITE_URL}/#organization` },
    });
  }

  if (config.breadcrumbs && config.breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: config.breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    });
  }

  if (config.faqs && config.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: config.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a,
        },
      })),
    });
  }

  if (config.itemList && config.itemList.length > 0) {
    graph.push({
      '@type': 'ItemList',
      numberOfItems: config.itemList.length,
      itemListElement: config.itemList.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        url: item.url,
      })),
    });
  }

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute('data-baking-schema', 'true');
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
  document.head.appendChild(script);
}
