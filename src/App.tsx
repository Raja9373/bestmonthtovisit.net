import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LanguageBanner } from './components/LanguageBanner';
import { getCollectionBySlug, getComparePresetBySlug, getDestinationBySlug } from './data';
import { ALL_REGION_SLUGS } from './data/collections';
import { getLocaleConfig, isLocaleCode, isMonthSlug } from './i18n/config';
import { getTranslations } from './i18n/translations';
import { BestForIndexPage } from './pages/BestForIndexPage';
import { ComparePage } from './pages/ComparePage';
import { CuratedHubPage } from './pages/CuratedHubPage';
import { DestinationMonthPage } from './pages/DestinationMonthPage';
import { DestinationPillarPage } from './pages/DestinationPillarPage';
import { HomePage } from './pages/HomePage';
import { MonthHubPage } from './pages/MonthHubPage';
import { StaticPolicyPage } from './pages/StaticPolicyPage';
import { CollectionSlug, LocaleCode, RegionSlug, RouteMatch, StaticPageKey } from './types/travel';
import { initAnalytics, trackPageView } from './utils/analytics';
import { TempUnit, buildPath } from './utils/scoring';
import { applySeoHead } from './utils/seo';

const STATIC_KEYS: StaticPageKey[] = ['about', 'methodology', 'editorial-policy', 'contact', 'privacy-policy', 'terms'];

function parseRoute(pathname: string): RouteMatch {
  const clean = pathname.replace(/\/+/g, '/').replace(/^\/|\/$/g, '');
  if (!clean) return { page: 'home', locale: 'en', subpath: '' };

  const segs = clean.split('/');
  const first = segs[0].toLowerCase();
  if (!isLocaleCode(first)) return { page: 'not-found', locale: 'en', subpath: clean };

  const locale: LocaleCode = first;
  const rest = segs.slice(1);
  if (rest.length === 0) return { page: 'home', locale, subpath: '' };

  if (rest.length === 1) {
    const s = rest[0].toLowerCase();
    if (s === 'best-for') return { page: 'best-for-index', locale, subpath: 'best-for' };
    if (STATIC_KEYS.includes(s as StaticPageKey)) return { page: 'static', locale, staticKey: s as StaticPageKey, subpath: s };
    return { page: 'not-found', locale, subpath: rest.join('/') };
  }

  if (rest.length === 2) {
    const [a, b] = [rest[0].toLowerCase(), rest[1].toLowerCase()];
    if (a === 'best-time-to-visit' && getDestinationBySlug(b)) {
      return { page: 'destination', locale, slug: b, subpath: `best-time-to-visit/${b}` };
    }
    if (a === 'where-to-go-in' && isMonthSlug(b)) {
      return { page: 'month-hub', locale, month: b, subpath: `where-to-go-in/${b}` };
    }
    if (a === 'compare' && getComparePresetBySlug(b)) {
      return { page: 'compare', locale, presetSlug: b, subpath: `compare/${b}` };
    }
    if (a === 'best-for' && getCollectionBySlug(b)) {
      return { page: 'collection', locale, collectionSlug: b as CollectionSlug, subpath: `best-for/${b}` };
    }
    if (a === 'region' && ALL_REGION_SLUGS.includes(b as RegionSlug)) {
      return { page: 'region', locale, regionSlug: b as RegionSlug, subpath: `region/${b}` };
    }
    return { page: 'not-found', locale, subpath: rest.join('/') };
  }

  if (rest.length === 3) {
    const [a, b, c] = [rest[0].toLowerCase(), rest[1].toLowerCase(), rest[2].toLowerCase()];
    if (a === 'best-time-to-visit' && getDestinationBySlug(b) && isMonthSlug(c)) {
      return { page: 'destination-month', locale, slug: b, month: c, subpath: `best-time-to-visit/${b}/${c}` };
    }
  }

  return { page: 'not-found', locale, subpath: rest.join('/') };
}

