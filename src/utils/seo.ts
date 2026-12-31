import {
  CONTACT_EMAIL,
  LAST_VERIFIED_DATE,
  OG_LOCALE_MAP,
  SITE_NAME,
  SITE_OG_IMAGE,
  SITE_URL,
  SUPPORTED_LOCALES,
  getLocaleConfig,
} from '../i18n/config';
import { FAQItem, LocaleCode } from '../types/travel';

export interface SeoConfig {
  title: string;
  description: string;
  locale: LocaleCode;
  subpath: string;
  noindex?: boolean;
  ogType?: 'website' | 'article';
  imageUrl?: string;
  imageAlt?: string;
  breadcrumbs?: Array<{ name: string; url: string }>;
  faqs?: FAQItem[];
  articleHeadline?: string;
  dateModified?: string;
  itemList?: Array<{ name: string; url: string }>;
}

/**
 * Truncates text cleanly on a word boundary so meta titles and descriptions
 * never slice words in half.
 */
export function fitText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  const candidate = (lastSpace > Math.floor(maxLen * 0.6) ? sliced.slice(0, lastSpace) : sliced)
    .replace(/[\s,;:–—-]+$/, '');
  return candidate;
}

export function fitTitle(primary: string, fallbackSuffix = 'Climate Guide', maxLen = 62, minLen = 50): string {
  const p = fitText(primary, maxLen);
  if (p.length >= minLen) return p;
  const combined = `${p} | ${fallbackSuffix}`;
  if (combined.length <= maxLen) return combined;
  return p;
}

export function fitDescription(primary: string, extra = 'Free monthly climate planner.', maxLen = 158, minLen = 140): string {
  const p = fitText(primary, maxLen);
  if (p.length >= minLen) return p;
  const combined = `${p} ${extra}`;
  if (combined.length <= maxLen) return combined;
  return fitText(combined, maxLen);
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
  const ogLocale = OG_LOCALE_MAP[config.locale] || 'en_US';
  const imageUrl = config.imageUrl || SITE_OG_IMAGE;
  const imageAlt = config.imageAlt || `${SITE_NAME} — global monthly climate and travel timing guide`;
  const modifiedDate = config.dateModified || LAST_VERIFIED_DATE;

  document.documentElement.lang = loc.hreflang;
  document.documentElement.dir = loc.dir;
  document.title = config.title;

  setMetaTag('name', 'description', config.description);
  setMetaTag('property', 'og:type', config.ogType || 'website');
  setMetaTag('property', 'og:site_name', SITE_NAME);
  setMetaTag('property', 'og:title', config.title);
  setMetaTag('property', 'og:description', config.description);
  setMetaTag('property', 'og:locale', ogLocale);
  setMetaTag('property', 'og:image', imageUrl);
  setMetaTag('property', 'og:image:url', imageUrl);
  setMetaTag('property', 'og:image:secure_url', imageUrl);
  setMetaTag('property', 'og:image:type', 'image/jpeg');
  setMetaTag('property', 'og:image:width', '1200');
  setMetaTag('property', 'og:image:height', '630');
  setMetaTag('property', 'og:image:alt', imageAlt);
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', config.title);
  setMetaTag('name', 'twitter:description', config.description);
  setMetaTag('name', 'twitter:image', imageUrl);
  setMetaTag('name', 'twitter:image:alt', imageAlt);

  removeElements('link[rel="canonical"]');
  removeElements('link[rel="alternate"][hreflang]');
  removeElements('meta[property="og:locale:alternate"]');
  removeElements('script[data-travel-schema="true"]');

  if (config.noindex) {
    removeElements('meta[property="og:url"]');
    removeElements('meta[name="twitter:url"]');
    setMetaTag('name', 'robots', 'noindex, nofollow');
    return;
  }

  setMetaTag('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1');

  const canonicalUrl = normalizeCanonical(config.locale, config.subpath);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('name', 'twitter:url', canonicalUrl);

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

    if (item.code !== config.locale) {
      const altOg = document.createElement('meta');
      altOg.setAttribute('property', 'og:locale:alternate');
      altOg.setAttribute('content', OG_LOCALE_MAP[item.code]);
      document.head.appendChild(altOg);
    }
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
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icon-512.png`,
        width: 512,
        height: 512,
      },
      email: CONTACT_EMAIL,
      description: 'Global monthly travel climate, rainfall, crowd, and budget planner across 150 destinations.',
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'editorial support',
        email: CONTACT_EMAIL,
        url: `${SITE_URL}/${config.locale}/contact/`,
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/en/`,
      inLanguage: loc.hreflang,
      publisher: { '@id': `${SITE_URL}/#organization` },
      description: 'Compare 12-month weather, rainfall, sea warmth, crowd indexes, and daily travel budgets across 150 destinations.',
    },
  ];

  if (config.articleHeadline) {
    graph.push({
      '@type': 'Article',
      headline: config.articleHeadline,
      description: config.description,
      image: [imageUrl],
      datePublished: LAST_VERIFIED_DATE,
      dateModified: modifiedDate,
      inLanguage: loc.hreflang,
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
