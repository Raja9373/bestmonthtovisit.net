import { CupStandard, DensitySource, Ingredient, LocaleCode } from '../types/baking';

export const CUP_VOLUME_ML: Record<CupStandard, number> = {
  'us-customary': 236.59,
  'us-legal': 240,
  metric: 250,
  'uk-imperial': 284.13,
  japanese: 200,
};

export const CUP_STANDARD_LABELS: Record<CupStandard, { label: string; short: string; ml: string }> = {
  'us-customary': { label: 'US Customary Cup', short: 'US Cup', ml: '236.59 mL' },
  'us-legal': { label: 'US Legal (FDA) Cup', short: 'US Legal', ml: '240 mL' },
  metric: { label: 'Metric Cup (AU/CA/NZ)', short: 'Metric Cup', ml: '250 mL' },
  'uk-imperial': { label: 'UK Imperial Cup', short: 'UK Cup', ml: '284.13 mL' },
  japanese: { label: 'Japanese Cup (Go)', short: 'JP Cup', ml: '200 mL' },
};

export function buildPath(locale: LocaleCode, subpath = ''): string {
  const clean = subpath.replace(/^\/+|\/+$/g, '');
  if (!clean) return `/${locale}/`;
  return `/${locale}/${clean}/`;
}

export function formatNumber(value: number, maxDecimals = 1): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Number(value.toFixed(maxDecimals));
  // Strictly Western numerals (0-9) via en-US locale regardless of RTL/script
  return rounded.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}

export function getGramsPerCup(
  ingredient: Ingredient,
  standard: CupStandard = 'us-customary',
  source: DensitySource = 'standard'
): number {
  if (source === 'king-arthur' && standard === 'us-customary') {
    return ingredient.kingArthurGramsPerCup;
  }
  if (source === 'usda' && standard === 'us-customary') {
    return ingredient.usdaGramsPerCup;
  }

  let baseUs = ingredient.gramsPerUsCup;
  if (source === 'king-arthur') baseUs = ingredient.kingArthurGramsPerCup;
  if (source === 'usda') baseUs = ingredient.usdaGramsPerCup;

  if (source === 'standard') {
    switch (standard) {
      case 'us-legal':
        return ingredient.gramsPerUsLegalCup;
      case 'metric':
        return ingredient.gramsPerMetricCup;
      case 'uk-imperial':
        return ingredient.gramsPerUkCup;
      case 'japanese':
        return ingredient.gramsPerJpCup;
      default:
        return ingredient.gramsPerUsCup;
    }
  }

  const ratio = CUP_VOLUME_ML[standard] / CUP_VOLUME_ML['us-customary'];
  return Math.round(baseUs * ratio * 10) / 10;
}

export function gramsToOunces(grams: number): number {
  return grams / 28.349523125;
}

export function ouncesToGrams(ounces: number): number {
  return ounces * 28.349523125;
}

export function cupsToMl(cups: number, standard: CupStandard): number {
  return cups * CUP_VOLUME_ML[standard];
}

export function cupsToTbsp(cups: number, standard: CupStandard): number {
  const tbspMl = standard === 'metric' ? 15 : standard === 'uk-imperial' ? 17.758 : 14.7868;
  return cupsToMl(cups, standard) / tbspMl;
}

export function parseFractionInput(raw: string): number {
  const cleaned = raw.trim().replace(/,/g, '.');
  if (!cleaned) return 0;

  // Mixed number e.g. "1 1/2"
  const mixed = cleaned.match(/^(\d+(?:\.\d+)?)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const whole = parseFloat(mixed[1]);
    const num = parseFloat(mixed[2]);
    const den = parseFloat(mixed[3]);
    return den > 0 ? whole + num / den : whole;
  }

  // Simple fraction e.g. "3/4"
  const frac = cleaned.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    const num = parseFloat(frac[1]);
    const den = parseFloat(frac[2]);
    return den > 0 ? num / den : 0;
  }

  const val = parseFloat(cleaned);
  return Number.isFinite(val) && val >= 0 ? val : 0;
}

// Oven temperature conversions
export function cToF(c: number): number {
  return (c * 9) / 5 + 32;
}

export function fToC(f: number): number {
  return ((f - 32) * 5) / 9;
}

export function cToFanC(c: number): number {
  return Math.max(0, c - 20);
}

export function fanCToC(fanC: number): number {
  return fanC + 20;
}

