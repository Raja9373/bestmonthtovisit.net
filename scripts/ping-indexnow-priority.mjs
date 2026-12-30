import fs from 'node:fs';
import path from 'node:path';

const HOST = 'www.bestmonthtovisit.net';
const SITE_ORIGIN = `https://${HOST}`;
const SITEMAP_INDEX_PATH = path.resolve(process.cwd(), 'public/sitemap.xml');
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH_SIZE = 100;
const RATE_LIMIT_DELAY_MS = 1000;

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

function extractSitemapUrls() {
  if (!fs.existsSync(SITEMAP_INDEX_PATH)) {
    throw new Error(`Sitemap index not found at ${SITEMAP_INDEX_PATH}. Run "node scripts/generate-sitemap.mjs" first.`);
  }
  const indexXml = fs.readFileSync(SITEMAP_INDEX_PATH, 'utf8');
  const valid = new Set();

  if (indexXml.includes('<sitemapindex')) {
    const childUrls = [...indexXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
    for (const childUrl of childUrls) {
      const m = childUrl.match(/^https:\/\/www\.bestmonthtovisit\.net\/(sitemaps\/sitemap-[a-z]{2}\.xml)$/);
      if (!m) continue;
      const childPath = path.resolve(process.cwd(), 'public', m[1]);
      if (!fs.existsSync(childPath)) {
        throw new Error(`Referenced child sitemap missing: public/${m[1]}`);
      }
      const childXml = fs.readFileSync(childPath, 'utf8');
      for (const loc of childXml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
        const u = loc[1].trim();
        if (u.startsWith(`${SITE_ORIGIN}/`) && u.endsWith('/')) valid.add(u);
      }
    }
    return valid;
  }

  for (const loc of indexXml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const u = loc[1].trim();
    if (u.startsWith(`${SITE_ORIGIN}/`) && u.endsWith('/')) valid.add(u);
  }
  return valid;
}

function buildPriorityQueue(validUrls) {
  const queued = [];
  const seen = new Set();
  const add = (url) => {
    if (validUrls.has(url) && !seen.has(url)) {
      seen.add(url);
      queued.push(url);
    }
  };

  // 1. All 12 locale homepages (12)
  for (const lang of LOCALES) add(`${SITE_ORIGIN}/${lang}/`);

  // 2. Current month + next 2 months Global Month Hubs across 12 locales (36)
  const nowIdx = new Date().getUTCMonth();
  for (let offset = 0; offset < 3; offset++) {
    const month = MONTHS[(nowIdx + offset) % 12];
    for (const lang of LOCALES) {
      add(`${SITE_ORIGIN}/${lang}/where-to-go-in/${month}/`);
    }
  }

  // 3. All 40 /compare/ preset pages across 12 locales, English first (480)
  for (const url of validUrls) {
    if (url.startsWith(`${SITE_ORIGIN}/en/compare/`)) add(url);
  }
  for (const lang of LOCALES) {
    if (lang === 'en') continue;
    for (const url of validUrls) {
      if (url.startsWith(`${SITE_ORIGIN}/${lang}/compare/`)) add(url);
    }
  }

  // 4. All 150 English destination pillar pages (150)
  for (const url of validUrls) {
    const match = url.match(/^https:\/\/www\.bestmonthtovisit\.net\/en\/best-time-to-visit\/([a-z0-9-]+)\/$/);
    if (match) add(url);
  }

  // 5. All 13 English curated seasonal & regional hubs (13)
  add(`${SITE_ORIGIN}/en/best-for/`);
  for (const c of COLLECTIONS) add(`${SITE_ORIGIN}/en/best-for/${c}/`);
  for (const r of REGIONS) add(`${SITE_ORIGIN}/en/region/${r}/`);

  // 6. Trust/methodology pages (2)
  add(`${SITE_ORIGIN}/en/methodology/`);
  add(`${SITE_ORIGIN}/en/about/`);

  return queued;
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const validUrls = extractSitemapUrls();
  const priorityUrls = buildPriorityQueue(validUrls);

  if (process.argv.includes('--dry-run')) {
    console.log(`Dry run: ${priorityUrls.length} priority URLs ready from ${validUrls.size} indexed sitemap URLs.`);
    return;
  }

  const key = (process.env.INDEXNOW_KEY || '').trim();
  if (!key) {
    console.log(`IndexNow skipped (${priorityUrls.length} priority URLs queued): INDEXNOW_KEY environment variable is not set.`);
    return;
  }

  if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
    console.error('IndexNow aborted: INDEXNOW_KEY format is invalid.');
    process.exitCode = 1;
    return;
  }

  const keyFilePath = path.resolve(process.cwd(), 'public', `${key}.txt`);
  if (!fs.existsSync(keyFilePath)) {
    console.error(`IndexNow aborted: Missing verification file public/${key}.txt`);
    process.exitCode = 1;
    return;
  }
  if (fs.readFileSync(keyFilePath, 'utf8').trim() !== key) {
    console.error(`IndexNow aborted: public/${key}.txt content does not match INDEXNOW_KEY.`);
    process.exitCode = 1;
    return;
  }

  console.log(`Submitting ${priorityUrls.length} priority URLs to IndexNow in batches of ${BATCH_SIZE}...`);
  for (let i = 0; i < priorityUrls.length; i += BATCH_SIZE) {
    const batch = priorityUrls.slice(i, i + BATCH_SIZE);
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: HOST,
        key,
        keyLocation: `${SITE_ORIGIN}/${key}.txt`,
        urlList: batch,
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error(`IndexNow batch ${i / BATCH_SIZE + 1} failed (${res.status}): ${body}`);
      process.exitCode = 1;
      return;
    }
    console.log(`Batch ${i / BATCH_SIZE + 1}: submitted ${batch.length} URLs (HTTP ${res.status}).`);
    if (i + BATCH_SIZE < priorityUrls.length) await sleep(RATE_LIMIT_DELAY_MS);
  }
}

main().catch((err) => {
  console.error('IndexNow error:', err.message);
  process.exitCode = 1;
});
