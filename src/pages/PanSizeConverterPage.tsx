import React, { useEffect, useState } from 'react';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FAQSection } from '../components/FAQSection';
import { QuickAnswerBox } from '../components/QuickAnswerBox';
import { PAN_PRESETS } from '../data';
import { SITE_URL } from '../i18n/config';
import { getTranslations } from '../i18n/translations';
import { FAQItem, LocaleCode } from '../types/baking';
import { PanShape, PanSpec, buildPath, formatNumber, panAreaSqCm, panVolumeMl } from '../utils/baking';
import { applySeoHead } from '../utils/seo';

interface PanSizeConverterPageProps {
  locale: LocaleCode;
  onNavigate: (path: string) => void;
}

const TITLE = 'Baking Pan Size Converter 2027: Scale Batter & Volumes';
const DESC =
  'Convert baking recipes between round, square, rectangular, and bundt pans. Get exact batter multipliers, surface areas, and 2027 visual SVG sizing.';
const QUICK_ANSWER =
  'To convert a cake recipe from one pan to another, divide your target pan area by the original pan area. For example, scaling an 8-inch round cake (324 sq cm) up to a 9-inch round pan (410 sq cm) gives a 1.27x multiplier—increase every ingredient by roughly 25 percent.';

const FAQS: FAQItem[] = [
  {
    q: 'Can I swap an 8-inch square pan for a 9-inch round pan?',
    a: 'Yes. An 8×8-inch square pan holds about 413 sq cm (64 sq in), while a 9-inch round pan holds about 410 sq cm (63.6 sq in). They are nearly identical at a 0.99x multiplier with almost no baking time change.',
  },
  {
    q: 'How should I adjust baking time when changing pan sizes?',
    a: 'Shallower pans with larger surface area bake faster—start checking 5–10 minutes early. Deeper pans (like switching a 9×13-inch sheet cake into a Bundt pan) take longer and often benefit from dropping oven heat by 15°C / 25°F.',
  },
  {
    q: 'How full should I fill a cake pan with batter?',
    a: 'Fill most cake pans between one-half and two-thirds full so leavened batter rises smoothly without overflowing the rim during oven spring.',
  },
];

function PanSvgShape({ spec, cx, cy, scale }: { spec: PanSpec; cx: number; cy: number; scale: number }) {
  const cmFactor = spec.unit === 'in' ? 2.54 : 1;
  const w = spec.dim1 * cmFactor * scale;
  const h = (spec.shape === 'rectangle' ? spec.dim2 : spec.dim1) * cmFactor * scale;

  if (spec.shape === 'round') {
    return (
      <circle
        cx={cx}
        cy={cy}
        r={w / 2}
        fill="#fef3c7"
        stroke="#9a3412"
        strokeWidth="2.5"
      />
    );
  }
  if (spec.shape === 'bundt') {
    return (
      <g>
        <circle cx={cx} cy={cy} r={w / 2} fill="#fef3c7" stroke="#9a3412" strokeWidth="2.5" />
        <circle cx={cx} cy={cy} r={(w / 2) * 0.34} fill="#ffffff" stroke="#9a3412" strokeWidth="2" strokeDasharray="3 2" />
      </g>
    );
  }
  return (
    <rect
      x={cx - w / 2}
      y={cy - h / 2}
      width={w}
      height={h}
      rx="6"
      fill="#fef3c7"
      stroke="#9a3412"
      strokeWidth="2.5"
    />
  );
}

