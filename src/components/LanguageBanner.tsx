import React, { useEffect, useState } from 'react';
import { Globe, X } from 'lucide-react';
import { detectBrowserLocale, getLocaleConfig } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { LocaleCode } from '../types/baking';
import { buildPath } from '../utils/baking';

interface LanguageBannerProps {
  currentLocale: LocaleCode;
  subpath: string;
  onNavigate: (path: string) => void;
}

const DISMISS_KEY = 'bc_lang_banner_dismissed';

export const LanguageBanner: React.FC<LanguageBannerProps> = ({
  currentLocale,
  subpath,
  onNavigate,
}) => {
  const [suggested, setSuggested] = useState<LocaleCode | null>(null);

  useEffect(() => {
    try {
      if (
        sessionStorage.getItem(DISMISS_KEY) === '1' ||
        localStorage.getItem(DISMISS_KEY) === '1'
      ) {
        return;
      }
      const detected = detectBrowserLocale();
      if (detected && detected !== currentLocale) {
        setSuggested(detected);
      }
    } catch {
      // Storage unavailable in restricted frames
    }
  }, [currentLocale]);

  if (!suggested) return null;

  const t = getTranslations(currentLocale);
  const targetLoc = getLocaleConfig(suggested);
  const targetHref = buildPath(suggested, subpath);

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
    <div className="border-b border-amber-200 bg-amber-50/90 text-slate-900 no-print">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
        <div className="flex items-center gap-2">
          <Globe className="h-3.5 w-3.5 shrink-0 text-amber-800" aria-hidden="true" />
          <span>
            {t.languageBannerText} <strong className="font-semibold">{targetLoc.nativeName} ({targetLoc.name})</strong>.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href={targetHref}
            hrefLang={targetLoc.hreflang}
            onClick={(e) => {
              e.preventDefault();
              dismiss();
              onNavigate(targetHref);
            }}
            className="font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700"
          >
            {t.languageBannerSwitch}
          </a>
          <button
            type="button"
            onClick={dismiss}
            aria-label={t.languageBannerDismiss}
            className="rounded p-1 text-slate-600 hover:bg-amber-100 hover:text-slate-900"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
