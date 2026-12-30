import React from 'react';
import { ArrowRight } from 'lucide-react';
import { MONTH_SHORT } from '../i18n/config';
import { Destination, LocaleCode } from '../types/travel';
import { TempUnit, buildPath, formatTemp } from '../utils/scoring';

interface DestinationCardProps {
  locale: LocaleCode;
  destination: Destination;
  unit: TempUnit;
  onNavigate: (path: string) => void;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  locale,
  destination,
  unit,
  onNavigate,
}) => {
  const href = buildPath(locale, `best-time-to-visit/${destination.slug}`);
  const peakM = destination.monthly.find((m) => m.month === destination.bestMonths[0]) || destination.monthly[0];

  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(href);
      }}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-sky-600/70 hover:shadow-sm"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500">{destination.country}</p>
            <h3 className="mt-0.5 font-editorial text-lg font-bold text-slate-900 group-hover:text-sky-800">
              {destination.name}
            </h3>
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-emerald-800">
            {peakM.comfortScore}/100
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-600">
          Best: <span className="font-medium text-slate-900">{destination.bestMonths.map((m) => MONTH_SHORT[m]).join(', ')}</span>
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs font-mono tabular-nums text-slate-600">
        <span>
          {formatTemp(peakM.highC, unit)} · ${destination.avgDailyBudgetUsd}/d
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-700 rtl:rotate-180" aria-hidden="true" />
      </div>
    </a>
  );
};
