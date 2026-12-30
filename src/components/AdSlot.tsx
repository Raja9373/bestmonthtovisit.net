import React from 'react';
import { ADSENSE_CLIENT } from '../i18n/config';

interface AdSlotProps {
  format?: 'horizontal' | 'rectangle';
  slotId?: string;
}

export const AdSlot: React.FC<AdSlotProps> = ({ format = 'horizontal', slotId = 'auto' }) => {
  const heightClass = format === 'rectangle' ? 'min-h-[250px]' : 'min-h-[96px]';

  return (
    <aside
      aria-label="Advertisement"
      className={`my-8 flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-100/70 px-4 py-3 text-center no-print ${heightClass}`}
      data-ad-client={ADSENSE_CLIENT}
      data-ad-slot={slotId}
    >
      <span className="font-sans text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        Advertisement
      </span>
    </aside>
  );
};
