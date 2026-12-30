import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Destination, LocaleCode, MonthSlug, TempUnit } from '../types/travel.ts';
import { getDestinationImage } from '../data/images.ts';
import { getTranslations } from '../i18n/translations.ts';
import {
  buildPath,
  computeComfortScore,
  formatTemp,
  getDestinationMonth,
  getSeasonStyle,
} from '../utils/scoring.ts';
import { ComfortScoreBadge } from './ComfortScoreBadge.tsx';

interface DestinationCardProps {
  destination: Destination;
  month: MonthSlug;
  locale: LocaleCode;
  unit: TempUnit;
  onNavigate: (path: string) => void;
}

const ACCENT_VISUALS: Record<Destination['accentTone'], { bg: string; stroke: string; accent: string }> = {
  lapis: { bg: 'from-[#1E3A5F] to-[#2F5380]', stroke: '#93C5FD', accent: '#DBEAFE' },
  teal: { bg: 'from-[#0F4C5C] to-[#1D7874]', stroke: '#99F6E4', accent: '#CCFBF1' },
  slate: { bg: 'from-[#1E293B] to-[#334155]', stroke: '#CBD5E1', accent: '#F1F5F9' },
  ochre: { bg: 'from-[#78350F] to-[#9A3412]', stroke: '#FCD34D', accent: '#FEF3C7' },
  forest: { bg: 'from-[#14532D] to-[#1E6B3E]', stroke: '#86EFAC', accent: '#DCFCE7' },
  burgundy: { bg: 'from-[#6B1D2F] to-[#882B3E]', stroke: '#FDA4AF', accent: '#FFE4E6' },
};

function EditorialPosterFallback({ destination }: { destination: Destination }) {
  const palette = ACCENT_VISUALS[destination.accentTone];
  const latStr = `${Math.abs(destination.coordinates.lat).toFixed(1)}°${destination.coordinates.lat >= 0 ? 'N' : 'S'}`;
  const lngStr = `${Math.abs(destination.coordinates.lng).toFixed(1)}°${destination.coordinates.lng >= 0 ? 'E' : 'W'}`;

  return (
    <div className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br ${palette.bg} p-5 text-white`}>
      <svg
        viewBox="0 0 320 200"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        aria-hidden="true"
      >
        <path
          d="M-10,145 Q60,95 140,125 T330,90"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1.2"
        />
        <path
          d="M-10,165 Q80,120 170,142 T330,118"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1"
        />
        <path
          d="M-10,185 Q95,145 190,160 T330,142"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.9"
        />
        <circle cx="265" cy="48" r="24" fill="none" stroke={palette.accent} strokeWidth="0.8" />
      </svg>
      <div className="relative flex items-center justify-between text-[11px] font-mono text-white/80">
        <span>{destination.region}</span>
        <span>{latStr}, {lngStr}</span>
      </div>
      <div className="relative">
        <div className="font-serif text-2xl font-semibold tracking-tight text-white">
          {destination.name}
        </div>
        <div className="mt-0.5 text-xs text-white/80">{destination.climateZone}</div>
      </div>
    </div>
  );
}

export function DestinationCard({
  destination,
  month,
  locale,
  unit,
  onNavigate,
}: DestinationCardProps) {
  const t = getTranslations(locale);
  const [imgError, setImgError] = useState(false);
  const mData = getDestinationMonth(destination, month);
  const score = computeComfortScore(mData);
  const seasonStyle = getSeasonStyle(mData.season);
  const href = buildPath(locale, `best-time-to-visit/${destination.slug}/${month}`);

  const resolvedImage = getDestinationImage(destination.slug) ?? destination.imageUrl;

  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(href);
      }}
      className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-colors hover:border-[#1E3A5F]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {resolvedImage && !imgError ? (
          <>
            <img
              src={resolvedImage}
              alt={`${destination.name}, ${destination.country} editorial landscape`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            <div className="absolute bottom-3 start-3 end-3 flex items-end justify-between text-white">
              <div>
                <div className="font-serif text-xl font-semibold leading-tight drop-shadow-sm">
                  {destination.name}
                </div>
                <div className="text-xs text-white/90">{destination.country}</div>
              </div>
            </div>
          </>
        ) : (
          <EditorialPosterFallback destination={destination} />
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        {/* Clean unboxed metadata row */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <span>{destination.country}</span>
          <span aria-hidden="true">·</span>
          <span className={`font-medium ${seasonStyle.text}`}>
            {mData.season === 'peak'
              ? t.peakLabel
              : mData.season === 'shoulder'
              ? t.shoulderLabel
              : mData.season === 'avoid'
              ? t.avoidLabel
              : t.offLabel}
          </span>
        </div>

        <p className="mt-2 text-sm leading-snug text-slate-700 line-clamp-2">
          {destination.tagline}
        </p>

        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="font-mono text-xs text-slate-700 tabular-nums">
            {formatTemp(mData.highC, unit)} / {formatTemp(mData.lowC, unit)}
            <span className="text-slate-400"> · </span>
            {mData.rainDays}d rain
          </div>
          <ComfortScoreBadge score={score} />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs font-medium text-[#1E3A5F]">
          <span>${destination.avgDailyBudgetUsd}/day avg</span>
          <span className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
            {t.monthsShort[month]} guide
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
          </span>
        </div>
      </div>
    </a>
  );
}
