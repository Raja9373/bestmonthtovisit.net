import { SITE_NAME, SITE_URL, SUPPORTED_LOCALES, getLocaleConfig } from '../i18n/config';
import { FAQItem, LocaleCode } from '../types/travel';

export interface SeoConfig {
  title: string;
  description: string;
  locale: LocaleCode;
  subpath: string;
  noindex?: boolean;
  ogType?: 'website' | 'article';
  breadcrumbs?: Array<{ name: string; url: string }>;
  faqs?: FAQItem[];
  articleHeadline?: string;
  itemList?: Array<{ name: string; url: string }>;
}

function normalizeCanonical(locale: LocaleCode, subpath: string): string {
  const cleanSub = subpath.replace(/^\/+|\/+$/g, '');
  if (!cleanSub) return `${SITE_URL}/${locale}/`;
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

  removeElements('link[rel="canonical"]');
  removeElements('link[rel="alternate"][hreflang]');
  removeElements('script[data-travel-schema="true"]');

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

  for (const item of SUPPORTED_LOCALES) {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', item.hreflang);
    link.setAttribute('href', normalizeCanonical(item.code, config.subpath));
    document.head.appendChild(link);
  }
  const xDef = document.createElement('link');
  xDef.setAttribute('rel', 'alternate');
  xDef.setAttribute('hreflang', 'x-default');
  xDef.setAttribute('href', normalizeCanonical('en', config.subpath));
  document.head.appendChild(xDef);

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/en/`,
      description: 'Global monthly travel climate, rainfall, crowd, and budget planner across 150 destinations.',
    },
  ];

  if (config.articleHeadline) {
    graph.push({
      '@type': 'Article',
      headline: config.articleHeadline,
      description: config.description,
      dateModified: '2027-01-01',
      mainEntityOfPage: canonicalUrl,
      author: { '@id': `${SITE_URL}/#organization` },
      publisher: { '@id': `${SITE_URL}/#organization` },
    });
  }

  if (config.breadcrumbs && config.breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: config.breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: b.url,
      })),
    });
  }

  if (config.faqs && config.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: config.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  if (config.itemList && config.itemList.length > 0) {
    graph.push({
      '@type': 'ItemList',
      numberOfItems: config.itemList.length,
      itemListElement: config.itemList.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        url: item.url,
      })),
    });
  }

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute('data-travel-schema', 'true');
  script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  document.head.appendChild(script);
}
