import fs from 'node:fs';
import path from 'node:path';

const HOST = 'www.bestmonthtovisit.net';
const ORIGIN = `https://${HOST}`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH_SIZE = 100;
const BATCH_DELAY_MS = 1000;

const LOCALES = ['en', 'hi', 'es', 'fr', 'de', 'ja', 'ar', 'ur', 'pt', 'ru', 'it', 'zh'];
const TOP_COMPARE_LOCALES = ['en', 'es', 'hi', 'fr', 'de', 'pt', 'ar', 'ja', 'ur', 'ru', 'it', 'zh'];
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

const isDryRun = process.argv.includes('--dry-run');

function readSitemapUrls() {
  const sitemapPath = path.resolve(process.cwd(), 'public/sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    throw new Error(`Missing sitemap at ${sitemapPath}. Run node scripts/generate-sitemap.mjs first.`);
  }
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  const urls = [];
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const raw = match[1]
      .replaceAll('&amp;', '&')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&quot;', '"')
      .replaceAll('&apos;', "'")
      .trim();
    if (!raw.startsWith(`${ORIGIN}/`) || !raw.endsWith('/')) {
      throw new Error(`Invalid non-canonical URL in sitemap: ${raw}`);
    }
    urls.push(raw);
  }
  return new Set(urls);
}

function buildPriorityQueue(sitemapSet) {
  const seen = new Set();
  const buckets = {
    homepages: [],
    monthHubs: [],
    comparisons: [],
    pillars: [],
    trust: [],
  };

  const add = (bucket, url) => {
    if (!sitemapSet.has(url) || seen.has(url)) return;
    seen.add(url);
    buckets[bucket].push(url);
  };

  // 1. All 12 locale homepages (/{lang}/)
  for (const lang of LOCALES) {
    add('homepages', `${ORIGIN}/${lang}/`);
  }

  // 2. Current month + next 2 months Global Month Hubs (/{lang}/where-to-go-in/{month}/)
  const currentMonthIdx = new Date().getUTCMonth();
  const targetMonths = [0, 1, 2].map((offset) => MONTHS[(currentMonthIdx + offset) % 12]);
  for (const month of targetMonths) {
    for (const lang of LOCALES) {
      add('monthHubs', `${ORIGIN}/${lang}/where-to-go-in/${month}/`);
    }
  }

  // 3. All /compare/ preset pages (English first, then top locales)
  const comparePaths = new Set();
  for (const url of sitemapSet) {
    const match = url.match(/^https:\/\/www\.bestmonthtovisit\.net\/en\/(compare\/[^/]+\/)$/);
    if (match) comparePaths.add(match[1]);
  }
  for (const lang of TOP_COMPARE_LOCALES) {
    for (const subPath of [...comparePaths].sort()) {
      add('comparisons', `${ORIGIN}/${lang}/${subPath}`);
    }
  }

  // 4. All destination pillar pages (/en/best-time-to-visit/{slug}/)
  const enPillars = [...sitemapSet]
    .filter((url) => /^https:\/\/www\.bestmonthtovisit\.net\/en\/best-time-to-visit\/[^/]+\/$/.test(url))
    .sort();
  for (const url of enPillars) {
    add('pillars', url);
  }

  // 5. Curated /best-for/ and /region/ hub pages (/en/...)
  const enHubs = [...sitemapSet]
    .filter((url) => /^https:\/\/www\.bestmonthtovisit\.net\/en\/(best-for\/([^/]+\/)?|region\/[^/]+\/)$/.test(url))
    .sort();
  for (const url of enHubs) {
    add('trust', url);
  }

  // 6. Trust / methodology pages (/en/methodology/, /en/about/)
  add('trust', `${ORIGIN}/en/methodology/`);
  add('trust', `${ORIGIN}/en/about/`);

  const ordered = [
    ...buckets.homepages,
    ...buckets.monthHubs,
    ...buckets.comparisons,
    ...buckets.pillars,
    ...buckets.trust,
  ];

  return { ordered, buckets, targetMonths };
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function submitBatch(key, keyLocation, urlList, batchNumber, totalBatches) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key,
      keyLocation,
      urlList,
    }),
  });

  if (res.status === 200 || res.status === 202) {
    console.log(
      `[IndexNow] Batch ${batchNumber}/${totalBatches} accepted (HTTP ${res.status}) — ${urlList.length} URLs.`,
    );
    return;
  }

  if (res.status === 429) {
    const retryAfter = res.headers.get('retry-after');
    throw new Error(
      `IndexNow rate limit hit (HTTP 429) on batch ${batchNumber}/${totalBatches}${retryAfter ? ` (retry-after: ${retryAfter}s)` : ''}.`,
    );
  }

  const body = await res.text().catch(() => '');
  throw new Error(
    `IndexNow batch ${batchNumber}/${totalBatches} failed with HTTP ${res.status}: ${body.slice(0, 200)}`,
  );
}

async function main() {
  const sitemapSet = readSitemapUrls();
  const { ordered, buckets, targetMonths } = buildPriorityQueue(sitemapSet);
  const batches = chunk(ordered, BATCH_SIZE);

  console.log(
    `[IndexNow] Priority queue ready: ${ordered.length} canonical URLs in ${batches.length} batch(es) ` +
      `(home=${buckets.homepages.length}, monthHubs[${targetMonths.join(',')}]` +
      `=${buckets.monthHubs.length}, compare=${buckets.comparisons.length}, ` +
      `pillars=${buckets.pillars.length}, trust=${buckets.trust.length}).`,
  );

  if (isDryRun) {
    console.log('[IndexNow] Dry run enabled — sample URLs:');
    ordered.slice(0, 5).forEach((u) => console.log(`  - ${u}`));
    console.log('  ...');
    ordered.slice(-3).forEach((u) => console.log(`  - ${u}`));
    return;
  }

  const key = (process.env.INDEXNOW_KEY || '').trim();
  if (!key) {
    console.log('[IndexNow] INDEXNOW_KEY is not set; skipping IndexNow submission gracefully.');
    return;
  }

  const keyFilePath = path.resolve(process.cwd(), 'public', `${key}.txt`);
  if (!fs.existsSync(keyFilePath)) {
    console.log(
      `[IndexNow] Verification file public/${key}.txt not found; skipping submission until key file is deployed.`,
    );
    return;
  }

  const keyFileContent = fs.readFileSync(keyFilePath, 'utf-8').trim();
  if (keyFileContent !== key) {
    console.log(
      `[IndexNow] Verification file public/${key}.txt content does not match INDEXNOW_KEY; skipping submission.`,
    );
    return;
  }

  const keyLocation = `${ORIGIN}/${key}.txt`;
  for (let i = 0; i < batches.length; i++) {
    await submitBatch(key, keyLocation, batches[i], i + 1, batches.length);
    if (i < batches.length - 1) {
      await sleep(BATCH_DELAY_MS);
    }
  }

  console.log(`[IndexNow] Finished submitting ${ordered.length} prioritized URLs.`);
}

main().catch((err) => {
  console.error(`[IndexNow] Error: ${err.message}`);
  process.exit(1);
});
