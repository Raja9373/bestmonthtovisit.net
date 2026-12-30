import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe, Menu, Search, X } from 'lucide-react';
import { LOCALE_MAP, SUPPORTED_LOCALES } from '../i18n/config.ts';
import { getTranslations } from '../i18n/translations.ts';
import type { LocaleCode } from '../types/travel.ts';
import { buildPath } from '../utils/scoring.ts';

interface HeaderProps {
  locale: LocaleCode;
  unlocalizedPath: string;
  onNavigate: (path: string) => void;
  onLocaleSwitch: (newLocale: LocaleCode) => void;
  currentMonth: string;
}

export function Header({
  locale,
  onNavigate,
  onLocaleSwitch,
  currentMonth,
}: HeaderProps) {
  const t = getTranslations(locale);
  const [langOpen, setLangOpen] = useState(false);
  const [langQuery, setLangQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredLocales = SUPPORTED_LOCALES.filter((l) => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      l.nativeName.toLowerCase().includes(q) ||
      l.englishName.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
    );
  });

  const navItems = [
    { label: t.navDestinations, path: buildPath(locale, '') + '#atlas' },
    { label: t.navByMonth, path: buildPath(locale, `where-to-go-in/${currentMonth}`) },
    { label: t.navCompare, path: buildPath(locale, 'compare/tokyo-vs-kyoto') },
    { label: t.navMethodology, path: buildPath(locale, 'methodology') },
  ];

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileOpen(false);
    if (path.includes('#atlas')) {
      onNavigate(buildPath(locale, ''));
      setTimeout(() => {
        document.getElementById('atlas')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    onNavigate(path);
  };

  const activeLocale = LOCALE_MAP[locale];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text wordmark */}
        <a
          href={buildPath(locale, '')}
          onClick={(e) => handleLink(e, buildPath(locale, ''))}
          className="font-serif text-lg font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] rounded"
        >
          bestmonthtovisit.net
        </a>

        {/* Zone 2: 4 clean single-line text links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.path}
              onClick={(e) => handleLink(e, item.path)}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1E3A5F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Searchable language switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              aria-expanded={langOpen}
              aria-haspopup="listbox"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
            >
              <Globe className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>{activeLocale.code.toUpperCase()}</span>
              <span className="hidden sm:inline text-slate-500">·</span>
              <span className="hidden sm:inline max-w-[84px] truncate">{activeLocale.nativeName}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            </button>

            {langOpen && (
              <div
                role="listbox"
                aria-label="Select language"
                className="absolute end-0 mt-2 w-64 rounded-lg border border-slate-200 bg-white p-2 shadow-lg z-50"
              >
                <div className="relative mb-2">
                  <Search
                    className="pointer-events-none absolute start-2.5 top-2.5 h-3.5 w-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={langQuery}
                    onChange={(e) => setLangQuery(e.target.value)}
                    placeholder={t.searchLanguage}
                    className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 ps-8 pe-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                  {filteredLocales.map((item) => {
                    const isCurrent = item.code === locale;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        role="option"
                        aria-selected={isCurrent}
                        onClick={() => {
                          setLangOpen(false);
                          setLangQuery('');
                          onLocaleSwitch(item.code);
                        }}
                        className={`flex w-full items-center justify-between px-2.5 py-2 text-start text-xs transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-[#EFF6FF] font-semibold text-[#1E3A5F]'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">{item.nativeName}</span>
                        <span className="font-mono text-[11px] text-slate-400 ms-2 shrink-0">
                          {item.englishName}
                        </span>
                      </button>
                    );
                  })}
                  {filteredLocales.length === 0 && (
                    <p className="px-2.5 py-3 text-xs text-slate-500">No matching language.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex md:hidden min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3">
          <nav className="flex flex-col divide-y divide-slate-100">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.path}
                onClick={(e) => handleLink(e, item.path)}
                className="py-2.5 text-sm font-medium text-slate-800 hover:text-[#1E3A5F]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
