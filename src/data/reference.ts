import { IngredientCategory } from '../types/baking';

export const FRACTION_PRESETS: Array<{ label: string; value: number }> = [
  { label: '1/8', value: 0.125 },
  { label: '1/4', value: 0.25 },
  { label: '1/3', value: 1 / 3 },
  { label: '1/2', value: 0.5 },
  { label: '2/3', value: 2 / 3 },
  { label: '3/4', value: 0.75 },
  { label: '1', value: 1 },
  { label: '1 1/2', value: 1.5 },
  { label: '2', value: 2 },
  { label: '3', value: 3 },
  { label: '4', value: 4 },
];

export const CATEGORY_ORDER: IngredientCategory[] = [
  'flours',
  'sugars',
  'fats-oils',
  'dairy-liquids',
  'leavening-salts',
  'nuts-chocolate',
];

export const CORE_CALCULATORS = [
  {
    key: 'recipe-converter',
    subpath: 'recipe-converter',
    title: 'Whole-Recipe Converter',
    summary: 'Paste an entire ingredient list to convert US cups, Metric grams, and UK Imperial at once.',
    badge: 'Multi-line',
  },
  {
    key: 'oven-temp',
    subpath: 'oven-temperature-converter',
    title: 'Oven Temperature Converter',
    summary: 'Convert between Celsius, Fahrenheit, Fan/Convection ovens, and UK Gas Marks 1/4–10.',
    badge: '°C / °F / Gas',
  },
  {
    key: 'pan-size',
    subpath: 'pan-size-converter',
    title: 'Pan Size & Scaling Tool',
    summary: 'Calculate exact batter multipliers between round, square, rectangular, and bundt pans.',
    badge: 'SVG Compare',
  },
  {
    key: 'bakers-percentage',
    subpath: 'bakers-percentage-calculator',
    title: "Baker's Percentage Calculator",
    summary: 'Compute true dough hydration, flour ratios, salt, yeast, and starter weights for bread.',
    badge: 'Hydration %',
  },
  {
    key: 'yeast-converter',
    subpath: 'yeast-converter',
    title: 'Yeast & Butter Stick Converter',
    summary: 'Swap Fresh, Active Dry, and Instant yeast plus US, UK, and Metric butter sticks cleanly.',
    badge: 'Ratios',
  },
  {
    key: 'ingredients',
    subpath: 'ingredients',
    title: 'Ingredient Density Directory',
    summary: 'Search and filter 40 baking ingredients with King Arthur, USDA, and cup-volume weights.',
    badge: '40 Items',
  },
];

export const TRENDING_CONVERSIONS = [
  { label: '1 cup all-purpose flour to grams (120 g)', slug: 'all-purpose-flour', cups: 1 },
  { label: '2 cups all-purpose flour to grams (240 g)', slug: 'all-purpose-flour', cups: 2 },
  { label: '1 cup granulated sugar to grams (198 g)', slug: 'granulated-sugar', cups: 1 },
  { label: '1/2 cup butter to grams (113 g)', slug: 'butter', cups: 0.5 },
  { label: '1 cup packed brown sugar to grams (213 g)', slug: 'brown-sugar', cups: 1 },
  { label: '1 cup powdered sugar to grams (113 g)', slug: 'powdered-sugar', cups: 1 },
  { label: '1 cup bread flour to grams (120 g)', slug: 'bread-flour', cups: 1 },
  { label: '1 cup heavy cream to grams (227 g)', slug: 'heavy-cream', cups: 1 },
  { label: '1 cup whole milk to grams (227 g)', slug: 'whole-milk', cups: 1 },
  { label: '1 cup honey to grams (340 g)', slug: 'honey', cups: 1 },
  { label: '1 cup rolled oats to grams (89 g)', slug: 'rolled-oats', cups: 1 },
  { label: '1 cup chocolate chips to grams (170 g)', slug: 'chocolate-chips', cups: 1 },
];

export const PAN_PRESETS = [
  { label: '8-in Round', shape: 'round' as const, dim1: 8, dim2: 8, depth: 2, unit: 'in' as const },
  { label: '9-in Round', shape: 'round' as const, dim1: 9, dim2: 9, depth: 2, unit: 'in' as const },
  { label: '6-in Round', shape: 'round' as const, dim1: 6, dim2: 6, depth: 2, unit: 'in' as const },
  { label: '8×8-in Square', shape: 'square' as const, dim1: 8, dim2: 8, depth: 2, unit: 'in' as const },
  { label: '9×9-in Square', shape: 'square' as const, dim1: 9, dim2: 9, depth: 2, unit: 'in' as const },
  { label: '9×13-in Rect', shape: 'rectangle' as const, dim1: 9, dim2: 13, depth: 2, unit: 'in' as const },
  { label: '10-in Bundt', shape: 'bundt' as const, dim1: 10, dim2: 10, depth: 3.5, unit: 'in' as const },
  { label: '20 cm Round', shape: 'round' as const, dim1: 20, dim2: 20, depth: 5, unit: 'cm' as const },
  { label: '23 cm Round', shape: 'round' as const, dim1: 23, dim2: 23, depth: 5, unit: 'cm' as const },
];

export const SAMPLE_RECIPE_TEXT = `2 cups all-purpose flour
1 tsp baking soda
1/2 tsp fine sea salt
3/4 cup unsalted butter
3/4 cup granulated sugar
3/4 cup brown sugar
1 tsp vanilla extract
1 1/2 cups chocolate chips`;
