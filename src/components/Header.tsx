import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Compass, Globe, Menu, Search, X } from 'lucide-react';
import { SUPPORTED_LOCALES, getLocaleConfig } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { LocaleCode } from '../types/travel';
import { TempUnit, buildPath } from '../utils/scoring';
import { TempToggle } from './TempToggle';

interface HeaderProps {
  locale: LocaleCode;
  subpath: string;
  unit: TempUnit;
  onUnitChange: (u: TempUnit) => void;
  onNavigate: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  locale,
  subpath,
  unit,
  onUnitChange,
  onNavigate,
}) => {
  const t = getTranslations(locale);
  const currentLoc = getLocaleConfig(locale);
  const [langOpen, setLangOpen] = useState(false);
  const [langQuery, setLangQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const currentMonthSlug = [
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december',
  ][new Date().getMonth()];

  const navItems = [
    { label: t.navDestinations, href: buildPath(locale, '') },
    { label: t.navMonths, href: buildPath(locale, `where-to-go-in/${currentMonthSlug}`) },
    { label: t.navBestFor, href: buildPath(locale, 'best-for') },
    { label: t.navCompare, href: buildPath(locale, 'compare/kyoto-vs-tokyo') },
  ];

  const filteredLocales = SUPPORTED_LOCALES.filter((l) => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return true;
    return l.name.toLowerCase().includes(q) || l.nativeName.toLowerCase().includes(q) || l.code.toLowerCase().includes(q);
  });

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setLangOpen(false);
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href={buildPath(locale, '')}
          onClick={(e) => go(e, buildPath(locale, ''))}
          className="flex shrink-0 items-center gap-2.5 text-slate-900 hover:text-sky-800"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-editorial text-lg font-bold tracking-tight whitespace-nowrap">
            bestmonthtovisit<span className="text-sky-700">.net</span>
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => go(e, item.href)}
              className="whitespace-nowrap text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <TempToggle unit={unit} onChange={onUnitChange} />
          </div>

          <div className="relative" ref={ref}>
            <button
              type="button"
              onClick={() => setLangOpen((p) => !p)}
              aria-expanded={langOpen}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
            >
              <Globe className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span className="font-mono uppercase">{currentLoc.code}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            </button>

            {langOpen && (
              <div className="absolute end-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                <div className="relative mb-2">
                  <Search className="pointer-events-none absolute start-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={langQuery}
                    onChange={(e) => setLangQuery(e.target.value)}
                    placeholder="Search language..."
                    autoFocus
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 ps-8 pe-3 text-xs focus:border-sky-600 focus:outline-none"
                  />
                </div>
                <ul className="max-h-64 overflow-y-auto space-y-0.5">
                  {filteredLocales.map((l) => {
                    const href = buildPath(l.code, subpath);
                    return (
                      <li key={l.code}>
                        <a
                          href={href}
                          hrefLang={l.hreflang}
                          onClick={(e) => go(e, href)}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs ${
                            l.code === locale ? 'bg-sky-50 font-semibold text-sky-900' : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span>{l.nativeName}</span>
                          <span className="font-mono text-[11px] uppercase text-slate-400">{l.code}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={(e) => go(e, item.href)} className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-600">Temperature Unit</span>
            <TempToggle unit={unit} onChange={onUnitChange} />
          </div>
        </nav>
      )}
    </header>
  );
};
