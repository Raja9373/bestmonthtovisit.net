import destinationsRaw from './destinations.json';
import { Destination, MonthSlug, RegionSlug } from '../types/travel';

export const DESTINATIONS = destinationsRaw as Destination[];

export function getDestinationBySlug(slug: string): Destination | undefined {
  return DESTINATIONS.find((d) => d.slug === slug);
}

export function getDestinationsByRegion(region: RegionSlug): Destination[] {
  return DESTINATIONS.filter((d) => d.region === region);
}

export function getDestinationsRankedByMonth(month: MonthSlug): Array<{ destination: Destination; data: Destination['monthly'][number] }> {
  return DESTINATIONS.map((d) => {
    const data = d.monthly.find((m) => m.month === month) || d.monthly[0];
    return { destination: d, data };
  }).sort((a, b) => b.data.comfortScore - a.data.comfortScore);
}

export * from './collections';
export * from './images';
