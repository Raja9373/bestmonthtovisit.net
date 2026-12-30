import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://www.bestmonthtovisit.net';
const LOCALES = ['en', 'hi', 'es', 'fr', 'de', 'ja', 'ar', 'ur', 'pt', 'ru', 'it', 'zh'];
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
const REGIONS = ['asia', 'europe', 'americas', 'middle-east', 'africa', 'oceania'];
const STATIC_PAGES = ['about', 'methodology', 'contact', 'privacy-policy', 'terms'];
const LAST_MOD = '2027-01-01';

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

function generateSitemap() {
  const destPath = path.resolve(process.cwd(), 'src/data/destinations.json');
  const destinations = JSON.parse(fs.readFileSync(destPath, 'utf8'));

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

  const seen = new Set();
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];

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

    for (const locale of LOCALES) {
      const locUrl = buildUrl(locale, subpath);
      if (seen.has(locUrl)) {
        throw new Error(`Duplicate sitemap URL: ${locUrl}`);
      }
      seen.add(locUrl);

      lines.push('  <url>');
      lines.push(`    <loc>${escapeXml(locUrl)}</loc>`);
      lines.push(`    <lastmod>${LAST_MOD}</lastmod>`);
      lines.push(`    <changefreq>${changefreq}</changefreq>`);
      lines.push(`    <priority>${priority}</priority>`);
      for (const alt of LOCALES) {
        lines.push(`    <xhtml:link rel="alternate" hreflang="${alt}" href="${escapeXml(buildUrl(alt, subpath))}" />`);
      }
      lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(buildUrl('en', subpath))}" />`);
      lines.push('  </url>');
    }
  }

  lines.push('</urlset>');

  const outPath = path.resolve(process.cwd(), 'public/sitemap.xml');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${lines.join('\n')}\n`, 'utf8');

  console.log(
    `Generated public/sitemap.xml: ${routes.length} routes x ${LOCALES.length} locales = ${seen.size} unique canonical URLs (${destinations.length} destinations, ${compareSlugs.length} compare presets, ${1 + COLLECTIONS.length + REGIONS.length} hubs).`
  );
}

generateSitemap();
