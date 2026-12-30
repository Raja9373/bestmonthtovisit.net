import fs from 'node:fs';
import path from 'node:path';

const HOST = 'www.bakingconverter.org';
const SITE_ORIGIN = `https://${HOST}`;
const SITEMAP_PATH = path.resolve(process.cwd(), 'public/sitemap.xml');
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH_SIZE = 100;
const RATE_LIMIT_DELAY_MS = 1000;

const LOCALES = ['en', 'hi', 'es', 'fr', 'de', 'ja', 'ar', 'ur', 'pt', 'ru', 'it', 'zh'];
const CORE_TOOLS = [
  'recipe-converter',
  'oven-temperature-converter',
  'pan-size-converter',
  'bakers-percentage-calculator',
  'yeast-converter',
  'ingredients',
];

function extractSitemapUrls() {
  if (!fs.existsSync(SITEMAP_PATH)) {
    throw new Error(`Sitemap not found at ${SITEMAP_PATH}. Run "node scripts/generate-sitemap.mjs" first.`);
  }
  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const locMatches = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const valid = new Set();
  for (const url of locMatches) {
    if (url.startsWith(`${SITE_ORIGIN}/`) && url.endsWith('/')) {
      valid.add(url);
    }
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

  // 1. All 12 locale homepages
  for (const lang of LOCALES) {
    add(`${SITE_ORIGIN}/${lang}/`);
  }

  // 2. All 6 core calculators (English first, then remaining locales)
  for (const tool of CORE_TOOLS) {
    add(`${SITE_ORIGIN}/en/${tool}/`);
  }
  for (const lang of LOCALES) {
    if (lang === 'en') continue;
    for (const tool of CORE_TOOLS) {
      add(`${SITE_ORIGIN}/${lang}/${tool}/`);
    }
  }

  // 3. All 40 English ingredient converter pages
  for (const url of validUrls) {
    if (url.startsWith(`${SITE_ORIGIN}/en/convert/`)) {
      add(url);
    }
  }

  // 4. Trust & methodology pages
  add(`${SITE_ORIGIN}/en/methodology/`);
  add(`${SITE_ORIGIN}/en/about/`);

  return queued;
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const key = (process.env.INDEXNOW_KEY || '').trim();
  if (!key) {
    console.log('IndexNow skipped: INDEXNOW_KEY environment variable is not set.');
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
  const keyFileContent = fs.readFileSync(keyFilePath, 'utf8').trim();
  if (keyFileContent !== key) {
    console.error(`IndexNow aborted: public/${key}.txt content does not match INDEXNOW_KEY.`);
    process.exitCode = 1;
    return;
  }

  const validUrls = extractSitemapUrls();
  const priorityUrls = buildPriorityQueue(validUrls);

  if (priorityUrls.length === 0) {
    console.log('IndexNow skipped: No matching priority URLs found in sitemap.');
    return;
  }

  console.log(`Submitting ${priorityUrls.length} priority URLs to IndexNow in batches of ${BATCH_SIZE}...`);

  for (let i = 0; i < priorityUrls.length; i += BATCH_SIZE) {
    const batch = priorityUrls.slice(i, i + BATCH_SIZE);
    const payload = {
      host: HOST,
      key,
      keyLocation: `${SITE_ORIGIN}/${key}.txt`,
      urlList: batch,
    };

    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error(`IndexNow batch ${i / BATCH_SIZE + 1} failed (${res.status}): ${body}`);
      process.exitCode = 1;
      return;
    }

    console.log(`Batch ${i / BATCH_SIZE + 1}: submitted ${batch.length} URLs (HTTP ${res.status}).`);
    if (i + BATCH_SIZE < priorityUrls.length) {
      await sleep(RATE_LIMIT_DELAY_MS);
    }
  }

  console.log('IndexNow priority submission complete.');
}

main().catch((err) => {
  console.error('IndexNow error:', err.message);
  process.exitCode = 1;
});
