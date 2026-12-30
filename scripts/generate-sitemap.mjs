import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://www.bestmonthtovisit.net';
const LOCALES = ['en', 'hi', 'es', 'fr', 'de', 'ja', 'ar', 'ur', 'pt', 'ru', 'it', 'zh'];
const REGIONS = ['asia', 'europe', 'americas', 'middle-east', 'africa', 'oceania'];
const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];
const COLLECTIONS = [
  'beach-destinations',
  'warm-winter-escapes',
  'budget-friendly-destinations',
  'cherry-blossom-and-spring',
  'autumn-foliage-and-culture',
  'avoid-crowds-shoulder-season',
];
const STATIC_PAGES = ['about', 'methodology', 'editorial-policy', 'contact', 'privacy-policy', 'terms'];
const LAST_MOD = new Date().toISOString().slice(0, 10);

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildUrl(locale, subpath) {
  const clean = subpath.replace(/^\/+|\/+$/g, '');
  if (!clean) return `${SITE_URL}/${locale}/`;
  return `${SITE_URL}/${locale}/${clean}/`;
}

function loadAllDestinations() {
  const regionsDir = path.resolve(process.cwd(), 'src/data/regions');
  if (fs.existsSync(regionsDir)) {
    const merged = [];
    for (const r of REGIONS) {
      const file = path.join(regionsDir, `${r}.json`);
      if (fs.existsSync(file)) {
        const items = JSON.parse(fs.readFileSync(file, 'utf8'));
        merged.push(...items);
      }
    }
    if (merged.length > 0) return merged;
  }
  return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/data/destinations.json'), 'utf8'));
}

function generateSitemapIndex() {
  const destinations = loadAllDestinations();

  const colPath = path.resolve(process.cwd(), 'src/data/collections.ts');
  const colText = fs.readFileSync(colPath, 'utf8');
  const compareBlock = colText.slice(colText.indexOf('COMPARE_PRESETS'), colText.indexOf('CURATED_COLLECTIONS'));
  const compareSlugs = [...compareBlock.matchAll(/slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]);

  const routes = [
    '',
    ...destinations.map((d) => `best-time-to-visit/${d.slug}`),
    ...destinations.flatMap((d) => MONTHS.map((m) => `best-time-to-visit/${d.slug}/${m}`)),
    ...MONTHS.map((m) => `where-to-go-in/${m}`),
    ...compareSlugs.map((s) => `compare/${s}`),
    'best-for',
    ...COLLECTIONS.map((c) => `best-for/${c}`),
    ...REGIONS.map((r) => `region/${r}`),
    ...STATIC_PAGES,
  ];

  const sitemapsDir = path.resolve(process.cwd(), 'public/sitemaps');
  fs.mkdirSync(sitemapsDir, { recursive: true });

  const globalSeen = new Set();
  const indexEntries = [];
  let totalUrls = 0;

  for (const locale of LOCALES) {
    const lines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ];

    let localeCount = 0;
    for (const subpath of routes) {
      const priority =
        subpath === ''
          ? '1.0'
          : subpath.startsWith('where-to-go-in/') || subpath === 'best-for'
          ? '0.9'
          : subpath.split('/').length === 2 && subpath.startsWith('best-time-to-visit/')
          ? '0.9'
          : STATIC_PAGES.includes(subpath)
          ? '0.4'
          : '0.7';
      const changefreq = subpath === '' || subpath.startsWith('where-to-go-in/') ? 'weekly' : 'monthly';

      const locUrl = buildUrl(locale, subpath);
      if (globalSeen.has(locUrl)) {
        throw new Error(`Duplicate canonical URL detected across sitemaps: ${locUrl}`);
      }
      globalSeen.add(locUrl);
      localeCount++;
      totalUrls++;

      lines.push('  <url>');
      lines.push(`    <loc>${escapeXml(locUrl)}</loc>`);
      lines.push(`    <lastmod>${LAST_MOD}</lastmod>`);
      lines.push(`    <changefreq>${changefreq}</changefreq>`);
      lines.push(`    <priority>${priority}</priority>`);

      for (const alt of LOCALES) {
        lines.push(
          `    <xhtml:link rel="alternate" hreflang="${alt}" href="${escapeXml(buildUrl(alt, subpath))}" />`
        );
      }
      lines.push(
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(buildUrl('en', subpath))}" />`
      );
      lines.push('  </url>');
    }

    lines.push('</urlset>');

    if (localeCount > 50000) {
      throw new Error(`Locale sitemap sitemap-${locale}.xml exceeded Google's 50,000-URL limit (${localeCount}).`);
    }

    const childFile = path.join(sitemapsDir, `sitemap-${locale}.xml`);
    fs.writeFileSync(childFile, `${lines.join('\n')}\n`, 'utf8');
    indexEntries.push({
      loc: `${SITE_URL}/sitemaps/sitemap-${locale}.xml`,
      lastmod: LAST_MOD,
      count: localeCount,
    });
  }

  // Write root sitemap index
  const indexLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...indexEntries.flatMap((entry) => [
      '  <sitemap>',
      `    <loc>${escapeXml(entry.loc)}</loc>`,
      `    <lastmod>${entry.lastmod}</lastmod>`,
      '  </sitemap>',
    ]),
    '</sitemapindex>',
  ];

  const indexPath = path.resolve(process.cwd(), 'public/sitemap.xml');
  fs.writeFileSync(indexPath, `${indexLines.join('\n')}\n`, 'utf8');

  console.log(
    `Generated sitemap index public/sitemap.xml (${indexEntries.length} locale sitemaps in public/sitemaps/).`
  );
  console.log(
    `Total: ${routes.length} routes x ${LOCALES.length} locales = ${totalUrls} unique canonical URLs (${destinations.length} destinations, ${compareSlugs.length} compare presets, ${1 + COLLECTIONS.length + REGIONS.length} hubs).`
  );
}

generateSitemapIndex();
