import { useState } from 'react';
import type { LocaleCode, MonthlyData, MonthSlug, TempUnit } from '../types/travel.ts';
import { getTranslations } from '../i18n/translations.ts';
import { formatTemp } from '../utils/scoring.ts';

interface ClimateChartProps {
  months: MonthlyData[];
  unit: TempUnit;
  locale: LocaleCode;
  activeMonth?: MonthSlug;
  onSelectMonth?: (month: MonthSlug) => void;
}

export function ClimateChart({
  months,
  unit,
  locale,
  activeMonth,
  onSelectMonth,
}: ClimateChartProps) {
  const t = getTranslations(locale);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 720;
  const height = 270;
  const padL = 44;
  const padR = 44;
  const padT = 24;
  const padB = 40;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const allTemps = months.flatMap((m) => [m.lowC, m.highC]);
  const minTemp = Math.min(-5, Math.floor((Math.min(...allTemps) - 3) / 5) * 5);
  const maxTemp = Math.max(30, Math.ceil((Math.max(...allTemps) + 3) / 5) * 5);
  const tempSpan = Math.max(10, maxTemp - minTemp);

  const maxRainDays = Math.max(20, Math.ceil(Math.max(...months.map((m) => m.rainDays)) / 5) * 5);

  const xFor = (i: number) => padL + (i + 0.5) * (innerW / 12);
  const yTemp = (c: number) => padT + innerH - ((c - minTemp) / tempSpan) * innerH;
  const yRain = (d: number) => padT + innerH - (d / maxRainDays) * (innerH * 0.6);

  const highPoints = months.map((m, i) => `${xFor(i).toFixed(1)},${yTemp(m.highC).toFixed(1)}`);
  const lowPoints = months.map((m, i) => `${xFor(i).toFixed(1)},${yTemp(m.lowC).toFixed(1)}`);

  const areaPath = [
    `M ${xFor(0).toFixed(1)} ${yTemp(months[0].highC).toFixed(1)}`,
    ...months.slice(1).map((m, i) => `L ${xFor(i + 1).toFixed(1)} ${yTemp(m.highC).toFixed(1)}`),
    ...months
      .slice()
      .reverse()
      .map((m, ri) => {
        const i = 11 - ri;
        return `L ${xFor(i).toFixed(1)} ${yTemp(m.lowC).toFixed(1)}`;
      }),
    'Z',
  ].join(' ');

  const gridTemps = [minTemp, Math.round(minTemp + tempSpan / 3), Math.round(minTemp + (2 * tempSpan) / 3), maxTemp];
  const focusedIdx = hoveredIdx !== null ? hoveredIdx : activeMonth ? months.findIndex((m) => m.month === activeMonth) : -1;
  const focused = focusedIdx >= 0 ? months[focusedIdx] : null;

  return (
    <div className="w-full" dir="ltr">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-[#1E3A5F]" aria-hidden="true" />
            <span>{t.highTemp} / {t.lowTemp}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#93C5FD]" aria-hidden="true" />
            <span>{t.rainfall} ({t.dayUnit})</span>
          </span>
        </div>
        {focused && (
          <div className="font-mono text-xs text-slate-800 tabular-nums">
            <span className="font-semibold text-[#1E3A5F]">{t.months[focused.month]}</span>
            {' · '}
            {formatTemp(focused.highC, unit)} / {formatTemp(focused.lowC, unit)}
            {' · '}
            {focused.rainDays} rain days
            {' · '}
            {focused.humidityPct}% RH
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="12-month temperature and rainfall chart"
          className="h-auto w-full min-w-[540px]"
        >
          {/* Horizontal gridlines */}
          {gridTemps.map((gt) => (
            <g key={gt}>
              <line
                x1={padL}
                x2={width - padR}
                y1={yTemp(gt)}
                y2={yTemp(gt)}
                stroke="#E2E8F0"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 8}
                y={yTemp(gt) + 4}
                textAnchor="end"
                className="fill-slate-500 font-mono text-[10px]"
              >
                {unit === 'F' ? `${Math.round((gt * 9) / 5 + 32)}°` : `${gt}°`}
              </text>
            </g>
          ))}

          {/* Right Y axis rain ticks */}
          {[0, Math.round(maxRainDays / 2), maxRainDays].map((rd) => (
            <text
              key={rd}
              x={width - padR + 8}
              y={yRain(rd) + 4}
              textAnchor="start"
              className="fill-slate-400 font-mono text-[10px]"
            >
              {rd}d
            </text>
          ))}

          {/* Rain bars */}
          {months.map((m, i) => {
            const barW = innerW / 12 * 0.42;
            const bx = xFor(i) - barW / 2;
            const by = yRain(m.rainDays);
            const bh = padT + innerH - by;
            const isActive = i === focusedIdx;
            return (
              <rect
                key={`rain-${m.month}`}
                x={bx}
                y={by}
                width={barW}
                height={Math.max(2, bh)}
                rx={2}
                fill={isActive ? '#2563EB' : '#BFDBFE'}
                opacity={isActive ? 0.85 : 0.7}
              />
            );
          })}

          {/* Temperature comfort band */}
          <path d={areaPath} fill="#1E3A5F" fillOpacity={0.12} />

          {/* High & Low Lines */}
          <polyline
            fill="none"
            stroke="#1E3A5F"
            strokeWidth={2.25}
            strokeLinejoin="round"
            strokeLinecap="round"
            points={highPoints.join(' ')}
          />
          <polyline
            fill="none"
            stroke="#64748B"
            strokeWidth={1.75}
            strokeDasharray="4 3"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={lowPoints.join(' ')}
          />

          {/* Interactive Points & Labels */}
          {months.map((m, i) => {
            const x = xFor(i);
            const isActive = i === focusedIdx;
            return (
              <g
                key={m.month}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelectMonth?.(m.month)}
                className={onSelectMonth ? 'cursor-pointer' : ''}
              >
                <rect
                  x={padL + i * (innerW / 12)}
                  y={padT}
                  width={innerW / 12}
                  height={innerH + padB}
                  fill="transparent"
                />
                {isActive && (
                  <line
                    x1={x}
                    x2={x}
                    y1={padT}
                    y2={padT + innerH}
                    stroke="#1E3A5F"
                    strokeOpacity={0.25}
                  />
                )}
                <circle
                  cx={x}
                  cy={yTemp(m.highC)}
                  r={isActive ? 4.5 : 3}
                  fill={isActive ? '#0F172A' : '#1E3A5F'}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />
                <circle
                  cx={x}
                  cy={yTemp(m.lowC)}
                  r={isActive ? 3.5 : 2.2}
                  fill="#64748B"
                />
                <text
                  x={x}
                  y={height - 14}
                  textAnchor="middle"
                  className={`font-sans text-[11px] ${
                    isActive ? 'fill-[#0F172A] font-semibold' : 'fill-slate-600'
                  }`}
                >
                  {t.monthsShort[m.month]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
