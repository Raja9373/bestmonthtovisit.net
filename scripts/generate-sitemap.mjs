import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://www.bestmonthtovisit.net';
const LOCALES = ['en', 'hi', 'es', 'fr', 'de', 'ja', 'ar', 'ur', 'pt', 'ru', 'it', 'zh'];
const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];
const STATIC_PAGES = ['about', 'methodology', 'contact', 'privacy-policy', 'terms'];
const COLLECTION_SLUGS = [
  'beach-destinations',
  'warm-winter-escapes',
  'budget-friendly-destinations',
  'cherry-blossom-and-spring',
  'autumn-foliage-and-culture',
  'avoid-crowds-shoulder-season',
];
const REGION_SLUGS = ['asia', 'europe', 'americas', 'middle-east', 'africa', 'oceania'];
const FEATURED_COMPARISONS = [
  'bali-vs-bangkok',
  'dubai-vs-singapore',
  'tokyo-vs-kyoto',
  'paris-vs-rome',
  'cancun-vs-maldives',
  'goa-vs-jaipur',
  'phuket-vs-bali',
  'tokyo-vs-seoul',
  'prague-vs-vienna',
  'santorini-vs-maldives',
  'lisbon-vs-barcelona',
  'cancun-vs-miami',
  'osaka-vs-kyoto',
  'amsterdam-vs-paris',
  'venice-vs-florence',
  'marrakech-vs-cairo',
  'krabi-vs-koh-samui',
  'udaipur-vs-jaipur',
  'amalfi-coast-vs-santorini',
  'budapest-vs-prague',
  'mauritius-vs-maldives',
  'bora-bora-vs-fiji',
  'banff-vs-swiss-alps',
  'abu-dhabi-vs-dubai',
  'seville-vs-madrid',
  'chicago-vs-new-york',
  'honolulu-vs-cancun',
  'cairns-vs-bali',
  'zanzibar-vs-seychelles',
  'stockholm-vs-copenhagen',
];

const dataPath = path.resolve(process.cwd(), 'src/data/destinations.json');
const destinations = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

// Deduplicate unlocalized routes cleanly
const seenPaths = new Set();
const unlocalizedRoutes = [];

function addRoute(routePath, priority, changefreq) {
  if (seenPaths.has(routePath)) return;
  seenPaths.add(routePath);
  unlocalizedRoutes.push({ path: routePath, priority, changefreq });
}

addRoute('', '1.0', 'weekly');
STATIC_PAGES.forEach((p) => addRoute(`${p}/`, '0.5', 'monthly'));
MONTHS.forEach((m) => addRoute(`where-to-go-in/${m}/`, '0.9', 'monthly'));
addRoute('best-for/', '0.9', 'monthly');
COLLECTION_SLUGS.forEach((s) => addRoute(`best-for/${s}/`, '0.9', 'monthly'));
REGION_SLUGS.forEach((r) => addRoute(`region/${r}/`, '0.9', 'monthly'));
FEATURED_COMPARISONS.forEach((pair) => addRoute(`compare/${pair}/`, '0.8', 'monthly'));

for (const dest of destinations) {
  addRoute(`best-time-to-visit/${dest.slug}/`, '0.9', 'monthly');
  for (const m of MONTHS) {
    addRoute(`best-time-to-visit/${dest.slug}/${m}/`, '0.7', 'monthly');
  }
}

const today = new Date().toISOString().slice(0, 10);

const xmlLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
];

const emittedUrls = new Set();

function escapeXml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

for (const route of unlocalizedRoutes) {
  const canonicalEn = `${SITE_URL}/en/${route.path}`;
  for (const locale of LOCALES) {
    const loc = `${SITE_URL}/${locale}/${route.path}`;
    if (emittedUrls.has(loc)) {
      throw new Error(`Duplicate canonical URL detected: ${loc}`);
    }
    emittedUrls.add(loc);
    xmlLines.push('  <url>');
    xmlLines.push(`    <loc>${escapeXml(loc)}</loc>`);
    xmlLines.push(`    <lastmod>${today}</lastmod>`);
    xmlLines.push(`    <changefreq>${route.changefreq}</changefreq>`);
    xmlLines.push(`    <priority>${route.priority}</priority>`);
    for (const alt of LOCALES) {
      xmlLines.push(
        `    <xhtml:link rel="alternate" hreflang="${alt}" href="${escapeXml(`${SITE_URL}/${alt}/${route.path}`)}" />`,
      );
    }
    xmlLines.push(
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(canonicalEn)}" />`,
    );
    xmlLines.push('  </url>');
  }
}

xmlLines.push('</urlset>');

const outPath = path.resolve(process.cwd(), 'public/sitemap.xml');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, xmlLines.join('\n') + '\n', 'utf-8');

console.log(
  `Generated public/sitemap.xml with ${emittedUrls.size} unique canonical URLs (${unlocalizedRoutes.length} routes x ${LOCALES.length} locales) for ${destinations.length} destinations.`,
);
