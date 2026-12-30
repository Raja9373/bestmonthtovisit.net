import React from 'react';
import { TempUnit } from '../utils/scoring';

interface TempToggleProps {
  unit: TempUnit;
  onChange: (u: TempUnit) => void;
}

export const TempToggle: React.FC<TempToggleProps> = ({ unit, onChange }) => (
  <div className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-slate-100 p-0.5 text-xs font-mono font-semibold" role="group" aria-label="Temperature unit">
    {(['C', 'F'] as TempUnit[]).map((u) => (
      <button
        key={u}
        type="button"
        onClick={() => onChange(u)}
        className={`h-full rounded-md px-2.5 transition-colors ${
          unit === u ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        °{u}
      </button>
    ))}
  </div>
);
