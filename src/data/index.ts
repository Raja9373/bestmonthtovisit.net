import africaRaw from './regions/africa.json';
import americasRaw from './regions/americas.json';
import asiaRaw from './regions/asia.json';
import europeRaw from './regions/europe.json';
import middleEastRaw from './regions/middle-east.json';
import oceaniaRaw from './regions/oceania.json';
import { Destination, MonthSlug, RegionSlug } from '../types/travel';

export const REGIONAL_DESTINATIONS: Record<RegionSlug, Destination[]> = {
  asia: asiaRaw as Destination[],
  europe: europeRaw as Destination[],
  americas: americasRaw as Destination[],
  'middle-east': middleEastRaw as Destination[],
  africa: africaRaw as Destination[],
  oceania: oceaniaRaw as Destination[],
};

export const DESTINATIONS: Destination[] = [
  ...REGIONAL_DESTINATIONS.asia,
  ...REGIONAL_DESTINATIONS.europe,
  ...REGIONAL_DESTINATIONS.americas,
  ...REGIONAL_DESTINATIONS['middle-east'],
  ...REGIONAL_DESTINATIONS.africa,
  ...REGIONAL_DESTINATIONS.oceania,
];

/**
 * Async per-region loader prepared for 500+ destination scaling.
 * Returns the typed regional array for progressive loading consumers.
 */
export async function loadRegionDestinations(region: RegionSlug): Promise<Destination[]> {
  return REGIONAL_DESTINATIONS[region] || [];
}

export function getDestinationBySlug(slug: string): Destination | undefined {
  return DESTINATIONS.find((d) => d.slug === slug);
}

export function getDestinationsByRegion(region: RegionSlug): Destination[] {
  return REGIONAL_DESTINATIONS[region] || [];
}

export function getDestinationsRankedByMonth(
  month: MonthSlug
): Array<{ destination: Destination; data: Destination['monthly'][number] }> {
  return DESTINATIONS.map((d) => {
    const data = d.monthly.find((m) => m.month === month) || d.monthly[0];
    return { destination: d, data };
  }).sort((a, b) => b.data.comfortScore - a.data.comfortScore);
}

export * from './collections';
export * from './images';
