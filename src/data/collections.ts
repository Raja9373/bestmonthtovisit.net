import { DESTINATIONS } from './index.ts';
import type { Destination, FAQItem, MonthSlug, Region } from '../types/travel.ts';
import { computeComfortScore, getDestinationMonth } from '../utils/scoring.ts';

export type CollectionSlug =
  | 'beach-destinations'
  | 'warm-winter-escapes'
  | 'budget-friendly-destinations'
  | 'cherry-blossom-and-spring'
  | 'autumn-foliage-and-culture'
  | 'avoid-crowds-shoulder-season';

export type RegionSlug =
  | 'asia'
  | 'europe'
  | 'americas'
  | 'middle-east'
  | 'africa'
  | 'oceania';

export interface CuratedHubMeta {
  kind: 'collection' | 'region';
  slug: string;
  label: string;
  shortLabel: string;
  heading: string;
  tagline: string;
  seoTitle: string;
  seoDescription: string;
  quickAnswer: string;
  faqs: FAQItem[];
  windowMonths: MonthSlug[];
  defaultMonth: MonthSlug;
  highlightMetric: 'sea' | 'temp' | 'price' | 'crowd' | 'score';
  regionName?: Region;
  getDestinations: () => Destination[];
}

export const BEST_FOR_INDEX_META = {
  seoTitle: 'Best Destinations by Vibe & Season (2027): Curated Guides',
  seoDescription:
    'Browse seasonal travel collections across 100 destinations—beaches, warm winter escapes, budget trips, spring blooms, autumn color, and calm shoulders.',
  quickAnswer:
    'Explore six curated travel collections and six regional hubs built from 1,200 monthly climate records. Compare warm winter sunshine, calm shoulder-season windows, coastal sea temperatures, budget-friendly value hubs, cherry blossom cities, and autumn foliage routes—each ranked by our composite Travel Comfort Score for easy 2027 planning.',
  faqs: [
    {
      question: 'How are these curated travel collections selected and ranked?',
      answer:
        'Each collection filters our 100-destination static dataset using concrete thresholds—coastal sea temperatures, winter daytime highs, price indices, or spring and autumn festival windows—then sorts matches by Travel Comfort Score.',
    },
    {
      question: 'Can I filter by month and budget inside each collection?',
      answer:
        'Yes. Every collection and regional hub includes an interactive filter bar allowing you to pick a specific travel month, cap the price index, set a minimum comfort score, and re-sort results.',
    },
    {
      question: 'Are regional hubs updated for 2027 travel planning?',
      answer:
        'Yes. All six regional pillar hubs combine multi-decade historical climate normals with audited 2027 seasonal windows, crowd indices, and cultural festival calendars across Asia, Europe, Americas, Middle East, Africa, and Oceania.',
    },
  ] as FAQItem[],
};

const avgForWindow = (d: Destination, months: MonthSlug[], fn: (m: ReturnType<typeof getDestinationMonth>) => number) =>
  months.reduce((sum, m) => sum + fn(getDestinationMonth(d, m)), 0) / months.length;

