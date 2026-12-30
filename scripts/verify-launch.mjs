import fs from 'node:fs';
import path from 'node:path';

const SITE_ORIGIN = 'https://www.bestmonthtovisit.net';
const SITEMAP_URL = `${SITE_ORIGIN}/sitemap.xml`;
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

function main() {
  // 1. Verify public/sitemap.xml
  const sitemapXml = readText('public/sitemap.xml');
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const uniqueLocs = new Set(locs);
  const localeRegex = new RegExp(`^https://www\\.bestmonthtovisit\\.net/(${EXPECTED_LOCALES.join('|')})/(?:.*/)?$`);

  const badLocs = locs.filter((u) => !localeRegex.test(u) || u.includes('?'));
  check(
    'sitemap.xml canonical URLs & trailing slashes',
    locs.length > 0 && badLocs.length === 0,
    badLocs.length === 0 ? `${locs.length} valid canonicals` : `${badLocs.length} invalid (e.g. ${badLocs[0]})`
  );
  check(
    'sitemap.xml zero duplicate <loc> entries',
    locs.length === uniqueLocs.size && locs.length > 0,
    `${uniqueLocs.size} unique of ${locs.length} total`
  );

  const xDefaultMatches = [...sitemapXml.matchAll(/hreflang="x-default" href="([^"]+)"/g)].map((m) => m[1]);
  const allHreflangLinks = (sitemapXml.match(/<xhtml:link /g) || []).length;
  const xDefOk =
    xDefaultMatches.length === locs.length &&
    xDefaultMatches.every((u) => u.startsWith(`${SITE_ORIGIN}/en/`) && u.endsWith('/'));
  check(
    'sitemap.xml complete 13-link hreflang clusters',
    xDefOk && allHreflangLinks === locs.length * (EXPECTED_LOCALES.length + 1),
    `${allHreflangLinks} links (${xDefaultMatches.length} x-default -> /en/)`
  );

  // 2. Verify public/robots.txt
  const robotsTxt = readText('public/robots.txt');
  const sitemapLineOk = robotsTxt
    .split(/\r?\n/)
    .some((line) => line.trim() === `Sitemap: ${SITEMAP_URL}`);
  check(
    'public/robots.txt exact sitemap URL',
    sitemapLineOk,
    sitemapLineOk ? `Sitemap: ${SITEMAP_URL}` : `Expected exact line "Sitemap: ${SITEMAP_URL}"`
  );

  // 3. Verify public/ads.txt
  const adsTxt = readText('public/ads.txt');
  const adsOk = adsTxt.includes(EXPECTED_ADS_PUB);
  check(
    'public/ads.txt AdSense publisher ID',
    adsOk,
    adsOk ? `Contains ${EXPECTED_ADS_PUB}` : `Missing ${EXPECTED_ADS_PUB}`
  );

  // 4. Verify vercel.json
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
    hasSingleHopRedirect ? `301 -> ${SITE_ORIGIN}/:path*` : 'Missing or misconfigured non-www -> www redirect'
  );

  const rewriteSrc = vercel.rewrites?.[0]?.source || '';
  const excludesOk =
    rewriteSrc.includes('robots') && rewriteSrc.includes('sitemap') && rewriteSrc.includes('ads');
  check(
    'vercel.json SPA rewrite exclusions',
    excludesOk,
    excludesOk ? 'Excludes robots.txt, sitemap.xml, ads.txt' : `Unexpected rewrite source: ${rewriteSrc}`
  );

  for (const p of passes) {
    console.log(`PASS | ${p.label} | ${p.detail}`);
  }
  for (const e of errors) {
    console.error(`FAIL | ${e.label} | ${e.detail}`);
  }

  if (errors.length > 0) {
    process.exitCode = 1;
    console.error(`\nLaunch verification failed with ${errors.length} error(s).`);
    return;
  }

  console.log(`\nLaunch verification passed (${passes.length}/${passes.length} checks).`);
}

main();
