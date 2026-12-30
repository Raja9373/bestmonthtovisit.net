import { useCallback, useEffect, useState } from 'react';
import { getDestinationBySlug } from './data/index.ts';
import { getCollectionHub, getRegionHub } from './data/collections.ts';
import { getCurrentMonthSlug, isValidLocale, isValidMonth, LOCALE_MAP } from './i18n/config.ts';
import type { LocaleCode, RouteMatch, TempUnit } from './types/travel.ts';
import { buildPath } from './utils/scoring.ts';
import { applySeoHead } from './utils/seo.ts';
import { Header } from './components/Header.tsx';
import { LanguageBanner } from './components/LanguageBanner.tsx';
import { Footer } from './components/Footer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { DestinationPillarPage } from './pages/DestinationPillarPage.tsx';
import { DestinationMonthPage } from './pages/DestinationMonthPage.tsx';
import { MonthHubPage } from './pages/MonthHubPage.tsx';
import { ComparePage } from './pages/ComparePage.tsx';
import { BestForIndexPage } from './pages/BestForIndexPage.tsx';
import { CuratedHubPage } from './pages/CuratedHubPage.tsx';
import { StaticPolicyPage } from './pages/StaticPolicyPage.tsx';

function parseRoute(pathname: string): { match: RouteMatch; unlocalizedPath: string } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const segments = clean.split('/').filter(Boolean);

  let locale: LocaleCode = 'en';
  let rest = segments;

  if (segments.length > 0 && isValidLocale(segments[0])) {
    locale = segments[0];
    rest = segments.slice(1);
  }

  const unlocalizedPath = rest.length > 0 ? `${rest.join('/')}/` : '';

  if (rest.length === 0) {
    return { match: { locale, page: 'home' }, unlocalizedPath };
  }

  if (rest[0] === 'best-time-to-visit' && rest.length >= 2) {
    const slug = rest[1];
    if (rest.length >= 3 && isValidMonth(rest[2])) {
      return {
        match: { locale, page: 'destination-month', slug, month: rest[2] },
        unlocalizedPath,
      };
    }
    return {
      match: { locale, page: 'destination', slug },
      unlocalizedPath,
    };
  }

  if (rest[0] === 'where-to-go-in' && rest.length >= 2 && isValidMonth(rest[1])) {
    return {
      match: { locale, page: 'month-hub', month: rest[1] },
      unlocalizedPath,
    };
  }

  if (rest[0] === 'compare' && rest.length >= 2) {
    const parts = rest[1].split('-vs-');
    if (parts.length >= 2) {
      return {
        match: { locale, page: 'compare', cityA: parts[0], cityB: parts[1] },
        unlocalizedPath,
      };
    }
  }

  if (rest[0] === 'best-for') {
    if (rest.length === 1) {
      return { match: { locale, page: 'best-for-index' }, unlocalizedPath };
    }
    return {
      match: { locale, page: 'best-for', collectionSlug: rest[1] },
      unlocalizedPath,
    };
  }

  if (rest[0] === 'region' && rest.length >= 2) {
    return {
      match: { locale, page: 'region', regionSlug: rest[1] },
      unlocalizedPath,
    };
  }

  if (
    rest[0] === 'about' ||
    rest[0] === 'methodology' ||
    rest[0] === 'contact' ||
    rest[0] === 'privacy-policy' ||
    rest[0] === 'terms'
  ) {
    return {
      match: { locale, page: rest[0] },
      unlocalizedPath,
    };
  }

  return { match: { locale, page: 'not-found' }, unlocalizedPath };
}

