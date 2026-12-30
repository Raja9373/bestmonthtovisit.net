import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe, Menu, Scale, Search, X } from 'lucide-react';
import { SUPPORTED_LOCALES, getLocaleConfig } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { LocaleCode } from '../types/baking';
import { buildPath } from '../utils/baking';

interface HeaderProps {
  locale: LocaleCode;
  subpath: string;
  onNavigate: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ locale, subpath, onNavigate }) => {
  const t = getTranslations(locale);
  const currentLoc = getLocaleConfig(locale);
  const [langOpen, setLangOpen] = useState(false);
  const [langQuery, setLangQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredLocales = SUPPORTED_LOCALES.filter((l) => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      l.name.toLowerCase().includes(q) ||
      l.nativeName.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
    );
  });

  const navItems = [
    { label: t.navConverters, href: buildPath(locale, '') },
    { label: t.navRecipe, href: buildPath(locale, 'recipe-converter') },
    { label: t.navOven, href: buildPath(locale, 'oven-temperature-converter') },
    { label: t.navPan, href: buildPath(locale, 'pan-size-converter') },
    { label: t.navIngredients, href: buildPath(locale, 'ingredients') },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setLangOpen(false);
    onNavigate(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 no-print">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: Brand wordmark */}
        <a
          href={buildPath(locale, '')}
          onClick={(e) => handleLinkClick(e, buildPath(locale, ''))}
          className="flex shrink-0 items-center gap-2.5 text-slate-900 hover:text-amber-800 transition-colors"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Scale className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-editorial text-lg font-bold tracking-tight whitespace-nowrap">
            bakingconverter<span className="text-amber-800">.org</span>
          </span>
        </a>

        {/* Zone 2: Single-line primary nav */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => {
            const active =
              (item.href === buildPath(locale, '') && subpath === '') ||
              (item.href !== buildPath(locale, '') && item.href === buildPath(locale, subpath));
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className={`whitespace-nowrap text-sm font-medium transition-colors ${
                  active
                    ? 'text-amber-800 underline underline-offset-8 decoration-2'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Language switcher + mobile menu button */}
        <div className="flex items-center gap-2">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-expanded={langOpen}
              aria-haspopup="listbox"
              className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 hover:border-slate-400 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span className="font-mono uppercase">{currentLoc.code}</span>
              <span className="hidden sm:inline text-slate-500">· {currentLoc.nativeName}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            </button>

            {langOpen && (
              <div className="absolute end-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                <div className="relative mb-2">
                  <Search className="pointer-events-none absolute start-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <input
                    type="text"
                    value={langQuery}
                    onChange={(e) => setLangQuery(e.target.value)}
                    placeholder="Search language..."
                    autoFocus
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 ps-8 pe-3 text-xs text-slate-900 focus:border-amber-700 focus:bg-white focus:outline-none"
                  />
                </div>
                <ul role="listbox" className="max-h-64 overflow-y-auto space-y-0.5">
                  {filteredLocales.map((l) => {
                    const targetHref = buildPath(l.code, subpath);
                    const isCurrent = l.code === locale;
                    return (
                      <li key={l.code}>
                        <a
                          href={targetHref}
                          hrefLang={l.hreflang}
                          onClick={(e) => handleLinkClick(e, targetHref)}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                            isCurrent
                              ? 'bg-amber-50 font-semibold text-amber-900'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span>{l.nativeName}</span>
                          <span className="font-mono text-[11px] uppercase text-slate-400">{l.code}</span>
                        </a>
                      </li>
                    );
                  })}
                  {filteredLocales.length === 0 && (
                    <li className="px-2.5 py-3 text-center text-xs text-slate-500">No match</li>
                  )}
                </ul>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 lg:hidden hover:bg-slate-50"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav aria-label="Mobile navigation" className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={buildPath(locale, 'bakers-percentage-calculator')}
                onClick={(e) => handleLinkClick(e, buildPath(locale, 'bakers-percentage-calculator'))}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                Baker's Percentage
              </a>
            </li>
            <li>
              <a
                href={buildPath(locale, 'yeast-converter')}
                onClick={(e) => handleLinkClick(e, buildPath(locale, 'yeast-converter'))}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                Yeast &amp; Butter Converter
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
};