export const COLLECTION_HUBS: CuratedHubMeta[] = [
  {
    kind: 'collection',
    slug: 'beach-destinations',
    label: 'Beach & Coastal Escapes',
    shortLabel: 'Beaches',
    heading: 'Best Beach Destinations (2027)',
    tagline: 'Compare warm ocean temperatures, dry monsoon windows, and calm lagoon seasons worldwide.',
    seoTitle: 'Best Beach Destinations (2027): Sea Temps & Dry Seasons',
    seoDescription:
      'Compare top coastal escapes with 12-month sea temperatures, dry beach windows, monsoon alerts, crowd indices, and daily budgets across 100 destinations.',
    quickAnswer:
      'Warm-water beach escapes split cleanly by ocean basin: Andaman and Caribbean shores shine December through April, Gulf of Thailand and Mediterranean bays peak June through September, while South Pacific lagoons glow May through October. Use our sea-temperature filter below to pinpoint calm swimming months with minimal rain.',
    faqs: [
      {
        question: 'Which beach destinations stay warm and dry in July and August?',
        answer:
          'Koh Samui, Bali, Cairns, Fiji, Bora Bora, Santorini, and Nice deliver sunny swimming conditions in July and August while Caribbean and Andaman coasts face monsoon or hurricane risk.',
      },
      {
        question: 'What sea temperature feels comfortable for most swimmers?',
        answer:
          'Ocean temperatures around 24–28°C feel ideal for extended swimming and snorkeling, whereas 20–22°C water feels brisk on breezy Mediterranean mornings.',
      },
      {
        question: 'How do monsoon shifts affect island boat transfers?',
        answer:
          'Strong seasonal swells during peak monsoon months can cancel longtail ferries and lower reef visibility; choosing the opposite coast (such as Koh Samui over Phuket) avoids rough seas.',
      },
    ],
    windowMonths: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
    defaultMonth: 'february',
    highlightMetric: 'sea',
    getDestinations: () =>
      DESTINATIONS.filter((d) => d.isCoastal).sort(
        (a, b) =>
          avgForWindow(b, b.bestMonths.length ? b.bestMonths : ['january'], (m) => m.seaTempC ?? 0) -
          avgForWindow(a, a.bestMonths.length ? a.bestMonths : ['january'], (m) => m.seaTempC ?? 0),
      ),
  },
  {
    kind: 'collection',
    slug: 'warm-winter-escapes',
    label: 'Warm Winter Escapes',
    shortLabel: 'Warm Winter',
    heading: 'Best Warm Winter Escapes (2027)',
    tagline: 'Bright, dry sunshine from November through February ranked by Travel Comfort Score.',
    seoTitle: 'Best Warm Winter Escapes (2027): Nov–Feb Sunny Guide',
    seoDescription:
      'Trade freezing weather for 23–32°C sunshine from November to February. Rank warm winter destinations by comfort score, sea temp, rainfall, and budget.',
    quickAnswer:
      'From November through February, the strongest warm winter escapes combine bright 23–32°C highs with dry northeast trade winds: Dubai, Abu Dhabi, Muscat, Bangkok, Phuket, Krabi, Goa, Cancun, and Cape Town lead our comfort rankings. Filter below to compare ocean warmth, flight-peak crowding, and affordable sun alternatives.',
    faqs: [
      {
        question: 'Which warm winter destination offers the best beach weather in January?',
        answer:
          'Phuket, Krabi, Goa, Cancun, Punta Cana, Cartagena, and the Maldives combine dry sunny skies with 27–29°C ocean temperatures throughout January.',
      },
      {
        question: 'Where can I find mild city sightseeing without extreme heat in winter?',
        answer:
          'Dubai, Doha, Abu Dhabi, Marrakech, Cairo, Jaipur, and Udaipur deliver comfortable 22–27°C daytime highs ideal for full-day outdoor exploring in December and January.',
      },
      {
        question: 'Which winter sun destinations stay affordable around New Year?',
        answer:
          'Southeast Asia and South Asia hubs like Bangkok, Chiang Mai, Ho Chi Minh City, Penang, and Kochi keep daily costs modest even during popular winter dates.',
      },
    ],
    windowMonths: ['november', 'december', 'january', 'february'],
    defaultMonth: 'january',
    highlightMetric: 'temp',
    getDestinations: () => {
      const win: MonthSlug[] = ['november', 'december', 'january', 'february'];
      return DESTINATIONS.filter((d) => avgForWindow(d, win, (m) => m.highC) >= 22).sort(
        (a, b) => avgForWindow(b, win, computeComfortScore) - avgForWindow(a, win, computeComfortScore),
      );
    },
  },
  {
    kind: 'collection',
    slug: 'budget-friendly-destinations',
    label: 'Budget-Friendly Value',
    shortLabel: 'Budget Trips',
    heading: 'Best Budget-Friendly Destinations (2027)',
    tagline: 'High-comfort trips ranked by lowest daily cost and shoulder-season price index.',
    seoTitle: 'Best Budget-Friendly Destinations (2027): Low Costs',
    seoDescription:
      'Discover high-value global destinations ranked by lowest daily USD budget and seasonal price index, plus smart shoulder-season months to save even more.',
    quickAnswer:
      'Travelers stretching budgets furthest in 2027 find exceptional comfort-per-dollar across South and Southeast Asia—Ho Chi Minh City, Hanoi, Yogyakarta, Varanasi, Udaipur, Siem Reap, Chiang Mai, and Kathmandu routinely average under $65 USD per day—alongside off-peak gems like Krakow, Budapest, and Cairo during calm shoulder months.',
    faqs: [
      {
        question: 'Which destinations offer the lowest daily travel costs worldwide?',
        answer:
          'Vietnam, India, Cambodia, Nepal, and Indonesia hubs in our atlas average roughly $40–$65 USD daily for mid-range lodging, local meals, and city transport.',
      },
      {
        question: 'How much can shoulder-season timing save on hotels?',
        answer:
          'Visiting high-demand cities just outside peak months typically drops the monthly price index by 20–40 points while keeping comfortable daytime temperatures and shorter queues.',
      },
      {
        question: 'Are there budget-friendly destinations in Europe?',
        answer:
          'Yes. Krakow, Budapest, Prague, and Lisbon offer far lower daily accommodation and dining costs than Western European capitals, especially between October and April.',
      },
    ],
    windowMonths: ['march', 'april', 'may', 'september', 'october', 'november'],
    defaultMonth: 'october',
    highlightMetric: 'price',
    getDestinations: () =>
      DESTINATIONS.filter((d) => d.budgetTier === 'budget').sort(
        (a, b) => a.avgDailyBudgetUsd - b.avgDailyBudgetUsd,
      ),
  },
  {
    kind: 'collection',
    slug: 'cherry-blossom-and-spring',
    label: 'Cherry Blossom & Spring',
    shortLabel: 'Spring & Blooms',
    heading: 'Cherry Blossom & Spring Destinations (2027)',
    tagline: 'Mild 15–25°C days, blooming parks, and iconic March–May festivals worldwide.',
    seoTitle: 'Cherry Blossom & Spring Destinations (2027): Best Timing',
    seoDescription:
      'Plan March through May around sakura blooms, European tulips, jacaranda avenues, and mild walking weather with live comfort scores and festival overlays.',
    quickAnswer:
      'Spring from March through May brings peak outdoor balance across the Northern Hemisphere: cherry blossoms sweep Tokyo, Kyoto, Osaka, and Seoul, tulips brighten Amsterdam and Istanbul, orange blossoms scent Seville, and purple jacarandas canopy Mexico City. Book sakura cities six months ahead and target early May for calmer streets.',
    faqs: [
      {
        question: 'Which cities have the most reliable cherry blossom peaks?',
        answer:
          'Tokyo, Kyoto, Osaka, Seoul, and Taipei typically peak between late March and mid-April, though exact full-bloom dates shift slightly each spring based on winter chill.',
      },
      {
        question: 'What are the best non-Japan spring flower destinations?',
        answer:
          'Amsterdam’s Keukenhof tulips, Istanbul’s Emirgan Park, Mexico City’s jacarandas, and Seville’s orange-blossom courtyards all dazzle between late March and late April.',
      },
      {
        question: 'When is spring least crowded in Europe?',
        answer:
          'Late April (outside Easter week) and mid-May deliver mild 18–23°C patio weather with fewer tour groups than peak June–August school holidays.',
      },
    ],
    windowMonths: ['march', 'april', 'may'],
    defaultMonth: 'april',
    highlightMetric: 'score',
    getDestinations: () => {
      const win: MonthSlug[] = ['march', 'april', 'may'];
      return DESTINATIONS.filter((d) =>
        win.some((m) => d.bestMonths.includes(m) || d.shoulderMonths.includes(m)),
      )
        .filter((d) => {
          const avgHigh = avgForWindow(d, win, (m) => m.highC);
          return avgHigh >= 13 && avgHigh <= 29;
        })
        .sort(
          (a, b) =>
            avgForWindow(b, win, computeComfortScore) - avgForWindow(a, win, computeComfortScore),
        );
    },
  },
  {
    kind: 'collection',
    slug: 'autumn-foliage-and-culture',
    label: 'Autumn Foliage & Culture',
    shortLabel: 'Autumn & Culture',
    heading: 'Autumn Foliage & Culture Hubs (2027)',
    tagline: 'Golden leaves, harvest wine valleys, and crisp September–November city breaks.',
    seoTitle: 'Autumn Foliage & Culture Destinations (2027): Sep–Nov',
    seoDescription:
      'Explore top September through November destinations combining golden foliage, cultural festivals, mild walking highs, lower crowds, and shoulder savings.',
    quickAnswer:
      'September through November pairs crisp air, dramatic leaf color, and lower hotel pricing across the globe. Target September for golden larches in Banff and warm Mediterranean seas, October for New York foliage, Beijing’s Great Wall, and European wine harvests, and November for glowing crimson maples in Kyoto plus Diwali lights across India.',
    faqs: [
      {
        question: 'When do fall colors peak across Asia and North America?',
        answer:
          'Banff’s golden larches peak in mid-September, New York and Toronto peak late October, and Kyoto’s crimson maples peak in the final two weeks of November.',
      },
      {
        question: 'Which European cities shine brightest in September and October?',
        answer:
          'Rome, Florence, Paris, Lisbon, Madrid, Prague, Budapest, and Dubrovnik swap intense summer heat for walkable 18–25°C days and noticeably shorter museum queues.',
      },
      {
        question: 'Are major autumn cultural festivals worth planning around?',
        answer:
          'Yes—Oktoberfest in Munich, Día de los Muertos in Mexico City, Loy Krathong in Chiang Mai, and Diwali in Udaipur and Jaipur anchor unforgettable seasonal trips.',
      },
    ],
    windowMonths: ['september', 'october', 'november'],
    defaultMonth: 'october',
    highlightMetric: 'score',
    getDestinations: () => {
      const win: MonthSlug[] = ['september', 'october', 'november'];
      return DESTINATIONS.filter((d) =>
        win.some((m) => d.bestMonths.includes(m) || d.shoulderMonths.includes(m)),
      )
        .filter((d) => avgForWindow(d, win, (m) => m.highC) >= 10 && avgForWindow(d, win, (m) => m.highC) <= 32)
        .sort(
          (a, b) =>
            avgForWindow(b, win, computeComfortScore) - avgForWindow(a, win, computeComfortScore),
        );
    },
  },
  {
    kind: 'collection',
    slug: 'avoid-crowds-shoulder-season',
    label: 'Avoid Crowds (Shoulder)',
    shortLabel: 'Shoulder Season',
    heading: 'Best Shoulder-Season Windows (2027)',
    tagline: 'Hidden low-crowd, high-comfort months across all 100 destinations to beat peak queues.',
    seoTitle: 'Best Shoulder-Season Destinations (2027): Avoid Crowds',
    seoDescription:
      'Skip peak lines and hotel surcharges with hidden shoulder-season windows across 100 global destinations, ranked by low crowd index and weather comfort.',
    quickAnswer:
      'Shoulder-season travel captures the sweet spot between peak weather and quiet off-season value—slashing attraction wait times and nightly room rates without sacrificing pleasant skies. Filter all 100 destinations below to find months where crowd indices drop below 65 while Travel Comfort Scores remain reliably high for relaxed sightseeing.',
    faqs: [
      {
        question: 'What defines a true shoulder-season month?',
        answer:
          'A shoulder month sits immediately before or after peak season, combining solid weather scores with noticeably lower crowd pressure (typically under 65/100) and gentler hotel pricing.',
      },
      {
        question: 'Which famous destinations benefit most from shoulder timing?',
        answer:
          'Venice, Florence, Santorini, Amalfi Coast, Kyoto, Banff, Paris, and Bora Bora transform completely during May, early June, late September, or November shoulder weeks.',
      },
      {
        question: 'Are restaurants and ferries still open during shoulder season?',
        answer:
          'In most major cities yes; on seasonal coastal islands (like Santorini or Amalfi Coast), early May and late September keep nearly all ferries and stays running smoothly.',
      },
    ],
    windowMonths: ['march', 'april', 'may', 'september', 'october', 'november'],
    defaultMonth: 'may',
    highlightMetric: 'crowd',
    getDestinations: () =>
      DESTINATIONS.filter((d) => d.shoulderMonths.length > 0).sort((a, b) => {
        const scoreA = avgForWindow(a, a.shoulderMonths, (m) => computeComfortScore(m) - m.crowdIndex * 0.2);
        const scoreB = avgForWindow(b, b.shoulderMonths, (m) => computeComfortScore(m) - m.crowdIndex * 0.2);
        return scoreB - scoreA;
      }),
  },
];

