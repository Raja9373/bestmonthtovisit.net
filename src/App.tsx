import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LanguageBanner } from './components/LanguageBanner';
import { getIngredientBySlug } from './data';
import { getLocaleConfig, isLocaleCode } from './i18n/config';
import { getTranslations } from './i18n/translations';
import { BakersPercentagePage } from './pages/BakersPercentagePage';
import { HomePage } from './pages/HomePage';
import { IngredientConverterPage } from './pages/IngredientConverterPage';
import { IngredientsDirectoryPage } from './pages/IngredientsDirectoryPage';
import { OvenTempConverterPage } from './pages/OvenTempConverterPage';
import { PanSizeConverterPage } from './pages/PanSizeConverterPage';
import { RecipeConverterPage } from './pages/RecipeConverterPage';
import { StaticPolicyPage } from './pages/StaticPolicyPage';
import { YeastButterConverterPage } from './pages/YeastButterConverterPage';
import { LocaleCode, RouteMatch, StaticPageKey } from './types/baking';
import { buildPath } from './utils/baking';
import { applySeoHead } from './utils/seo';

const STATIC_KEYS: StaticPageKey[] = ['about', 'methodology', 'contact', 'privacy-policy', 'terms'];

function parseRoute(pathname: string): RouteMatch {
  const clean = pathname.replace(/\/+/g, '/').replace(/^\/|\/$/g, '');
  if (!clean) {
    return { page: 'home', locale: 'en', subpath: '' };
  }

  const segments = clean.split('/');
  const first = segments[0].toLowerCase();

  let locale: LocaleCode = 'en';
  let rest: string[];

  if (isLocaleCode(first)) {
    locale = first;
    rest = segments.slice(1);
  } else {
    return { page: 'not-found', locale: 'en', subpath: clean };
  }

  if (rest.length === 0) {
    return { page: 'home', locale, subpath: '' };
  }

  if (rest.length === 1) {
    const seg = rest[0].toLowerCase();
    if (seg === 'recipe-converter') return { page: 'recipe-converter', locale, subpath: '/recipe-converter' };
    if (seg === 'oven-temperature-converter') return { page: 'oven-temp', locale, subpath: '/oven-temperature-converter' };
    if (seg === 'pan-size-converter') return { page: 'pan-size', locale, subpath: '/pan-size-converter' };
    if (seg === 'bakers-percentage-calculator') return { page: 'bakers-percentage', locale, subpath: '/bakers-percentage-calculator' };
    if (seg === 'yeast-converter') return { page: 'yeast-converter', locale, subpath: '/yeast-converter' };
    if (seg === 'ingredients') return { page: 'ingredients', locale, subpath: '/ingredients' };
    if (STATIC_KEYS.includes(seg as StaticPageKey)) {
      return { page: 'static', locale, staticKey: seg as StaticPageKey, subpath: `/${seg}` };
    }
    return { page: 'not-found', locale, subpath: rest.join('/') };
  }

  if (rest.length === 2 && rest[0].toLowerCase() === 'convert') {
    const slug = rest[1].toLowerCase();
    if (getIngredientBySlug(slug)) {
      return { page: 'ingredient', locale, slug, subpath: `/convert/${slug}` };
    }
    return { page: 'not-found', locale, subpath: rest.join('/') };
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
      title: 'Page Not Found | bakingconverter.org',
      description: t.notFoundDesc,
      locale,
      subpath: '404',
      noindex: true,
    });
  }, [locale, t.notFoundDesc]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-800">404</p>
      <h1 className="mt-2 font-editorial text-4xl font-bold text-slate-900">{t.notFoundTitle}</h1>
      <p className="mt-3 text-base text-slate-600">{t.notFoundDesc}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a
          href={buildPath(locale, '')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildPath(locale, ''));
          }}
          className="inline-flex h-11 items-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-amber-800 transition-colors"
        >
          {t.backHome}
        </a>
        <a
          href={buildPath(locale, 'ingredients')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(buildPath(locale, 'ingredients'));
          }}
          className="inline-flex h-11 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
        >
          Browse 40 Ingredients
        </a>
      </div>
    </div>
  );
};

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/en/'
  );

  useEffect(() => {
    if (typeof window !== 'undefined' && (window.location.pathname === '/' || window.location.pathname === '')) {
      window.history.replaceState({}, '', '/en/');
      setPathname('/en/');
    }

    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const route = useMemo(() => parseRoute(pathname), [pathname]);
  const localeConfig = getLocaleConfig(route.locale);

  useEffect(() => {
    document.documentElement.lang = localeConfig.hreflang;
    document.documentElement.dir = localeConfig.dir;
  }, [localeConfig]);

  const handleNavigate = useCallback((nextPath: string) => {
    const clean = nextPath.endsWith('/') ? nextPath : `${nextPath}/`;
    if (window.location.pathname !== clean) {
      window.history.pushState({}, '', clean);
      setPathname(clean);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const normalizedSubpath = route.subpath.replace(/^\/+|\/+$/g, '');

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage locale={route.locale} onNavigate={handleNavigate} />;
      case 'ingredient': {
        const ing = getIngredientBySlug(route.slug);
        if (!ing) return <NotFoundView locale={route.locale} onNavigate={handleNavigate} />;
        return <IngredientConverterPage locale={route.locale} ingredient={ing} onNavigate={handleNavigate} />;
      }
      case 'recipe-converter':
        return <RecipeConverterPage locale={route.locale} onNavigate={handleNavigate} />;
      case 'oven-temp':
        return <OvenTempConverterPage locale={route.locale} onNavigate={handleNavigate} />;
      case 'pan-size':
        return <PanSizeConverterPage locale={route.locale} onNavigate={handleNavigate} />;
      case 'bakers-percentage':
        return <BakersPercentagePage locale={route.locale} onNavigate={handleNavigate} />;
      case 'yeast-converter':
        return <YeastButterConverterPage locale={route.locale} onNavigate={handleNavigate} />;
      case 'ingredients':
        return <IngredientsDirectoryPage locale={route.locale} onNavigate={handleNavigate} />;
      case 'static':
        return <StaticPolicyPage locale={route.locale} pageKey={route.staticKey} onNavigate={handleNavigate} />;
      default:
        return <NotFoundView locale={route.locale} onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <LanguageBanner
        currentLocale={route.locale}
        subpath={normalizedSubpath}
        onNavigate={handleNavigate}
      />
      <Header
        locale={route.locale}
        subpath={normalizedSubpath}
        onNavigate={handleNavigate}
      />
      <main className="flex-1">{renderPage()}</main>
      <Footer locale={route.locale} onNavigate={handleNavigate} />
    </div>
  );
}

export default App;
