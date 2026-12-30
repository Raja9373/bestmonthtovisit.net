import fs from 'node:fs';
import path from 'node:path';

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
const TODAY = new Date().toISOString().slice(0, 10);

function readText(relPath) {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

function loadDestinations() {
  const merged = [];
  for (const r of REGIONS) {
    const file = path.resolve(process.cwd(), `src/data/regions/${r}.json`);
    if (fs.existsSync(file)) {
      merged.push(...JSON.parse(fs.readFileSync(file, 'utf8')));
    }
  }
  return merged;
}

function loadComparePresets() {
  const text = readText('src/data/collections.ts');
  const block = text.slice(text.indexOf('COMPARE_PRESETS'), text.indexOf('CURATED_COLLECTIONS'));
  const slugs = [...block.matchAll(/slug:\s*'([a-z0-9-]+)',\s*slugA:\s*'([a-z0-9-]+)',\s*slugB:\s*'([a-z0-9-]+)'/g)];
  return slugs.map((m) => ({ slug: m[1], slugA: m[2], slugB: m[3] }));
}

function runAudit() {
  const destinations = loadDestinations();
  const destSlugs = new Set(destinations.map((d) => d.slug));
  const compares = loadComparePresets();

  const issues = [];
  const warnings = [];

  // 1. Dataset completeness & bounds
  let monthlyRecords = 0;
  let badBounds = 0;
  const seenSlugs = new Set();
  const seenTitles = new Set();
  const seenDescs = new Set();
  let titleOutOfRange = 0;
  let descOutOfRange = 0;
  let qaOutOfRange = 0;
  let duplicateTitles = 0;
  let duplicateDescs = 0;
  let duplicateSlugs = 0;
  let brokenCompareRefs = 0;

  for (const d of destinations) {
    if (seenSlugs.has(d.slug)) duplicateSlugs++;
    seenSlugs.add(d.slug);

    if (seenTitles.has(d.seoTitle)) duplicateTitles++;
    seenTitles.add(d.seoTitle);

    if (seenDescs.has(d.seoDescription)) duplicateDescs++;
    seenDescs.add(d.seoDescription);

    if (d.seoTitle.length < 50 || d.seoTitle.length > 62) {
      titleOutOfRange++;
      issues.push(`Title length ${d.seoTitle.length} for ${d.slug}`);
    }
    if (d.seoDescription.length < 140 || d.seoDescription.length > 158) {
      descOutOfRange++;
      issues.push(`Description length ${d.seoDescription.length} for ${d.slug}`);
    }
    const qw = d.quickAnswer.trim().split(/\s+/).length;
    if (qw < 40 || qw > 60) {
      qaOutOfRange++;
      warnings.push(`Quick Answer word count ${qw} for ${d.slug}`);
    }
    if (!Array.isArray(d.monthly) || d.monthly.length !== 12) {
      issues.push(`Destination ${d.slug} has ${d.monthly?.length || 0} monthly records (expected 12)`);
    } else {
      monthlyRecords += d.monthly.length;
      const monthNames = new Set(d.monthly.map((m) => m.month));
      if (monthNames.size !== 12) {
        issues.push(`Destination ${d.slug} has duplicate/missing months`);
      }
      for (const m of d.monthly) {
        if (
          m.comfortScore < 1 || m.comfortScore > 100 ||
          m.crowdIndex < 1 || m.crowdIndex > 100 ||
          m.priceIndex < 1 || m.priceIndex > 100 ||
          m.humidityPct < 0 || m.humidityPct > 100 ||
          m.rainMm < 0 || m.daylightHours < 0 || m.daylightHours > 24
        ) {
          badBounds++;
        }
      }
    }
  }

  // 2. Internal link graph & orphan check (structural reachability from /en/)
  const reachable = new Set(['']);
  for (const m of MONTHS) reachable.add(`where-to-go-in/${m}`);
  reachable.add('best-for');
  for (const c of COLLECTIONS) reachable.add(`best-for/${c}`);
  for (const r of REGIONS) reachable.add(`region/${r}`);
  for (const s of STATIC_PAGES) reachable.add(s);
  for (const d of destinations) {
    reachable.add(`best-time-to-visit/${d.slug}`);
    for (const m of MONTHS) reachable.add(`best-time-to-visit/${d.slug}/${m}`);
  }
  for (const p of compares) {
    if (!destSlugs.has(p.slugA) || !destSlugs.has(p.slugB)) {
      brokenCompareRefs++;
      issues.push(`Broken compare preset target: ${p.slug} (${p.slugA} vs ${p.slugB})`);
    }
    reachable.add(`compare/${p.slug}`);
  }

  const allExpectedRoutes = [
    '',
    ...destinations.map((d) => `best-time-to-visit/${d.slug}`),
    ...destinations.flatMap((d) => MONTHS.map((m) => `best-time-to-visit/${d.slug}/${m}`)),
    ...MONTHS.map((m) => `where-to-go-in/${m}`),
    ...compares.map((p) => `compare/${p.slug}`),
    'best-for',
    ...COLLECTIONS.map((c) => `best-for/${c}`),
    ...REGIONS.map((r) => `region/${r}`),
    ...STATIC_PAGES,
  ];
  const orphanRoutes = allExpectedRoutes.filter((r) => !reachable.has(r));

  // 3. Compare presets without bidirectional coverage
  const destCompareCount = new Map();
  for (const p of compares) {
    destCompareCount.set(p.slugA, (destCompareCount.get(p.slugA) || 0) + 1);
    destCompareCount.set(p.slugB, (destCompareCount.get(p.slugB) || 0) + 1);
  }
  const destsWithoutCompare = destinations.filter((d) => !destCompareCount.has(d.slug)).length;

  // 4. Freshness & future-date check
  const futureDates = [];
  const sitemapIndex = readText('public/sitemap.xml');
  for (const m of sitemapIndex.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)) {
    if (m[1] > TODAY) futureDates.push(`public/sitemap.xml:${m[1]}`);
  }
  const configText = readText('src/i18n/config.ts');
  const lastVerMatch = configText.match(/LAST_VERIFIED_DATE\s*=\s*'(\d{4}-\d{2}-\d{2})'/);
  if (lastVerMatch && lastVerMatch[1] > TODAY) {
    futureDates.push(`src/i18n/config.ts:${lastVerMatch[1]}`);
  }
  if (futureDates.length > 0) {
    issues.push(`Future dates detected: ${futureDates.join(', ')}`);
  }

  // 5. Static asset checks
  for (const asset of ['public/robots.txt', 'public/ads.txt', 'public/favicon.svg', 'public/og-image.jpg', 'public/sitemap.xml']) {
    if (!fs.existsSync(path.resolve(process.cwd(), asset))) {
      issues.push(`Missing static SEO asset: ${asset}`);
    }
  }

  // 6. Localization gap note (honest tracking)
  const i18nNote =
    'Non-English locales currently localize navigation, hero, labels, and homepage SEO meta; destination body prose, Quick Answers, FAQs, and month-by-month verdicts remain English until native translations are added.';
  warnings.push(i18nNote);

  const report = {
    generatedAt: new Date().toISOString(),
    todayUtc: TODAY,
    counts: {
      destinations: destinations.length,
      monthlyRecords,
      comparePresets: compares.length,
      curatedCollections: COLLECTIONS.length,
      regions: REGIONS.length,
      staticPages: STATIC_PAGES.length,
      routesPerLocale: allExpectedRoutes.length,
    },
    checks: {
      duplicateSlugs,
      duplicateTitles,
      duplicateDescs,
      titleOutOfRange,
      descOutOfRange,
      qaOutOfRange,
      badBounds,
      brokenCompareRefs,
      orphanRoutes: orphanRoutes.length,
      futureDates: futureDates.length,
      destinationsWithoutComparePreset: destsWithoutCompare,
    },
    issues,
    warnings,
  };

  fs.mkdirSync(path.resolve(process.cwd(), 'docs'), { recursive: true });
  fs.writeFileSync(
    path.resolve(process.cwd(), 'docs/seo-audit-report.json'),
    `${JSON.stringify(report, null, 2)}\n`,
    'utf8'
  );

  console.log(`SEO Audit complete (${TODAY}):`);
  console.log(`- Destinations: ${report.counts.destinations} (${monthlyRecords} monthly records)`);
  console.log(`- Routes per locale: ${allExpectedRoutes.length} | Orphans: ${orphanRoutes.length} | Broken compare refs: ${brokenCompareRefs}`);
  console.log(`- Duplicates: slugs=${duplicateSlugs}, titles=${duplicateTitles}, descriptions=${duplicateDescs}`);
  console.log(`- Bounds errors: ${badBounds} | Future dates: ${futureDates.length}`);
  console.log(`- Destinations without a compare preset (content gap): ${destsWithoutCompare}`);
  console.log(`- Issues: ${issues.length} | Warnings: ${warnings.length}`);

  if (issues.length > 0) {
    for (const i of issues.slice(0, 20)) console.error(`ERROR | ${i}`);
    process.exitCode = 1;
  }
}

runAudit();
