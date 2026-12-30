import React from 'react';
import { Scale } from 'lucide-react';
import { getTranslations } from '../i18n/translations';
import { LocaleCode } from '../types/baking';
import { buildPath } from '../utils/baking';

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
      className="text-sm text-slate-600 hover:text-amber-800 transition-colors"
    >
      {label}
    </a>
  );

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white no-print">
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
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="font-editorial text-base font-bold">
                bakingconverter<span className="text-amber-800">.org</span>
              </span>
            </a>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              {t.methodologyNote} Zero external API calls. Fast, kitchen-ready unit math across 12 languages.
            </p>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t.footerTools}
            </h3>
            <ul className="mt-3 space-y-2">
              <li>{link(buildPath(locale, ''), 'Cups to Grams')}</li>
              <li>{link(buildPath(locale, 'recipe-converter'), 'Whole-Recipe Converter')}</li>
              <li>{link(buildPath(locale, 'oven-temperature-converter'), 'Oven Temp Converter')}</li>
              <li>{link(buildPath(locale, 'pan-size-converter'), 'Pan Size Scaling')}</li>
              <li>{link(buildPath(locale, 'bakers-percentage-calculator'), "Baker's Percentage")}</li>
              <li>{link(buildPath(locale, 'yeast-converter'), 'Yeast & Butter Converter')}</li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t.footerPopular}
            </h3>
            <ul className="mt-3 space-y-2">
              <li>{link(buildPath(locale, 'convert/all-purpose-flour'), 'All-Purpose Flour')}</li>
              <li>{link(buildPath(locale, 'convert/granulated-sugar'), 'Granulated Sugar')}</li>
              <li>{link(buildPath(locale, 'convert/brown-sugar'), 'Brown Sugar (Packed)')}</li>
              <li>{link(buildPath(locale, 'convert/butter'), 'Butter (Sticks & Grams)')}</li>
              <li>{link(buildPath(locale, 'convert/powdered-sugar'), 'Powdered Sugar')}</li>
              <li>{link(buildPath(locale, 'ingredients'), 'All 40 Ingredients')}</li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-900">
              {t.footerCompany}
            </h3>
            <ul className="mt-3 space-y-2">
              <li>{link(buildPath(locale, 'about'), 'About Us')}</li>
              <li>{link(buildPath(locale, 'methodology'), 'Density Methodology')}</li>
              <li>{link(buildPath(locale, 'contact'), 'Contact')}</li>
              <li>{link(buildPath(locale, 'privacy-policy'), 'Privacy Policy')}</li>
              <li>{link(buildPath(locale, 'terms'), 'Terms of Use')}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© 2027 bakingconverter.org. All rights reserved.</p>
          <p className="font-mono">US 236.59 mL · US Legal 240 mL · Metric 250 mL · UK 284.13 mL · JP 200 mL</p>
        </div>
      </div>
    </footer>
  );
};