function NotFoundView({ locale, onNavigate }: { locale: LocaleCode; onNavigate: (path: string) => void }) {
  useEffect(() => {
    applySeoHead({
      locale,
      canonicalPath: buildPath(locale, ''),
      unlocalizedPath: '',
      title: 'Page Not Found (404) — bestmonthtovisit.net',
      description: 'The requested destination or month guide could not be found on bestmonthtovisit.net.',
      noindex: true,
    });
  }, [locale]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="font-serif text-3xl font-semibold text-slate-900">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-slate-600">
        We could not find that destination or month guide. Explore our full global atlas from the homepage.
      </p>
      <button
        type="button"
        onClick={() => onNavigate(buildPath(locale, ''))}
        className="mt-6 rounded-md bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#152B47] cursor-pointer"
      >
        Return home
      </button>
    </main>
  );
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [unit, setUnit] = useState<TempUnit>(() => {
    try {
      return localStorage.getItem('bmtv_temp_unit') === 'F' ? 'F' : 'C';
    } catch {
      return 'C';
    }
  });

  const currentMonth = getCurrentMonthSlug();
  const { match, unlocalizedPath } = parseRoute(pathname);

  // Sync RTL/LTR & lang attribute immediately on route change
  useEffect(() => {
    const meta = LOCALE_MAP[match.locale];
    document.documentElement.lang = match.locale;
    document.documentElement.dir = meta.dir;
  }, [match.locale]);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = useCallback((target: string) => {
    window.history.pushState({}, '', target);
    const nextPath = target.split('?')[0].split('#')[0];
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleLocaleSwitch = useCallback(
    (newLocale: LocaleCode) => {
      const target = buildPath(newLocale, unlocalizedPath) + window.location.search;
      handleNavigate(target);
    },
    [handleNavigate, unlocalizedPath],
  );

  const handleUnitChange = useCallback((u: TempUnit) => {
    setUnit(u);
    try {
      localStorage.setItem('bmtv_temp_unit', u);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const renderPage = () => {
    switch (match.page) {
      case 'home':
        return (
          <HomePage
            locale={match.locale}
            unit={unit}
            onUnitChange={handleUnitChange}
            onNavigate={handleNavigate}
          />
        );
      case 'destination': {
        const dest = getDestinationBySlug(match.slug);
        if (!dest) {
          return <NotFoundView locale={match.locale} onNavigate={handleNavigate} />;
        }
        return (
          <DestinationPillarPage
            destination={dest}
            locale={match.locale}
            unit={unit}
            onUnitChange={handleUnitChange}
            onNavigate={handleNavigate}
          />
        );
      }
      case 'destination-month': {
        const dest = getDestinationBySlug(match.slug);
        if (!dest || !match.month) {
          return <NotFoundView locale={match.locale} onNavigate={handleNavigate} />;
        }
        return (
          <DestinationMonthPage
            destination={dest}
            month={match.month}
            locale={match.locale}
            unit={unit}
            onUnitChange={handleUnitChange}
            onNavigate={handleNavigate}
          />
        );
      }
      case 'month-hub':
        return (
          <MonthHubPage
            month={match.month ?? currentMonth}
            locale={match.locale}
            unit={unit}
            onUnitChange={handleUnitChange}
            onNavigate={handleNavigate}
          />
        );
      case 'compare':
        return (
          <ComparePage
            initialCityA={match.cityA ?? 'tokyo'}
            initialCityB={match.cityB ?? 'kyoto'}
            locale={match.locale}
            unit={unit}
            onUnitChange={handleUnitChange}
            onNavigate={handleNavigate}
          />
        );
      case 'best-for-index':
        return (
          <BestForIndexPage locale={match.locale} onNavigate={handleNavigate} />
        );
      case 'best-for': {
        const hub = getCollectionHub(match.collectionSlug);
        if (!hub) {
          return <NotFoundView locale={match.locale} onNavigate={handleNavigate} />;
        }
        return (
          <CuratedHubPage
            hub={hub}
            locale={match.locale}
            unit={unit}
            onUnitChange={handleUnitChange}
            onNavigate={handleNavigate}
          />
        );
      }
      case 'region': {
        const hub = getRegionHub(match.regionSlug);
        if (!hub) {
          return <NotFoundView locale={match.locale} onNavigate={handleNavigate} />;
        }
        return (
          <CuratedHubPage
            hub={hub}
            locale={match.locale}
            unit={unit}
            onUnitChange={handleUnitChange}
            onNavigate={handleNavigate}
          />
        );
      }
      case 'about':
      case 'methodology':
      case 'contact':
      case 'privacy-policy':
      case 'terms':
        return (
          <StaticPolicyPage
            pageKey={match.page}
            locale={match.locale}
            onNavigate={handleNavigate}
          />
        );
      default:
        return <NotFoundView locale={match.locale} onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <LanguageBanner currentLocale={match.locale} onSwitch={handleLocaleSwitch} />
      <Header
        locale={match.locale}
        unlocalizedPath={unlocalizedPath}
        onNavigate={handleNavigate}
        onLocaleSwitch={handleLocaleSwitch}
        currentMonth={currentMonth}
      />
      <div className="flex-1">{renderPage()}</div>
      <Footer locale={match.locale} onNavigate={handleNavigate} />
    </div>
  );
}
