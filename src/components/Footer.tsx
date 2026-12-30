import { REGION_HUBS } from '../data/collections.ts';
import { MONTHS } from '../i18n/config.ts';
import { getTranslations } from '../i18n/translations.ts';
import type { LocaleCode } from '../types/travel.ts';
import { buildPath } from '../utils/scoring.ts';

interface FooterProps {
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

export function Footer({ locale, onNavigate }: FooterProps) {
  const t = getTranslations(locale);
  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <a
              href={buildPath(locale, '')}
              onClick={(e) => go(e, buildPath(locale, ''))}
              className="font-serif text-lg font-semibold text-slate-900"
            >
              bestmonthtovisit.net
            </a>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {t.footerTagline}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-900">
              Regions &amp; Collections
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <a
                  href={buildPath(locale, 'best-for')}
                  onClick={(e) => go(e, buildPath(locale, 'best-for'))}
                  className="font-medium text-[#1E3A5F] hover:underline"
                >
                  All Travel Collections
                </a>
              </li>
              {REGION_HUBS.map((r) => (
                <li key={r.slug}>
                  <a
                    href={buildPath(locale, `region/${r.slug}`)}
                    onClick={(e) => go(e, buildPath(locale, `region/${r.slug}`))}
                    className="hover:text-[#1E3A5F] transition-colors"
                  >
                    {r.regionName} ({r.getDestinations().length})
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-900">
              Where to Go by Month
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-600">
              {MONTHS.map((m) => (
                <li key={m}>
                  <a
                    href={buildPath(locale, `where-to-go-in/${m}`)}
                    onClick={(e) => go(e, buildPath(locale, `where-to-go-in/${m}`))}
                    className="hover:text-[#1E3A5F] transition-colors"
                  >
                    {t.monthsShort[m]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-900">
              Editorial & Trust
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <a href={buildPath(locale, 'about')} onClick={(e) => go(e, buildPath(locale, 'about'))} className="hover:text-[#1E3A5F]">
                  {t.about}
                </a>
              </li>
              <li>
                <a href={buildPath(locale, 'methodology')} onClick={(e) => go(e, buildPath(locale, 'methodology'))} className="hover:text-[#1E3A5F]">
                  {t.methodology}
                </a>
              </li>
              <li>
                <a href={buildPath(locale, 'contact')} onClick={(e) => go(e, buildPath(locale, 'contact'))} className="hover:text-[#1E3A5F]">
                  {t.contact}
                </a>
              </li>
              <li>
                <a href={buildPath(locale, 'privacy-policy')} onClick={(e) => go(e, buildPath(locale, 'privacy-policy'))} className="hover:text-[#1E3A5F]">
                  {t.privacyPolicy}
                </a>
              </li>
              <li>
                <a href={buildPath(locale, 'terms')} onClick={(e) => go(e, buildPath(locale, 'terms'))} className="hover:text-[#1E3A5F]">
                  {t.terms}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026–2027 bestmonthtovisit.net. All climate averages are editorial reference normals.</p>
          <p>Built for clear, independent travel planning.</p>
        </div>
      </div>
    </footer>
  );
}
