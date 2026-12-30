import { useEffect, useState } from 'react';
import { Globe, X } from 'lucide-react';
import { detectBrowserLocale, LOCALE_MAP } from '../i18n/config.ts';
import { getTranslations } from '../i18n/translations.ts';
import type { LocaleCode } from '../types/travel.ts';

interface LanguageBannerProps {
  currentLocale: LocaleCode;
  onSwitch: (target: LocaleCode) => void;
}

const STORAGE_KEY = 'bmtv_lang_banner_dismissed';

export function LanguageBanner({ currentLocale, onSwitch }: LanguageBannerProps) {
  const [suggested, setSuggested] = useState<LocaleCode | null>(null);

  useEffect(() => {
    try {
      const dismissed =
        sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
      if (dismissed === '1') return;

      const detected = detectBrowserLocale();
      if (detected && detected !== currentLocale) {
        setSuggested(detected);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [currentLocale]);

  if (!suggested) return null;

  const targetMeta = LOCALE_MAP[suggested];
  const t = getTranslations(suggested);

  const dismiss = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
    setSuggested(null);
  };

  return (
    <div
      role="region"
      aria-label="Language suggestion"
      className="border-b border-slate-200 bg-[#EFF6FF] no-print"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-[#1E3A5F] min-w-0">
          <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {t.bannerPrompt.replace('{lang}', targetMeta.nativeName)}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              dismiss();
              onSwitch(suggested);
            }}
            className="rounded bg-[#1E3A5F] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#152B47] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.bannerSwitch}
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="rounded px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.bannerDismiss}
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss language banner"
            className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
