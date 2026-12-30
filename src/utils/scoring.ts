import type {
  Destination,
  LocaleCode,
  MonthlyData,
  MonthSlug,
  SeasonTag,
  TempUnit,
  WeatherFeel,
} from '../types/travel.ts';
import { MONTHS } from '../i18n/config.ts';

/**
 * Composite Travel Comfort Score (0-100):
 * - 55% Weather comfort
 * - 25% Inverse crowd index (less crowded = higher comfort)
 * - 20% Inverse price index (better value = higher comfort)
 */
export function computeComfortScore(month: MonthlyData): number {
  const weatherPart = month.weatherScore * 0.55;
  const crowdPart = (100 - month.crowdIndex) * 0.25;
  const pricePart = (100 - month.priceIndex) * 0.2;
  const raw = Math.round(weatherPart + crowdPart + pricePart);
  return Math.max(10, Math.min(99, raw));
}

export function getComfortBand(score: number): {
  label: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
} {
  if (score >= 76) {
    return {
      label: 'Excellent',
      textClass: 'text-[#14532D]',
      bgClass: 'bg-[#ECFDF5]',
      borderClass: 'border-[#BBF7D0]',
    };
  }
  if (score >= 60) {
    return {
      label: 'Good',
      textClass: 'text-[#1E3A5F]',
      bgClass: 'bg-[#EFF6FF]',
      borderClass: 'border-[#BFDBFE]',
    };
  }
  if (score >= 45) {
    return {
      label: 'Mixed',
      textClass: 'text-[#92400E]',
      bgClass: 'bg-[#FFFBEB]',
      borderClass: 'border-[#FDE68A]',
    };
  }
  return {
    label: 'Challenging',
    textClass: 'text-[#9F1239]',
    bgClass: 'bg-[#FFF1F2]',
    borderClass: 'border-[#FECDD3]',
  };
}

export function getSeasonStyle(season: SeasonTag): {
  label: string;
  bg: string;
  text: string;
  bar: string;
} {
  switch (season) {
    case 'peak':
      return {
        label: 'Peak Season',
        bg: 'bg-[#ECFDF5]',
        text: 'text-[#14532D]',
        bar: '#15803D',
      };
    case 'shoulder':
      return {
        label: 'Shoulder Season',
        bg: 'bg-[#EFF6FF]',
        text: 'text-[#1E3A5F]',
        bar: '#1E3A5F',
      };
    case 'off-season':
      return {
        label: 'Off-Season',
        bg: 'bg-[#FFFBEB]',
        text: 'text-[#92400E]',
        bar: '#B45309',
      };
    case 'avoid':
      return {
        label: 'Avoid',
        bg: 'bg-[#FFF1F2]',
        text: 'text-[#9F1239]',
        bar: '#BE123C',
      };
  }
}

export function formatTemp(tempC: number, unit: TempUnit): string {
  if (unit === 'F') {
    return `${Math.round((tempC * 9) / 5 + 32)}°F`;
  }
  return `${Math.round(tempC)}°C`;
}

export function getWeatherFeel(highC: number): WeatherFeel {
  if (highC < 14) return 'cool';
  if (highC < 23) return 'mild';
  if (highC < 30) return 'warm';
  return 'hot';
}

export function getCrowdLabel(index: number): string {
  if (index >= 75) return 'Very Busy';
  if (index >= 55) return 'Moderate';
  if (index >= 35) return 'Light';
  return 'Quiet';
}

export function getPriceLabel(index: number): string {
  if (index >= 75) return 'High';
  if (index >= 50) return 'Average';
  return 'Low';
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function getDestinationMonth(
  destination: Destination,
  month: MonthSlug,
): MonthlyData {
  return (
    destination.months.find((m) => m.month === month) ?? destination.months[0]
  );
}

export function getBestComfortMonth(destination: Destination): {
  month: MonthlyData;
  score: number;
} {
  let best = destination.months[0];
  let bestScore = computeComfortScore(best);
  for (const m of destination.months) {
    const sc = computeComfortScore(m);
    if (sc > bestScore) {
      bestScore = sc;
      best = m;
    }
  }
  return { month: best, score: bestScore };
}

export function getAdjacentMonths(month: MonthSlug): {
  prev: MonthSlug;
  next: MonthSlug;
} {
  const idx = MONTHS.indexOf(month);
  const prev = MONTHS[(idx + 11) % 12];
  const next = MONTHS[(idx + 1) % 12];
  return { prev, next };
}

export function buildPath(locale: LocaleCode, subpath = ''): string {
  const clean = subpath.replace(/^\/+/, '').replace(/\/+$/, '');
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

export function buildPackingList(
  destination: Destination,
  month: MonthlyData,
): string[] {
  const items: string[] = [
    'Universal power adapter & portable power bank',
    'Offline city maps & digital reservation copies',
  ];

  if (month.highC >= 28) {
    items.push('Breathable linen or moisture-wicking shirts');
    items.push('High-SPF broad-spectrum sunscreen & UV sunglasses');
  } else if (month.highC <= 10) {
    items.push('Insulated outer jacket & thermal base layers');
    items.push('Compact knit beanie, scarf, and touchscreen gloves');
  } else {
    items.push('Lightweight layering sweater or cardigan');
    items.push('Comfortable walking sneakers broken in before travel');
  }

  if (month.rainDays >= 10) {
    items.push('Packable waterproof rain shell');
    items.push('Quick-dry footwear or compact travel umbrella');
  }

  if (destination.isCoastal && (month.seaTempC ?? 0) >= 22) {
    items.push('Swimwear, reef-safe sunscreen & microfiber towel');
  }

  if (month.uvIndex >= 8) {
    items.push('Wide-brim sun hat & refillable insulated water bottle');
  }

  return [...items, ...month.packingExtras];
}

export function formatMonthList(months: MonthSlug[]): string {
  if (months.length === 0) return 'Year-round';
  const labels = months.map((m) => capitalize(m).slice(0, 3));
  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} & ${labels[1]}`;
  return `${labels.slice(0, -1).join(', ')} & ${labels[labels.length - 1]}`;
}
