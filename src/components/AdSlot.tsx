import { ADSENSE_CLIENT } from '../i18n/config.ts';

interface AdSlotProps {
  slotId: string;
  label?: string;
  format?: 'horizontal' | 'rectangle';
}

/**
 * CLS-safe responsive Google AdSense container.
 * Uses publisher ID ca-pub-9048615701580913.
 * Reserves stable vertical height to prevent layout shifts.
 */
export function AdSlot({
  slotId,
  label = 'Advertisement',
  format = 'horizontal',
}: AdSlotProps) {
  const heightClass = format === 'rectangle' ? 'min-h-[250px]' : 'min-h-[96px]';

  return (
    <aside
      aria-label={label}
      className={`no-print my-10 flex w-full flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 ${heightClass}`}
    >
      <span className="text-[11px] font-medium tracking-wider text-slate-400">
        {label}
      </span>
      <ins
        className="adsbygoogle block w-full"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
