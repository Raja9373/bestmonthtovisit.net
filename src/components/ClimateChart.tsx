import React from 'react';
import { MONTH_SHORT } from '../i18n/config';
import { MonthlyData } from '../types/travel';
import { TempUnit, cToF } from '../utils/scoring';

interface ClimateChartProps {
  monthly: MonthlyData[];
  unit: TempUnit;
  title?: string;
}

export const ClimateChart: React.FC<ClimateChartProps> = ({
  monthly,
  unit,
  title = 'Temperature & Rainfall Across 12 Months',
}) => {
  const temps = monthly.flatMap((m) => [unit === 'F' ? cToF(m.highC) : m.highC, unit === 'F' ? cToF(m.lowC) : m.lowC]);
  const minT = Math.floor((Math.min(...temps) - 4) / 5) * 5;
  const maxT = Math.ceil((Math.max(...temps) + 4) / 5) * 5;
  const maxRain = Math.max(100, ...monthly.map((m) => m.rainMm));

  const w = 680;
  const h = 230;
  const padL = 44;
  const padR = 44;
  const padT = 22;
  const padB = 34;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const step = innerW / 12;

  const yTemp = (v: number) => padT + innerH - ((v - minT) / Math.max(maxT - minT, 1)) * innerH;
  const yRain = (mm: number) => padT + innerH - (mm / maxRain) * innerH;

  const highPoints = monthly.map((m, i) => `${padL + step * i + step / 2},${yTemp(unit === 'F' ? cToF(m.highC) : m.highC)}`).join(' ');
  const lowPoints = monthly.map((m, i) => `${padL + step * i + step / 2},${yTemp(unit === 'F' ? cToF(m.lowC) : m.lowC)}`).join(' ');

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-editorial text-lg font-bold text-slate-900">{title}</h3>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-4 rounded-sm bg-sky-200" aria-hidden="true" /> Rain (mm)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-rose-600" aria-hidden="true" /> High °{unit}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-sky-700" aria-hidden="true" /> Low °{unit}
          </span>
        </div>
      </div>

      <div className="mt-3 overflow-x-auto" dir="ltr">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full min-w-[520px]" role="img" aria-label={title}>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = padT + innerH * (1 - t);
            const tVal = Math.round(minT + (maxT - minT) * t);
            return (
              <g key={t}>
                <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#64748b" fontFamily="IBM Plex Mono, monospace">
                  {tVal}°
                </text>
              </g>
            );
          })}

          {/* Rainfall bars */}
          {monthly.map((m, i) => {
            const barW = step * 0.52;
            const x = padL + step * i + (step - barW) / 2;
            const y = yRain(m.rainMm);
            return (
              <rect
                key={m.month}
                x={x}
                y={y}
                width={barW}
                height={Math.max(0, padT + innerH - y)}
                rx="3"
                fill="#bae6fd"
              />
            );
          })}

          {/* Low & High temperature lines */}
          <polyline fill="none" stroke="#0369a1" strokeWidth="2.5" points={lowPoints} />
          <polyline fill="none" stroke="#e11d48" strokeWidth="2.5" points={highPoints} />

          {/* Month labels */}
          {monthly.map((m, i) => (
            <text
              key={m.month}
              x={padL + step * i + step / 2}
              y={h - 10}
              textAnchor="middle"
              fontSize="11"
              fill="#334155"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {MONTH_SHORT[m.month]}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
};
