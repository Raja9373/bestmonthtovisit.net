import fs from 'node:fs';
import path from 'node:path';

const SITE_ORIGIN = 'https://www.bestmonthtovisit.net';
const SITEMAP_INDEX_URL = `${SITE_ORIGIN}/sitemap.xml`;
const EXPECTED_LOCALES = ['en', 'hi', 'es', 'fr', 'de', 'ja', 'ar', 'ur', 'pt', 'ru', 'it', 'zh'];
const EXPECTED_ADS_PUB = 'pub-9048615701580913';

const errors = [];
const passes = [];

function check(label, condition, detail) {
  if (condition) {
    passes.push({ label, detail });
  } else {
    errors.push({ label, detail });
  }
}

function readText(relPath) {
  const abs = path.resolve(process.cwd(), relPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Required file missing: ${relPath}`);
  }
  return fs.readFileSync(abs, 'utf8');
}

function isBalancedXml(xml, rootTag) {
  const trimmed = xml.trim();
  return (
    trimmed.startsWith('<?xml version="1.0" encoding="UTF-8"?>') &&
    trimmed.includes(`<${rootTag} `) &&
    trimmed.endsWith(`</${rootTag}>`)
  );
}

function main() {
  // 1. Validate sitemap index at public/sitemap.xml
  const indexXml = readText('public/sitemap.xml');
  const indexValid = isBalancedXml(indexXml, 'sitemapindex');
  const childSitemapUrls = [...indexXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  check(
    'public/sitemap.xml valid <sitemapindex>',
    indexValid && childSitemapUrls.length === EXPECTED_LOCALES.length,
    `${childSitemapUrls.length} child locale sitemaps referenced`
  );

  // 2. Validate every per-locale sitemap in public/sitemaps/*.xml
  const globalSeen = new Set();
  let totalLocs = 0;
  let totalLinks = 0;
  let totalXDefault = 0;
  let badUrls = 0;
  let badFiles = 0;
  let overLimit = 0;

  for (const childUrl of childSitemapUrls) {
    const match = childUrl.match(/^https:\/\/www\.bestmonthtovisit\.net\/sitemaps\/(sitemap-[a-z]{2}\.xml)$/);
    if (!match) {
      badFiles++;
      continue;
    }
    const relPath = `public/sitemaps/${match[1]}`;
    const childXml = readText(relPath);
    if (!isBalancedXml(childXml, 'urlset')) {
      badFiles++;
      continue;
    }

    const localeCode = match[1].replace('sitemap-', '').replace('.xml', '');
    const locs = [...childXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
    if (locs.length > 50000 || locs.length === 0) {
      overLimit++;
    }

    const expectedPrefix = `${SITE_ORIGIN}/${localeCode}/`;
    for (const u of locs) {
      totalLocs++;
      if (!u.startsWith(expectedPrefix) || !u.endsWith('/') || u.includes('?')) {
        badUrls++;
      }
      globalSeen.add(u);
    }

    const links = (childXml.match(/<xhtml:link /g) || []).length;
    totalLinks += links;

    const xDefs = [...childXml.matchAll(/hreflang="x-default" href="([^"]+)"/g)].map((m) => m[1]);
    totalXDefault += xDefs.length;
    if (
      xDefs.length !== locs.length ||
      !xDefs.every((u) => u.startsWith(`${SITE_ORIGIN}/en/`) && u.endsWith('/'))
    ) {
      badFiles++;
    }
  }

  check(
    'public/sitemaps/*.xml structure & 50k URL cap',
    badFiles === 0 && overLimit === 0 && totalLocs > 0,
    `${childSitemapUrls.length} valid XML files, max ${Math.round(totalLocs / EXPECTED_LOCALES.length)} URLs/file`
  );
  check(
    'Canonical URLs & trailing slashes across all sitemaps',
    badUrls === 0 && totalLocs > 0,
    badUrls === 0 ? `${totalLocs} valid canonicals` : `${badUrls} invalid URLs`
  );
  check(
    'Zero duplicate <loc> entries globally',
    globalSeen.size === totalLocs && totalLocs > 0,
    `${globalSeen.size} unique of ${totalLocs} total`
  );
  check(
    'Complete 13-link hreflang clusters (x-default -> /en/)',
    totalLinks === totalLocs * (EXPECTED_LOCALES.length + 1) && totalXDefault === totalLocs,
    `${totalLinks} links (${totalXDefault} x-default -> /en/)`
  );

  // 3. Verify public/robots.txt
  const robotsTxt = readText('public/robots.txt');
  const sitemapLineOk = robotsTxt
    .split(/\r?\n/)
    .some((line) => line.trim() === `Sitemap: ${SITEMAP_INDEX_URL}`);
  check(
    'public/robots.txt exact sitemap index URL',
    sitemapLineOk,
    sitemapLineOk ? `Sitemap: ${SITEMAP_INDEX_URL}` : `Expected "Sitemap: ${SITEMAP_INDEX_URL}"`
  );

  // 4. Verify public/ads.txt
  const adsTxt = readText('public/ads.txt');
  const adsOk = adsTxt.includes(EXPECTED_ADS_PUB);
  check(
    'public/ads.txt AdSense publisher ID',
    adsOk,
    adsOk ? `Contains ${EXPECTED_ADS_PUB}` : `Missing ${EXPECTED_ADS_PUB}`
  );

  // 4b. Verify static social/icon assets & no future lastmod
  const todayUtc = new Date().toISOString().slice(0, 10);
  const lastMods = [...indexXml.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)].map((m) => m[1]);
  const futureCount = lastMods.filter((d) => d > todayUtc).length;
  check(
    'Sitemap lastmod dates are not in the future',
    futureCount === 0 && lastMods.length > 0,
    futureCount === 0 ? `All ${lastMods.length} <= ${todayUtc}` : `${futureCount} future dates found`
  );

  const hasIconsAndOg =
    fs.existsSync(path.resolve(process.cwd(), 'public/favicon.svg')) &&
    fs.existsSync(path.resolve(process.cwd(), 'public/og-image.jpg'));
  check(
    'Static favicon.svg & og-image.jpg present',
    hasIconsAndOg,
    hasIconsAndOg ? 'Present in public/' : 'Missing favicon.svg or og-image.jpg'
  );

  // 5. Verify vercel.json
  const vercel = JSON.parse(readText('vercel.json'));
  check(
    'vercel.json trailingSlash: true & no cleanUrls',
    vercel.trailingSlash === true && !('cleanUrls' in vercel),
    `trailingSlash=${String(vercel.trailingSlash)}, cleanUrls=${String('cleanUrls' in vercel)}`
  );

  const hasSingleHopRedirect =
    Array.isArray(vercel.redirects) &&
    vercel.redirects.some(
      (r) =>
        r.permanent === true &&
        r.source === '/:path*' &&
        r.destination === `${SITE_ORIGIN}/:path*` &&
        Array.isArray(r.has) &&
        r.has.some((h) => h.type === 'host' && h.value === 'bestmonthtovisit.net')
    );
  check(
    'vercel.json single-hop 301 non-www -> www redirect',
    hasSingleHopRedirect,
    hasSingleHopRedirect ? `301 -> ${SITE_ORIGIN}/:path*` : 'Missing redirect'
  );

  const rewriteSrc = vercel.rewrites?.[0]?.source || '';
  const excludesOk =
    rewriteSrc.includes('robots') &&
    rewriteSrc.includes('sitemap') &&
    rewriteSrc.includes('sitemaps/') &&
    rewriteSrc.includes('ads');
  check(
    'vercel.json SPA rewrite exclusions (incl. sitemaps/)',
    excludesOk,
    excludesOk ? 'Excludes robots.txt, sitemap.xml, sitemaps/*, ads.txt' : `Unexpected rewrite: ${rewriteSrc}`
  );

  for (const p of passes) console.log(`PASS | ${p.label} | ${p.detail}`);
  for (const e of errors) console.error(`FAIL | ${e.label} | ${e.detail}`);

  if (errors.length > 0) {
    process.exitCode = 1;
    console.error(`\nLaunch verification failed with ${errors.length} error(s).`);
    return;
  }
  console.log(`\nLaunch verification passed (${passes.length}/${passes.length} checks).`);
}

main();
