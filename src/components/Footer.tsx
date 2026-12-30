import React from 'react';
import { Compass } from 'lucide-react';
import { ALL_REGION_SLUGS, CURATED_COLLECTIONS, REGION_META } from '../data/collections';
import { getTranslations } from '../i18n/translations';
import { LocaleCode } from '../types/travel';
import { buildPath } from '../utils/scoring';

interface FooterProps {
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ locale, onNavigate }) => {
  const t = getTranslations(locale);

  const link = (href: string, label: string) => (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(href);
      }}
      className="text-sm text-slate-600 hover:text-sky-800 transition-colors"
    >
      {label}
    </a>
  );

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <a
              href={buildPath(locale, '')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildPath(locale, ''));
              }}
              className="flex items-center gap-2 text-slate-900"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="font-editorial text-base font-bold">
                bestmonthtovisit<span className="text-sky-700">.net</span>
              </span>
            </a>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              150 destinations, 1,800 monthly climate records, 40 comparison presets, and 13 curated hubs across 12 languages.
            </p>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-900">{t.footerHubs}</h3>
            <ul className="mt-3 space-y-2">
              <li>{link(buildPath(locale, 'best-for'), 'All Curated Collections')}</li>
              {CURATED_COLLECTIONS.map((c) => (
                <li key={c.slug}>{link(buildPath(locale, `best-for/${c.slug}`), c.shortTitle)}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-900">{t.footerRegions}</h3>
            <ul className="mt-3 space-y-2">
              {ALL_REGION_SLUGS.map((r) => (
                <li key={r}>{link(buildPath(locale, `region/${r}`), REGION_META[r].name)}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-900">{t.footerCompany}</h3>
            <ul className="mt-3 space-y-2">
              <li>{link(buildPath(locale, 'about'), 'About Us')}</li>
              <li>{link(buildPath(locale, 'methodology'), 'Methodology')}</li>
              <li>{link(buildPath(locale, 'editorial-policy'), 'Editorial Policy')}</li>
              <li>{link(buildPath(locale, 'contact'), 'Contact')}</li>
              <li>{link(buildPath(locale, 'privacy-policy'), 'Privacy Policy')}</li>
              <li>{link(buildPath(locale, 'terms'), 'Terms of Use')}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026–2027 bestmonthtovisit.net. All rights reserved.</p>
          <p className="font-mono">150 Destinations · 1,800 Monthly Records · 24,264 Sitemap URLs</p>
        </div>
      </div>
    </footer>
  );
};
