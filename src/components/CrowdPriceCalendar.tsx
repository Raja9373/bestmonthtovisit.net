import React from 'react';
import { MONTH_SHORT } from '../i18n/config';
import { LocaleCode, MonthlyData } from '../types/travel';
import { buildPath, scoreLabel } from '../utils/scoring';

interface CrowdPriceCalendarProps {
  locale: LocaleCode;
  destSlug: string;
  monthly: MonthlyData[];
  onNavigate: (path: string) => void;
}

export const CrowdPriceCalendar: React.FC<CrowdPriceCalendarProps> = ({
  locale,
  destSlug,
  monthly,
  onNavigate,
}) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5">
    <h3 className="font-editorial text-lg font-bold text-slate-900">Month-by-Month Comfort, Crowds &amp; Cost</h3>
    <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
      {monthly.map((m) => {
        const badge = scoreLabel(m.comfortScore);
        const href = buildPath(locale, `best-time-to-visit/${destSlug}/${m.month}`);
        return (
          <a
            key={m.month}
            href={href}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(href);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 hover:border-sky-600 hover:bg-white transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="font-sans text-sm font-semibold text-slate-900">{MONTH_SHORT[m.month]}</span>
              <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${badge.colorClass}`}>
                {m.comfortScore}
              </span>
            </div>
            <div className="mt-2 space-y-1 text-[11px] font-mono tabular-nums text-slate-600">
              <div className="flex justify-between">
                <span>Crowds</span>
                <span>{m.crowdIndex}/100</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="h-full bg-slate-700" style={{ width: `${m.crowdIndex}%` }} />
              </div>
              <div className="flex justify-between pt-0.5">
                <span>Budget</span>
                <span>{m.priceIndex}/100</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div className="h-full bg-sky-700" style={{ width: `${m.priceIndex}%` }} />
              </div>
            </div>
          </a>
        );
      })}
    </div>
  </div>
);