export const GAS_MARKS: Array<{ mark: string; c: number; fanC: number; f: number; note: string }> = [
  { mark: '1/4', c: 110, fanC: 90, f: 225, note: 'Very slow — drying meringues, fruit' },
  { mark: '1/2', c: 120, fanC: 100, f: 250, note: 'Slow — pavlova, slow braising' },
  { mark: '1', c: 140, fanC: 120, f: 275, note: 'Very low — rich fruitcakes, custards' },
  { mark: '2', c: 150, fanC: 130, f: 300, note: 'Low — cheesecakes, baked eggs' },
  { mark: '3', c: 165, fanC: 145, f: 325, note: 'Moderately low — pound cake, slow cookies' },
  { mark: '4', c: 180, fanC: 160, f: 350, note: 'Moderate — standard cakes, brownies, muffins' },
  { mark: '5', c: 190, fanC: 170, f: 375, note: 'Moderately hot — cookies, tarts, crumbles' },
  { mark: '6', c: 200, fanC: 180, f: 400, note: 'Hot — pastry, pies, roasted vegetables' },
  { mark: '7', c: 220, fanC: 200, f: 425, note: 'Very hot — choux pastry, sourdough, scones' },
  { mark: '8', c: 230, fanC: 210, f: 450, note: 'Very hot — crusty loaves, flatbreads' },
  { mark: '9', c: 245, fanC: 225, f: 475, note: 'Extremely hot — hearth bread, blistering veg' },
  { mark: '10', c: 260, fanC: 240, f: 500, note: 'Maximum — pizza stones, high-heat roasting' },
];

export function cToClosestGasMark(c: number): string {
  let closest = GAS_MARKS[0];
  let bestDiff = Math.abs(c - closest.c);
  for (const gm of GAS_MARKS) {
    const diff = Math.abs(c - gm.c);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = gm;
    }
  }
  return closest.mark;
}

// Pan area calculations (always converted internally to square cm)
export type PanShape = 'round' | 'square' | 'rectangle' | 'bundt';

export interface PanSpec {
  shape: PanShape;
  dim1: number; // diameter or width
  dim2: number; // length (for rectangle)
  depth: number; // pan height/depth
  unit: 'in' | 'cm';
}

export function panAreaSqCm(spec: PanSpec): number {
  const factor = spec.unit === 'in' ? 2.54 : 1;
  const d1 = spec.dim1 * factor;
  const d2 = spec.dim2 * factor;
  if (spec.shape === 'round') {
    const r = d1 / 2;
    return Math.PI * r * r;
  }
  if (spec.shape === 'bundt') {
    const outerR = d1 / 2;
    const innerR = outerR * 0.34; // typical tube cutout ratio
    return Math.PI * (outerR * outerR - innerR * innerR);
  }
  if (spec.shape === 'square') {
    return d1 * d1;
  }
  return d1 * d2;
}

export function panVolumeMl(spec: PanSpec): number {
  const factor = spec.unit === 'in' ? 2.54 : 1;
  return panAreaSqCm(spec) * (spec.depth * factor);
}

// Yeast conversion ratios (normalized to Fresh = 1.0)
export type YeastType = 'fresh' | 'active-dry' | 'instant';

export const YEAST_FACTOR_FROM_INSTANT: Record<YeastType, number> = {
  instant: 1,
  'active-dry': 1.25, // Active dry requires ~25% more by weight than instant
  fresh: 3, // Fresh compressed yeast is ~3x instant yeast by weight
};

export function convertYeast(amount: number, from: YeastType, to: YeastType): number {
  const instantGrams = amount / YEAST_FACTOR_FROM_INSTANT[from];
  return instantGrams * YEAST_FACTOR_FROM_INSTANT[to];
}

// Whole-recipe client-side regex line converter
export interface ParsedRecipeLine {
  original: string;
  converted: string;
  matched: boolean;
  ingredientName?: string;
}

const UNICODE_FRACTIONS: Record<string, string> = {
  '½': '1/2',
  '⅓': '1/3',
  '⅔': '2/3',
  '¼': '1/4',
  '¾': '3/4',
  '⅛': '1/8',
  '⅜': '3/8',
  '⅝': '5/8',
  '⅞': '7/8',
};

function normalizeUnicodeFractions(text: string): string {
  let out = text;
  for (const [uni, ascii] of Object.entries(UNICODE_FRACTIONS)) {
    out = out.replace(new RegExp(uni, 'g'), ` ${ascii} `);
  }
  return out.replace(/\s+/g, ' ').trim();
}

function findMatchingIngredient(lineLower: string, ingredients: Ingredient[]): Ingredient | undefined {
  let best: Ingredient | undefined;
  let bestLen = 0;

  for (const ing of ingredients) {
    const terms = [ing.name.toLowerCase(), ing.shortName.toLowerCase(), ...ing.aliases.map((a) => a.toLowerCase())];
    for (const term of terms) {
      if (lineLower.includes(term) && term.length > bestLen) {
        best = ing;
        bestLen = term.length;
      }
    }
  }
  return best;
}

