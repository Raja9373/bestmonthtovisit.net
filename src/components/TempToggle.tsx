import type { TempUnit } from '../types/travel.ts';

interface TempToggleProps {
  unit: TempUnit;
  onChange: (u: TempUnit) => void;
}

export function TempToggle({ unit, onChange }: TempToggleProps) {
  return (
    <div
      role="group"
      aria-label="Temperature unit"
      className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium"
    >
      <button
        type="button"
        onClick={() => onChange('C')}
        className={`rounded px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          unit === 'C'
            ? 'bg-white text-[#0F172A] shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        °C
      </button>
      <button
        type="button"
        onClick={() => onChange('F')}
        className={`rounded px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          unit === 'F'
            ? 'bg-white text-[#0F172A] shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        °F
      </button>
    </div>
  );
}
