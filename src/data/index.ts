import rawDestinations from './destinations.json';
import type { Destination, MonthSlug, Region } from '../types/travel.ts';
import { computeComfortScore, getDestinationMonth } from '../utils/scoring.ts';

export const DESTINATIONS: Destination[] = rawDestinations as Destination[];

export const REGIONS: Region[] = [
  'Asia',
  'Europe',
  'Americas',
  'Middle East',
  'Oceania',
  'Africa',
];

export const TRENDING_COMPARISONS: {
  cityA: string;
  cityB: string;
  month: MonthSlug;
  label: string;
}[] = [
  { cityA: 'bali', cityB: 'bangkok', month: 'october', label: 'Bali vs Bangkok in October' },
  { cityA: 'dubai', cityB: 'singapore', month: 'december', label: 'Dubai vs Singapore in December' },
  { cityA: 'tokyo', cityB: 'kyoto', month: 'april', label: 'Tokyo vs Kyoto in April' },
  { cityA: 'paris', cityB: 'rome', month: 'september', label: 'Paris vs Rome in September' },
  { cityA: 'cancun', cityB: 'maldives', month: 'february', label: 'Cancun vs Maldives in February' },
  { cityA: 'goa', cityB: 'jaipur', month: 'january', label: 'Goa vs Jaipur in January' },
  { cityA: 'phuket', cityB: 'bali', month: 'january', label: 'Phuket vs Bali in January' },
  { cityA: 'tokyo', cityB: 'seoul', month: 'april', label: 'Tokyo vs Seoul in April' },
  { cityA: 'prague', cityB: 'vienna', month: 'december', label: 'Prague vs Vienna in December' },
  { cityA: 'santorini', cityB: 'maldives', month: 'may', label: 'Santorini vs Maldives in May' },
  { cityA: 'lisbon', cityB: 'barcelona', month: 'june', label: 'Lisbon vs Barcelona in June' },
  { cityA: 'cancun', cityB: 'miami', month: 'march', label: 'Cancun vs Miami in March' },
  { cityA: 'osaka', cityB: 'kyoto', month: 'november', label: 'Osaka vs Kyoto in November' },
  { cityA: 'amsterdam', cityB: 'paris', month: 'april', label: 'Amsterdam vs Paris in April' },
  { cityA: 'venice', cityB: 'florence', month: 'october', label: 'Venice vs Florence in October' },
  { cityA: 'marrakech', cityB: 'cairo', month: 'november', label: 'Marrakech vs Cairo in November' },
  { cityA: 'krabi', cityB: 'koh-samui', month: 'july', label: 'Krabi vs Koh Samui in July' },
  { cityA: 'udaipur', cityB: 'jaipur', month: 'november', label: 'Udaipur vs Jaipur in November' },
  { cityA: 'amalfi-coast', cityB: 'santorini', month: 'may', label: 'Amalfi Coast vs Santorini in May' },
  { cityA: 'budapest', cityB: 'prague', month: 'september', label: 'Budapest vs Prague in September' },
  { cityA: 'mauritius', cityB: 'maldives', month: 'october', label: 'Mauritius vs Maldives in October' },
  { cityA: 'bora-bora', cityB: 'fiji', month: 'june', label: 'Bora Bora vs Fiji in June' },
  { cityA: 'banff', cityB: 'swiss-alps', month: 'july', label: 'Banff vs Swiss Alps in July' },
  { cityA: 'abu-dhabi', cityB: 'dubai', month: 'january', label: 'Abu Dhabi vs Dubai in January' },
  { cityA: 'seville', cityB: 'madrid', month: 'april', label: 'Seville vs Madrid in April' },
  { cityA: 'chicago', cityB: 'new-york', month: 'september', label: 'Chicago vs New York in September' },
  { cityA: 'honolulu', cityB: 'cancun', month: 'march', label: 'Honolulu vs Cancun in March' },
  { cityA: 'cairns', cityB: 'bali', month: 'august', label: 'Cairns vs Bali in August' },
  { cityA: 'zanzibar', cityB: 'seychelles', month: 'june', label: 'Zanzibar vs Seychelles in June' },
  { cityA: 'stockholm', cityB: 'copenhagen', month: 'july', label: 'Stockholm vs Copenhagen in July' },
];

export function getDestinationBySlug(slug: string | undefined): Destination | undefined {
  if (!slug) return undefined;
  return DESTINATIONS.find((d) => d.slug === slug);
}

export function getTopDestinationsForMonth(month: MonthSlug, limit = 6): {
  destination: Destination;
  score: number;
}[] {
  return DESTINATIONS.map((destination) => ({
    destination,
    score: computeComfortScore(getDestinationMonth(destination, month)),
  }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function searchDestinations(query: string): Destination[] {
  const q = query.trim().toLowerCase();
  if (!q) return DESTINATIONS;
  return DESTINATIONS.filter(
    (d) =>
      d.name.toLowerCase().includes(q) ||
      d.country.toLowerCase().includes(q) ||
      d.region.toLowerCase().includes(q) ||
      d.climateZone.toLowerCase().includes(q),
  );
}