export function convertRecipeText(
  text: string,
  mode: 'to-metric' | 'to-us-cups' | 'to-uk-imperial',
  ingredients: Ingredient[],
  scaleFactor = 1
): ParsedRecipeLine[] {
  const lines = text.split('\n');
  const qtyUnitRegex = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)\s*(cups?|c\.?|tablespoons?|tbsp\.?|tbs\.?|teaspoons?|tsp\.?|grams?|g\b|kilograms?|kg\b|ounces?|oz\.?|milliliters?|ml\b|liters?|l\b)\b(.*)$/i;

  return lines.map((rawLine) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      return { original: rawLine, converted: '', matched: false };
    }

    const normalized = normalizeUnicodeFractions(trimmed);
    const match = normalized.match(qtyUnitRegex);
    if (!match) {
      return { original: rawLine, converted: rawLine, matched: false };
    }

    const baseQty = parseFractionInput(match[1]) * scaleFactor;
    const rawUnit = match[2].toLowerCase().replace(/\.$/, '');
    const rest = match[3].trim();
    const ing = findMatchingIngredient(rest.toLowerCase(), ingredients);

    if (!ing) {
      // Fallback liquid/weight unit conversion when ingredient is not in dictionary
      if (mode === 'to-metric' && /^(cups?|c)$/.test(rawUnit)) {
        const ml = Math.round(baseQty * 236.59);
        return { original: rawLine, converted: `${ml} mL ${rest}`, matched: true };
      }
      if (mode === 'to-metric' && /^(tablespoons?|tbsp|tbs)$/.test(rawUnit)) {
        const ml = Math.round(baseQty * 14.79);
        return { original: rawLine, converted: `${ml} mL ${rest}`, matched: true };
      }
      if (mode === 'to-metric' && /^(teaspoons?|tsp)$/.test(rawUnit)) {
        const ml = Number((baseQty * 4.93).toFixed(1));
        return { original: rawLine, converted: `${ml} mL ${rest}`, matched: true };
      }
      if (mode === 'to-metric' && /^(ounces?|oz)$/.test(rawUnit)) {
        const g = Math.round(ouncesToGrams(baseQty));
        return { original: rawLine, converted: `${g} g ${rest}`, matched: true };
      }
      return { original: rawLine, converted: rawLine, matched: false };
    }

    // Convert input quantity to grams first
    let grams = 0;
    if (/^(cups?|c)$/.test(rawUnit)) {
      grams = baseQty * ing.gramsPerUsCup;
    } else if (/^(tablespoons?|tbsp|tbs)$/.test(rawUnit)) {
      grams = baseQty * ing.gramsPerTbsp;
    } else if (/^(teaspoons?|tsp)$/.test(rawUnit)) {
      grams = baseQty * ing.gramsPerTsp;
    } else if (/^(grams?|g)$/.test(rawUnit)) {
      grams = baseQty;
    } else if (/^(kilograms?|kg)$/.test(rawUnit)) {
      grams = baseQty * 1000;
    } else if (/^(ounces?|oz)$/.test(rawUnit)) {
      grams = ouncesToGrams(baseQty);
    } else if (/^(milliliters?|ml)$/.test(rawUnit)) {
      grams = baseQty * ing.densityGPerMl;
    } else if (/^(liters?|l)$/.test(rawUnit)) {
      grams = baseQty * 1000 * ing.densityGPerMl;
    }

    if (mode === 'to-metric') {
      const displayGrams = grams >= 10 ? Math.round(grams) : Number(grams.toFixed(1));
      return {
        original: rawLine,
        converted: `${displayGrams} g ${rest}`,
        matched: true,
        ingredientName: ing.name,
      };
    }

    if (mode === 'to-uk-imperial') {
      const oz = Number(gramsToOunces(grams).toFixed(2));
      const ukCups = grams / ing.gramsPerUkCup;
      const cupPart = ukCups >= 0.25 ? ` (${formatNumber(ukCups, 2)} UK cups)` : '';
      return {
        original: rawLine,
        converted: `${formatNumber(oz, 2)} oz${cupPart} ${rest}`,
        matched: true,
        ingredientName: ing.name,
      };
    }

    // to-us-cups
    const cups = grams / ing.gramsPerUsCup;
    if (cups < 0.125) {
      const tbsp = grams / ing.gramsPerTbsp;
      if (tbsp >= 1) {
        return {
          original: rawLine,
          converted: `${formatNumber(tbsp, 1)} tbsp ${rest}`,
          matched: true,
          ingredientName: ing.name,
        };
      }
      const tsp = grams / ing.gramsPerTsp;
      return {
        original: rawLine,
        converted: `${formatNumber(tsp, 1)} tsp ${rest}`,
        matched: true,
        ingredientName: ing.name,
      };
    }

    return {
      original: rawLine,
      converted: `${formatNumber(cups, 2)} cups ${rest}`,
      matched: true,
      ingredientName: ing.name,
    };
  });
}