export const REGION_HUBS: CuratedHubMeta[] = [
  {
    kind: 'region',
    slug: 'asia',
    regionName: 'Asia',
    label: 'Asia Climate Guide',
    shortLabel: 'Asia',
    heading: 'Best Time to Visit Asia (2027)',
    tagline: 'Compare monsoon calendars, sakura blooms, Himalayan clarity, and tropical islands across Asia.',
    seoTitle: 'Best Time to Visit Asia (2027): Monsoons & Regional Guide',
    seoDescription:
      'Compare 12-month weather across Asian hubs—from Japan sakura and Thailand Andaman vs. Gulf monsoons to India winters, Vietnam coasts, and Bali dry season.',
    quickAnswer:
      'Asia spans sharply distinct climate zones, meaning every single month offers sunny options somewhere on the continent. Target November through February for Thailand, India, Vietnam south, and Cambodia; March–May or October–November for Japan, Korea, and China; and May through September for Bali, Koh Samui, and central Vietnam beaches.',
    faqs: [
      {
        question: 'Where should I travel in Asia during July and August?',
        answer:
          'Head to Koh Samui, Bali, Yogyakarta, Da Nang, or Singapore to dodge heavy southwest monsoon rains affecting Phuket, Krabi, India’s west coast, and northern Vietnam.',
      },
      {
        question: 'When is the best overall month for Japan, Korea, and India together?',
        answer:
          'Late October through early November delivers crisp autumn weather across Tokyo, Kyoto, and Seoul right as cooler sunny skies return across Rajasthan and Goa.',
      },
      {
        question: 'How do I avoid peak holiday surges in East Asia?',
        answer:
          'Bypass Lunar New Year (Jan–Feb), Japan’s Golden Week (late April–May 5), and China’s National Golden Week (Oct 1–7) when domestic rail and hotel demand peaks.',
      },
    ],
    windowMonths: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
    defaultMonth: 'november',
    highlightMetric: 'score',
    getDestinations: () => DESTINATIONS.filter((d) => d.region === 'Asia'),
  },
  {
    kind: 'region',
    slug: 'europe',
    regionName: 'Europe',
    label: 'Europe Climate Guide',
    shortLabel: 'Europe',
    heading: 'Best Time to Visit Europe (2027)',
    tagline: 'Track Mediterranean heatwaves, Nordic daylight swings, Alpine passes, and Christmas markets.',
    seoTitle: 'Best Time to Visit Europe (2027): Seasons & Heat Guide',
    seoDescription:
      'Compare monthly weather across European cities, islands, and Alps—beat 40°C southern heatwaves, time Nordic midnight sun, and plan calm shoulder trips.',
    quickAnswer:
      'May, June, and September consistently rank as Europe’s golden months—warm 20–26°C days across Italy, Spain, France, and Central Europe without brutal August heatwaves or peak school-holiday prices. Reserve July and August for Nordic capitals (Stockholm, Copenhagen, Reykjavik) or Alpine hiking, and December for festive Advent markets.',
    faqs: [
      {
        question: 'Which European destinations stay comfortable in July and August?',
        answer:
          'Reykjavik, Stockholm, Copenhagen, Edinburgh, Dublin, Amsterdam, Zurich, and Interlaken stay pleasantly cool near 16–24°C with long northern daylight during peak summer.',
      },
      {
        question: 'When should I avoid southern Europe for extreme heat?',
        answer:
          'Mid-July through August routinely pushes Seville, Madrid, Rome, Florence, and Athens past 34–40°C, making April–May or late September far more comfortable.',
      },
      {
        question: 'Where are the best winter Christmas markets in Europe?',
        answer:
          'Vienna, Prague, Munich, Krakow, Budapest, and Berlin run iconic snow-dusted Advent markets from late November through December 23.',
      },
    ],
    windowMonths: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
    defaultMonth: 'may',
    highlightMetric: 'score',
    getDestinations: () => DESTINATIONS.filter((d) => d.region === 'Europe'),
  },
  {
    kind: 'region',
    slug: 'americas',
    regionName: 'Americas',
    label: 'Americas Climate Guide',
    shortLabel: 'Americas',
    heading: 'Best Time to Visit the Americas (2027)',
    tagline: 'Navigate Caribbean hurricane seasons, Rocky Mountain melt, and Southern Hemisphere summers.',
    seoTitle: 'Best Time to Visit the Americas (2027): Weather Atlas',
    seoDescription:
      'Compare monthly weather across North, Central, and South America—dry Caribbean beaches, Banff lake thaw, US fall foliage, Andes treks, and Patagonia timing.',
    quickAnswer:
      'Spanning Alaska-border Rockies to Buenos Aires, the Americas rotate cleanly across the calendar. Caribbean beaches (Cancun, Punta Cana, Cartagena) peak December through April; US and Canadian cities shine May–June and September–October; Banff’s turquoise lakes thaw late June–September; and Machu Picchu hits clearest skies from May through September.',
    faqs: [
      {
        question: 'When is Caribbean hurricane season highest risk?',
        answer:
          'Atlantic storms peak from late August through October around Cancun, Miami, and Punta Cana, whereas December through April stays reliably dry and breezy.',
      },
      {
        question: 'Which months are best for both Machu Picchu and Rio de Janeiro?',
        answer:
          'April–May and September–October balance pleasant South American transitions with dry Andean mornings and comfortable beach warmth in Rio.',
      },
      {
        question: 'When do fall colors and pleasant city temps peak in North America?',
        answer:
          'Late September through October offers crisp foliage and comfortable 15–22°C walking conditions across New York, Chicago, Toronto, and San Francisco.',
      },
    ],
    windowMonths: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
    defaultMonth: 'october',
    highlightMetric: 'score',
    getDestinations: () => DESTINATIONS.filter((d) => d.region === 'Americas'),
  },
  {
    kind: 'region',
    slug: 'middle-east',
    regionName: 'Middle East',
    label: 'Middle East Climate Guide',
    shortLabel: 'Middle East',
    heading: 'Best Time to Visit the Middle East (2027)',
    tagline: 'Beat 42°C Gulf summers with crisp desert winters, wadi hikes, and Petra canyon clarity.',
    seoTitle: 'Best Time to Visit the Middle East (2027): Heat & Winter',
    seoDescription:
      'Plan Dubai, Abu Dhabi, Doha, Muscat, and Amman/Petra with 12-month Gulf sea temps, desert night lows, summer heat warnings, and winter festival dates.',
    quickAnswer:
      'November through March is the undisputed prime window across the Middle East: Dubai, Abu Dhabi, Doha, and Muscat bask in dry 22–29°C sunshine with calm Gulf swimming, while Amman and Petra peak in March–May and September–November. Avoid June through September when ferocious 40–42°C desert heat halts outdoor sightseeing.',
    faqs: [
      {
        question: 'Is winter warm enough for swimming in Dubai, Abu Dhabi, and Muscat?',
        answer:
          'Yes—Arabian Gulf water stays around 22–26°C from November through April, feeling refreshingly comfortable on sunny 25°C afternoons.',
      },
      {
        question: 'When is best for hiking Petra and Wadi Rum in Jordan?',
        answer:
          'March through May and September through November deliver pleasant 20–27°C canyon hiking days before chilly desert winter nights or brutal midsummer heat.',
      },
      {
        question: 'Which months should travelers strictly avoid in the Gulf?',
        answer:
          'June through September combine extreme 40–42°C daytime heat with heavy coastal humidity, restricting activities largely to indoor venues.',
      },
    ],
    windowMonths: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
    defaultMonth: 'january',
    highlightMetric: 'temp',
    getDestinations: () => DESTINATIONS.filter((d) => d.region === 'Middle East'),
  },
  {
    kind: 'region',
    slug: 'africa',
    regionName: 'Africa',
    label: 'Africa Climate Guide',
    shortLabel: 'Africa',
    heading: 'Best Time to Visit Africa (2027)',
    tagline: 'Align dry safari seasons, Indian Ocean reefs, Cape Town summers, and North African springs.',
    seoTitle: 'Best Time to Visit Africa (2027): Safari & Coast Guide',
    seoDescription:
      'Compare monthly weather across Africa—Cape Town summer wine harvests, Nairobi Great Migration dates, Zanzibar dry beaches, Marrakech, Cairo, and Mauritius.',
    quickAnswer:
      'Africa pairs clean seasonal rhythms across north, east, south, and islands: target June–October for Kenya safaris and Zanzibar beaches; November–March for sunny Cape Town summers; March–May or October–November for Marrakech and Cairo; and May, October, or November for calm Mauritius and Seychelles lagoons outside peak winds.',
    faqs: [
      {
        question: 'When do Great Migration safaris pair best with Zanzibar beaches?',
        answer:
          'July through October combines dramatic Masai Mara wildebeest river crossings with Zanzibar’s driest, breeziest Indian Ocean snorkeling season.',
      },
      {
        question: 'What is the best time to avoid extreme heat in Cairo and Marrakech?',
        answer:
          'Visit between October and April (especially November and March) for pleasant 20–26°C days exploring pyramids, souqs, and Atlas foothills.',
      },
      {
        question: 'Do Mauritius and Seychelles share the same cyclone risk?',
        answer:
          'No. Mauritius experiences cyclone risk between January and March, while the Seychelles lies safely outside the Indian Ocean cyclone belt year-round.',
      },
    ],
    windowMonths: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
    defaultMonth: 'october',
    highlightMetric: 'score',
    getDestinations: () => DESTINATIONS.filter((d) => d.region === 'Africa'),
  },
  {
    kind: 'region',
    slug: 'oceania',
    regionName: 'Oceania',
    label: 'Oceania Climate Guide',
    shortLabel: 'Oceania',
    heading: 'Best Time to Visit Oceania (2027)',
    tagline: 'Time Great Barrier Reef visibility, South Pacific lagoons, Sydney surf, and NZ alpine seasons.',
    seoTitle: 'Best Time to Visit Oceania (2027): Reefs & Seasons',
    seoDescription:
      'Plan Australia, New Zealand, Fiji, and Bora Bora with 12-month ocean temps, stinger and cyclone alerts, dry lagoon visibility, and shoulder savings.',
    quickAnswer:
      'Oceania splits neatly between temperate southern cities and tropical reef islands: visit Sydney, Melbourne, Auckland, and Queenstown from October through April for warm outdoor energy (or June–August for Queenstown ski powder), while Cairns, Fiji, and Bora Bora peak May through October with crystal reef visibility and zero cyclones.',
    faqs: [
      {
        question: 'When is Great Barrier Reef water clearest and stinger-free?',
        answer:
          'June through October brings calm dry sunshine, peak coral visibility, and stays outside North Queensland’s November–May marine stinger season.',
      },
      {
        question: 'When do Fiji and Bora Bora offer the driest lagoon weather?',
        answer:
          'May through October brings lower humidity, steady trade winds, humpback whale encounters, and minimal South Pacific cyclone risk.',
      },
      {
        question: 'What is the best shoulder month for Australia and New Zealand?',
        answer:
          'March, April, and November combine mild 18–24°C travel weather across Sydney, Melbourne, and Auckland with softer rates outside December–January school holidays.',
      },
    ],
    windowMonths: ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'],
    defaultMonth: 'october',
    highlightMetric: 'sea',
    getDestinations: () => DESTINATIONS.filter((d) => d.region === 'Oceania'),
  },
];

export const ALL_HUB_SLUGS = {
  collections: COLLECTION_HUBS.map((c) => c.slug),
  regions: REGION_HUBS.map((r) => r.slug),
};

export function getCollectionHub(slug: string | undefined): CuratedHubMeta | undefined {
  if (!slug) return undefined;
  return COLLECTION_HUBS.find((c) => c.slug === slug);
}

export function getRegionHub(slug: string | undefined): CuratedHubMeta | undefined {
  if (!slug) return undefined;
  return REGION_HUBS.find((r) => r.slug === slug);
}