const NotFoundView: React.FC<{ locale: LocaleCode; onNavigate: (path: string) => void }> = ({
  locale,
  onNavigate,
}) => {
  const t = getTranslations(locale);
  useEffect(() => {
    applySeoHead({
      title: 'Page Not Found | bestmonthtovisit.net',
      description: t.notFoundDesc,
      locale,
      subpath: '404',
      noindex: true,
    });
  }, [locale, t.notFoundDesc]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-800">404</p>
      <h1 className="mt-2 font-editorial text-4xl font-bold text-slate-900">{t.notFoundTitle}</h1>
      <p className="mt-3 text-base text-slate-600">{t.notFoundDesc}</p>
      <a
        href={buildPath(locale, '')}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(buildPath(locale, ''));
        }}
        className="mt-8 inline-flex h-11 items-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-sky-800"
      >
        {t.backHome}
      </a>
    </div>
  );
};

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/en/'
  );
  const [unit, setUnit] = useState<TempUnit>(() => {
    try {
      return localStorage.getItem('bmtv_unit') === 'F' ? 'F' : 'C';
    } catch {
      return 'C';
    }
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && (window.location.pathname === '/' || window.location.pathname === '')) {
      window.history.replaceState({}, '', '/en/');
      setPathname('/en/');
    }
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const route = useMemo(() => parseRoute(pathname), [pathname]);
  const loc = getLocaleConfig(route.locale);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    document.documentElement.lang = loc.hreflang;
    document.documentElement.dir = loc.dir;
    trackPageView(window.location.pathname, document.title, route.locale);
  }, [loc, pathname, route.locale]);

  const handleUnitChange = useCallback((u: TempUnit) => {
    setUnit(u);
    try {
      localStorage.setItem('bmtv_unit', u);
    } catch {
      // ignore
    }
  }, []);

  const handleNavigate = useCallback((nextPath: string) => {
    const clean = nextPath.endsWith('/') ? nextPath : `${nextPath}/`;
    if (window.location.pathname !== clean) {
      window.history.pushState({}, '', clean);
      setPathname(clean);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const subpath = route.subpath.replace(/^\/+|\/+$/g, '');

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage locale={route.locale} unit={unit} onNavigate={handleNavigate} />;
      case 'destination': {
        const dest = getDestinationBySlug(route.slug);
        if (!dest) return <NotFoundView locale={route.locale} onNavigate={handleNavigate} />;
        return <DestinationPillarPage locale={route.locale} destination={dest} unit={unit} onNavigate={handleNavigate} />;
      }
      case 'destination-month': {
        const dest = getDestinationBySlug(route.slug);
        if (!dest) return <NotFoundView locale={route.locale} onNavigate={handleNavigate} />;
        return <DestinationMonthPage locale={route.locale} destination={dest} month={route.month} unit={unit} onNavigate={handleNavigate} />;
      }
      case 'month-hub':
        return <MonthHubPage locale={route.locale} month={route.month} unit={unit} onNavigate={handleNavigate} />;
      case 'compare': {
        const preset = getComparePresetBySlug(route.presetSlug);
        if (!preset) return <NotFoundView locale={route.locale} onNavigate={handleNavigate} />;
        return <ComparePage locale={route.locale} preset={preset} unit={unit} onNavigate={handleNavigate} />;
      }
      case 'best-for-index':
        return <BestForIndexPage locale={route.locale} onNavigate={handleNavigate} />;
      case 'collection':
        return <CuratedHubPage locale={route.locale} unit={unit} collectionSlug={route.collectionSlug} onNavigate={handleNavigate} />;
      case 'region':
        return <CuratedHubPage locale={route.locale} unit={unit} regionSlug={route.regionSlug} onNavigate={handleNavigate} />;
      case 'static':
        return <StaticPolicyPage locale={route.locale} pageKey={route.staticKey} onNavigate={handleNavigate} />;
      default:
        return <NotFoundView locale={route.locale} onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <LanguageBanner currentLocale={route.locale} subpath={subpath} onNavigate={handleNavigate} />
      <Header locale={route.locale} subpath={subpath} unit={unit} onUnitChange={handleUnitChange} onNavigate={handleNavigate} />
      <main className="flex-1">{renderPage()}</main>
      <Footer locale={route.locale} onNavigate={handleNavigate} />
    </div>
  );
}

export default App;
