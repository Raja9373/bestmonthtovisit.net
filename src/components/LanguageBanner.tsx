import React, { useEffect, useState } from 'react';
import { Globe, X } from 'lucide-react';
import { detectBrowserLocale, getLocaleConfig } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { LocaleCode } from '../types/travel';
import { buildPath } from '../utils/scoring';

interface LanguageBannerProps {
  currentLocale: LocaleCode;
  subpath: string;
  onNavigate: (path: string) => void;
}

const DISMISS_KEY = 'bmtv_lang_banner_dismissed';

export const LanguageBanner: React.FC<LanguageBannerProps> = ({
  currentLocale,
  subpath,
  onNavigate,
}) => {
  const [suggested, setSuggested] = useState<LocaleCode | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === '1' || localStorage.getItem(DISMISS_KEY) === '1') return;
      const detected = detectBrowserLocale();
      if (detected && detected !== currentLocale) setSuggested(detected);
    } catch {
      // ignore
    }
  }, [currentLocale]);

  if (!suggested) return null;
  const t = getTranslations(currentLocale);
  const loc = getLocaleConfig(suggested);
  const href = buildPath(suggested, subpath);

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
    setSuggested(null);
  };

  return (
    <div className="border-b border-sky-200 bg-sky-50 text-slate-900">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
        <div className="flex items-center gap-2">
          <Globe className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
          <span>{t.languageBannerText} <strong>{loc.nativeName} ({loc.name})</strong>.</span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={href}
            hrefLang={loc.hreflang}
            onClick={(e) => {
              e.preventDefault();
              dismiss();
              onNavigate(href);
            }}
            className="font-semibold text-sky-900 underline underline-offset-2"
          >
            {t.languageBannerSwitch}
          </a>
          <button type="button" onClick={dismiss} aria-label={t.languageBannerDismiss} className="rounded p-1 hover:bg-sky-100">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
