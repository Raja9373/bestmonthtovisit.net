import { getComfortBand } from '../utils/scoring.ts';

interface ComfortScoreBadgeProps {
  score: number;
  label?: string;
  size?: 'sm' | 'lg';
}

export function ComfortScoreBadge({
  score,
  label = 'Travel Comfort Score',
  size = 'sm',
}: ComfortScoreBadgeProps) {
  const band = getComfortBand(score);

  if (size === 'lg') {
    return (
      <div
        className={`inline-flex items-center gap-4 rounded-lg border px-4 py-3 ${band.bgClass} ${band.borderClass}`}
      >
        <div className="font-mono text-3xl font-semibold leading-none tabular-nums text-[#0F172A]">
          {score}
          <span className="text-sm font-normal text-slate-500">/100</span>
        </div>
        <div className="text-xs leading-snug">
          <div className="font-medium text-slate-600">{label}</div>
          <div className={`font-semibold ${band.textClass}`}>{band.label} conditions</div>
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex items-baseline gap-1.5 font-mono tabular-nums text-xs">
      <span className="font-semibold text-[#0F172A]">{score}</span>
      <span className="text-slate-400">/100</span>
      <span className={`font-sans font-medium ${band.textClass}`}>{band.label}</span>
    </div>
  );
}
