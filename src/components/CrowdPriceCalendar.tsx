import type { LocaleCode, MonthlyData, MonthSlug } from '../types/travel.ts';
import { getTranslations } from '../i18n/translations.ts';
import { computeComfortScore, getSeasonStyle } from '../utils/scoring.ts';

interface CrowdPriceCalendarProps {
  months: MonthlyData[];
  locale: LocaleCode;
  activeMonth?: MonthSlug;
  onSelectMonth?: (month: MonthSlug) => void;
}

export function CrowdPriceCalendar({
  months,
  locale,
  activeMonth,
  onSelectMonth,
}: CrowdPriceCalendarProps) {
  const t = getTranslations(locale);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
        {months.map((m) => {
          const score = computeComfortScore(m);
          const style = getSeasonStyle(m.season);
          const isActive = activeMonth === m.month;

          return (
            <button
              key={m.month}
              type="button"
              onClick={() => onSelectMonth?.(m.month)}
              className={`group flex flex-col items-stretch rounded-md border p-2.5 text-start transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#1E3A5F] bg-[#EFF6FF]'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className="text-xs font-semibold text-slate-900">
                {t.monthsShort[m.month]}
              </span>
              <span className={`mt-1 text-[10px] font-medium leading-tight ${style.text}`}>
                {m.season === 'peak'
                  ? t.peakLabel
                  : m.season === 'shoulder'
                  ? t.shoulderLabel
                  : m.season === 'avoid'
                  ? t.avoidLabel
                  : t.offLabel}
              </span>

              {/* Comfort / Crowd / Price mini horizontal bars */}
              <div className="mt-2.5 space-y-1.5" dir="ltr">
                <div>
                  <div className="flex justify-between font-mono text-[9px] text-slate-500 tabular-nums">
                    <span>C</span>
                    <span>{m.crowdIndex}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-sm bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-sm bg-[#1E3A5F]"
                      style={{ width: `${m.crowdIndex}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-mono text-[9px] text-slate-500 tabular-nums">
                    <span>$</span>
                    <span>{m.priceIndex}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-sm bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-sm bg-[#B45309]"
                      style={{ width: `${m.priceIndex}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-2.5 border-t border-slate-100 pt-1.5 font-mono text-[10px] text-slate-700 tabular-nums">
                {score}/100
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-3 rounded-sm bg-[#1E3A5F]" aria-hidden="true" />
          <span>C = {t.crowdIndex} (100 busiest)</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-3 rounded-sm bg-[#B45309]" aria-hidden="true" />
          <span>$ = {t.priceIndex} (100 priciest)</span>
        </span>
        <span className="text-slate-500">Bottom number: Travel Comfort Score</span>
      </div>
    </div>
  );
}