export const PanSizeConverterPage: React.FC<PanSizeConverterPageProps> = ({ locale, onNavigate }) => {
  const t = getTranslations(locale);
  const [source, setSource] = useState<PanSpec>({ shape: 'round', dim1: 8, dim2: 8, depth: 2, unit: 'in' });
  const [target, setTarget] = useState<PanSpec>({ shape: 'round', dim1: 9, dim2: 9, depth: 2, unit: 'in' });

  useEffect(() => {
    applySeoHead({
      title: TITLE,
      description: DESC,
      locale,
      subpath: 'pan-size-converter',
      webAppName: 'Baking Pan Size & Batter Scaling Converter',
      webAppDescription: DESC,
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}${buildPath(locale, '')}` },
        { name: 'Pan Size Converter', url: `${SITE_URL}${buildPath(locale, 'pan-size-converter')}` },
      ],
      faqs: FAQS,
    });
  }, [locale]);

  const srcArea = panAreaSqCm(source);
  const tgtArea = panAreaSqCm(target);
  const srcVol = panVolumeMl(source);
  const tgtVol = panVolumeMl(target);
  const areaMultiplier = srcArea > 0 ? tgtArea / srcArea : 1;
  const volMultiplier = srcVol > 0 ? tgtVol / srcVol : 1;

  const maxDimCm = Math.max(
    source.dim1 * (source.unit === 'in' ? 2.54 : 1),
    (source.shape === 'rectangle' ? source.dim2 : source.dim1) * (source.unit === 'in' ? 2.54 : 1),
    target.dim1 * (target.unit === 'in' ? 2.54 : 1),
    (target.shape === 'rectangle' ? target.dim2 : target.dim1) * (target.unit === 'in' ? 2.54 : 1),
    15
  );
  const svgScale = 128 / maxDimCm;

  const renderPanInputs = (
    label: string,
    spec: PanSpec,
    setSpec: React.Dispatch<React.SetStateAction<PanSpec>>
  ) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-editorial text-lg font-bold text-slate-900">{label}</h2>
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {(['in', 'cm'] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setSpec({ ...spec, unit: u, dim1: u === 'cm' ? Math.round(spec.dim1 * 2.54) : Math.round((spec.dim1 / 2.54) * 2) / 2, dim2: u === 'cm' ? Math.round(spec.dim2 * 2.54) : Math.round((spec.dim2 / 2.54) * 2) / 2, depth: u === 'cm' ? Math.round(spec.depth * 2.54) : Math.round((spec.depth / 2.54) * 2) / 2 })}
              className={`rounded px-2.5 py-1 font-mono font-semibold ${
                spec.unit === u ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {PAN_PRESETS.slice(0, 6).map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => setSpec({ shape: preset.shape, dim1: preset.dim1, dim2: preset.dim2, depth: preset.depth, unit: preset.unit })}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-amber-700/60"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Shape
          </label>
          <select
            value={spec.shape}
            onChange={(e) => setSpec({ ...spec, shape: e.target.value as PanShape })}
            className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900"
          >
            <option value="round">Round Pan</option>
            <option value="square">Square Pan</option>
            <option value="rectangle">Rectangular Pan</option>
            <option value="bundt">Bundt / Tube Pan</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            {spec.shape === 'round' || spec.shape === 'bundt' ? `Diameter (${spec.unit})` : `Width (${spec.unit})`}
          </label>
          <input
            type="number"
            min={1}
            step={0.5}
            value={spec.dim1}
            onChange={(e) => setSpec({ ...spec, dim1: Math.max(1, Number(e.target.value) || 1) })}
            className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-base tabular-nums text-slate-900"
          />
        </div>

        {spec.shape === 'rectangle' ? (
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Length ({spec.unit})
            </label>
            <input
              type="number"
              min={1}
              step={0.5}
              value={spec.dim2}
              onChange={(e) => setSpec({ ...spec, dim2: Math.max(1, Number(e.target.value) || 1) })}
              className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-base tabular-nums text-slate-900"
            />
          </div>
        ) : (
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Depth ({spec.unit})
            </label>
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={spec.depth}
              onChange={(e) => setSpec({ ...spec, depth: Math.max(0.5, Number(e.target.value) || 0.5) })}
              className="h-11 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-mono text-base tabular-nums text-slate-900"
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: 'Home', href: buildPath(locale, '') },
          { label: 'Pan Size Converter' },
        ]}
        onNavigate={onNavigate}
      />

      <h1 className="font-editorial text-3xl font-bold text-slate-900 sm:text-4xl">
        Baking Pan Size &amp; Batter Scaling Converter
      </h1>
      <QuickAnswerBox label={t.quickAnswerLabel} text={QUICK_ANSWER} />

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {renderPanInputs('Original Recipe Pan', source, setSource)}
        {renderPanInputs('Your Target Pan', target, setTarget)}
      </div>

      {/* Scaling Readout */}
      <section className="mt-6 rounded-2xl bg-slate-900 p-6 text-white">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Area Multiplier (Same Depth)</p>
            <p className="mt-1 font-mono text-4xl font-semibold tabular-nums text-amber-400">
              {formatNumber(areaMultiplier, 2)}×
            </p>
            <p className="mt-1 text-xs text-slate-300">Multiply every ingredient by this factor</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Total Volume Multiplier</p>
            <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">
              {formatNumber(volMultiplier, 2)}×
            </p>
            <p className="mt-1 text-xs text-slate-300">Accounts for pan height difference</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Surface Area / Volume</p>
            <p className="mt-1 font-mono text-sm tabular-nums text-slate-200">
              Original: {formatNumber(srcArea, 0)} cm² ({formatNumber(srcVol, 0)} mL)
            </p>
            <p className="mt-1 font-mono text-sm tabular-nums text-slate-200">
              Target: {formatNumber(tgtArea, 0)} cm² ({formatNumber(tgtVol, 0)} mL)
            </p>
          </div>
        </div>
      </section>

      {/* Live Proportional SVG Comparison */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-editorial text-xl font-bold text-slate-900">
          Proportional Overhead Pan Comparison
        </h2>
        <div className="mt-4 overflow-x-auto" dir="ltr">
          <svg
            viewBox="0 0 600 200"
            className="h-auto w-full min-w-[440px]"
            role="img"
            aria-label="Proportional comparison diagram between original baking pan and target baking pan"
          >
            <PanSvgShape spec={source} cx={170} cy={95} scale={svgScale} />
            <text x="170" y="185" textAnchor="middle" fontSize="12" fontWeight="600" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">
              Original: {source.shape === 'rectangle' ? `${source.dim1}×${source.dim2}` : source.dim1} {source.unit} {source.shape}
            </text>

            <text x="300" y="100" textAnchor="middle" fontSize="22" fill="#64748b" fontFamily="IBM Plex Mono, monospace">
              →
            </text>

            <PanSvgShape spec={target} cx={430} cy={95} scale={svgScale} />
            <text x="430" y="185" textAnchor="middle" fontSize="12" fontWeight="600" fill="#9a3412" fontFamily="Plus Jakarta Sans, sans-serif">
              Target: {target.shape === 'rectangle' ? `${target.dim1}×${target.dim2}` : target.dim1} {target.unit} {target.shape}
            </text>
          </svg>
        </div>
      </section>

      <AdSlot format="horizontal" slotId="pan-mid" />
      <FAQSection heading={t.faqHeading} faqs={FAQS} />
    </div>
  );
};
