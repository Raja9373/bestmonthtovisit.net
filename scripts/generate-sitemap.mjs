import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://www.bakingconverter.org';
const LOCALES = ['en', 'hi', 'es', 'fr', 'de', 'ja', 'ar', 'ur', 'pt', 'ru', 'it', 'zh'];
const LAST_MOD = '2027-01-01';

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function readIngredientSlugs() {
  const filePath = path.resolve(process.cwd(), 'src/data/ingredients.ts');
  const content = fs.readFileSync(filePath, 'utf8');
  const matches = [...content.matchAll(/slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]);
  const unique = [...new Set(matches)];
  if (unique.length !== 40) {
    console.warn(`Warning: Expected 40 ingredient slugs, found ${unique.length}`);
  }
  return unique;
}

function buildUrl(locale, subpath) {
  const clean = subpath.replace(/^\/+|\/+$/g, '');
  if (!clean) return `${SITE_URL}/${locale}/`;
  return `${SITE_URL}/${locale}/${clean}/`;
}

function generateSitemap() {
  const ingredientSlugs = readIngredientSlugs();

  const staticRoutes = [
    '',
    'recipe-converter',
    'oven-temperature-converter',
    'pan-size-converter',
    'bakers-percentage-calculator',
    'yeast-converter',
    'ingredients',
    ...ingredientSlugs.map((slug) => `convert/${slug}`),
    'about',
    'methodology',
    'contact',
    'privacy-policy',
    'terms',
  ];

  const seen = new Set();
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];

  let urlCount = 0;

  for (const subpath of staticRoutes) {
    const priority =
      subpath === ''
        ? '1.0'
        : subpath.startsWith('convert/')
        ? '0.9'
        : ['about', 'methodology', 'contact', 'privacy-policy', 'terms'].includes(subpath)
        ? '0.4'
        : '0.85';
    const changefreq = subpath === '' || subpath === 'ingredients' ? 'weekly' : 'monthly';

    for (const locale of LOCALES) {
      const locUrl = buildUrl(locale, subpath);
      if (seen.has(locUrl)) {
        throw new Error(`Duplicate sitemap URL detected: ${locUrl}`);
      }
      seen.add(locUrl);
      urlCount++;

      lines.push('  <url>');
      lines.push(`    <loc>${escapeXml(locUrl)}</loc>`);
      lines.push(`    <lastmod>${LAST_MOD}</lastmod>`);
      lines.push(`    <changefreq>${changefreq}</changefreq>`);
      lines.push(`    <priority>${priority}</priority>`);

      for (const altLocale of LOCALES) {
        const altHref = buildUrl(altLocale, subpath);
        lines.push(
          `    <xhtml:link rel="alternate" hreflang="${altLocale}" href="${escapeXml(altHref)}" />`
        );
      }
      lines.push(
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(buildUrl('en', subpath))}" />`
      );
      lines.push('  </url>');
    }
  }

  lines.push('</urlset>');

  const outPath = path.resolve(process.cwd(), 'public/sitemap.xml');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${lines.join('\n')}\n`, 'utf8');

  console.log(
    `Generated public/sitemap.xml: ${staticRoutes.length} routes x ${LOCALES.length} locales = ${urlCount} unique canonical URLs (${ingredientSlugs.length} ingredients).`
  );
}

generateSitemap();
