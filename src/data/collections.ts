import { CollectionSlug, ComparePreset, CuratedCollection, RegionSlug } from '../types/travel';

export const COMPARE_PRESETS: ComparePreset[] = [
  { slug: 'kyoto-vs-tokyo', slugA: 'kyoto', slugB: 'tokyo', label: 'Kyoto vs Tokyo', focus: 'Temples & cherry blossoms vs neon city energy' },
  { slug: 'bali-vs-phuket', slugA: 'bali', slugB: 'phuket', label: 'Bali vs Phuket', focus: 'Dry season swap between Indonesia and Thailand' },
  { slug: 'paris-vs-rome', slugA: 'paris', slugB: 'rome', label: 'Paris vs Rome', focus: 'Spring & autumn weather in two European icons' },
  { slug: 'barcelona-vs-lisbon', slugA: 'barcelona', slugB: 'lisbon', label: 'Barcelona vs Lisbon', focus: 'Iberian sunshine, sea temps, and crowd timing' },
  { slug: 'london-vs-amsterdam', slugA: 'london', slugB: 'amsterdam', label: 'London vs Amsterdam', focus: 'Rain, daylight hours, and shoulder-season value' },
  { slug: 'maldives-vs-bora-bora', slugA: 'maldives', slugB: 'bora-bora', label: 'Maldives vs Bora Bora', focus: 'Lagoon weather windows across opposite oceans' },
  { slug: 'cancun-vs-punta-cana', slugA: 'cancun', slugB: 'punta-cana', label: 'Cancun vs Punta Cana', focus: 'Caribbean dry seasons and hurricane-safe months' },
  { slug: 'dubai-vs-abu-dhabi', slugA: 'dubai', slugB: 'abu-dhabi', label: 'Dubai vs Abu Dhabi', focus: 'Winter sun comfort and Gulf summer heat peaks' },
  { slug: 'bangkok-vs-singapore', slugA: 'bangkok', slugB: 'singapore', label: 'Bangkok vs Singapore', focus: 'Monsoon patterns and year-round urban humidity' },
  { slug: 'seoul-vs-tokyo', slugA: 'seoul', slugB: 'tokyo', label: 'Seoul vs Tokyo', focus: 'Blossom peaks, crisp autumn foliage, and winter cold' },
  { slug: 'santorini-vs-amalfi-coast', slugA: 'santorini', slugB: 'amalfi-coast', label: 'Santorini vs Amalfi Coast', focus: 'Mediterranean sea warmth vs peak summer crowds' },
  { slug: 'prague-vs-vienna', slugA: 'prague', slugB: 'vienna', label: 'Prague vs Vienna', focus: 'Central European Christmas markets and summer warmth' },
  { slug: 'florence-vs-venice', slugA: 'florence', slugB: 'venice', label: 'Florence vs Venice', focus: 'Tuscany heat vs Venetian lagoon humidity' },
  { slug: 'athens-vs-dubrovnik', slugA: 'athens', slugB: 'dubrovnik', label: 'Athens vs Dubrovnik', focus: 'Adriatic vs Aegean swimming windows' },
  { slug: 'madrid-vs-seville', slugA: 'madrid', slugB: 'seville', label: 'Madrid vs Seville', focus: 'Spanish summer heat peaks and spring festivals' },
  { slug: 'krabi-vs-koh-samui', slugA: 'krabi', slugB: 'koh-samui', label: 'Krabi vs Koh Samui', focus: 'Opposite Thai monsoon coasts month by month' },
  { slug: 'hanoi-vs-ho-chi-minh-city', slugA: 'hanoi', slugB: 'ho-chi-minh-city', label: 'Hanoi vs Ho Chi Minh City', focus: 'Cool northern winters vs tropical southern rains' },
  { slug: 'chiang-mai-vs-bangkok', slugA: 'chiang-mai', slugB: 'bangkok', label: 'Chiang Mai vs Bangkok', focus: 'Mountain breeze vs tropical city heat' },
  { slug: 'goa-vs-kochi', slugA: 'goa', slugB: 'kochi', label: 'Goa vs Kochi', focus: 'Arabian Sea dry winters vs monsoon greenery' },
  { slug: 'jaipur-vs-udaipur', slugA: 'jaipur', slugB: 'udaipur', label: 'Jaipur vs Udaipur', focus: 'Rajasthan winter comfort and summer extremes' },
  { slug: 'miami-vs-honolulu', slugA: 'miami', slugB: 'honolulu', label: 'Miami vs Honolulu', focus: 'Trade winds, humidity, and winter beach warmth' },
  { slug: 'new-york-city-vs-chicago', slugA: 'new-york-city', slugB: 'chicago', label: 'New York vs Chicago', focus: 'Autumn color vs Great Lakes winter chill' },
  { slug: 'vancouver-vs-banff', slugA: 'vancouver', slugB: 'banff', label: 'Vancouver vs Banff', focus: 'Pacific rainfall vs alpine snow and summer peaks' },
  { slug: 'rio-de-janeiro-vs-buenos-aires', slugA: 'rio-de-janeiro', slugB: 'buenos-aires', label: 'Rio vs Buenos Aires', focus: 'South American beach heat vs mild autumn charm' },
  { slug: 'sydney-vs-melbourne', slugA: 'sydney', slugB: 'melbourne', label: 'Sydney vs Melbourne', focus: 'Ocean warmth vs four-seasons-in-a-day shifts' },
  { slug: 'auckland-vs-queenstown', slugA: 'auckland', slugB: 'queenstown', label: 'Auckland vs Queenstown', focus: 'Harbor warmth vs South Island ski & autumn color' },
  { slug: 'cape-town-vs-marrakech', slugA: 'cape-town', slugB: 'marrakech', label: 'Cape Town vs Marrakech', focus: 'Southern summer vs desert spring warmth' },
  { slug: 'cairo-vs-marrakech', slugA: 'cairo', slugB: 'marrakech', label: 'Cairo vs Marrakech', focus: 'Dry heat avoidance and ideal winter sightseeing' },
  { slug: 'zanzibar-vs-mauritius', slugA: 'zanzibar', slugB: 'mauritius', label: 'Zanzibar vs Mauritius', focus: 'Indian Ocean dry seasons and cyclone avoidance' },
  { slug: 'stockholm-vs-copenhagen', slugA: 'stockholm', slugB: 'copenhagen', label: 'Stockholm vs Copenhagen', focus: 'Nordic midnight daylight vs winter twilight' },
  { slug: 'shimla-vs-manali', slugA: 'shimla', slugB: 'manali', label: 'Shimla vs Manali', focus: 'Colonial ridge chill vs Beas valley mountain peaks' },
  { slug: 'palawan-vs-boracay', slugA: 'palawan', slugB: 'boracay', label: 'Palawan vs Boracay', focus: 'Limestone lagoons vs powdery White Beach sunsets' },
  { slug: 'porto-vs-lisbon', slugA: 'porto', slugB: 'lisbon', label: 'Porto vs Lisbon', focus: 'Northern Douro rain vs southern Atlantic sunshine' },
  { slug: 'mykonos-vs-santorini', slugA: 'mykonos', slugB: 'santorini', label: 'Mykonos vs Santorini', focus: 'Aegean beach breezes vs caldera sunset crowds' },
  { slug: 'okinawa-vs-bali', slugA: 'okinawa', slugB: 'bali', label: 'Okinawa vs Bali', focus: 'Subtropical typhoon window vs dry southern monsoon' },
  { slug: 'tulum-vs-playa-del-carmen', slugA: 'tulum', slugB: 'playa-del-carmen', label: 'Tulum vs Playa del Carmen', focus: 'Cenote dry seasons along Mexico’s Riviera Maya' },
  { slug: 'busan-vs-seoul', slugA: 'busan', slugB: 'seoul', label: 'Busan vs Seoul', focus: 'Coastal autumn mildness vs inland winter freezes' },
  { slug: 'oslo-vs-bergen', slugA: 'oslo', slugB: 'bergen', label: 'Oslo vs Bergen', focus: 'Eastern dry summers vs dramatic western fjord rain' },
  { slug: 'split-vs-dubrovnik', slugA: 'split', slugB: 'dubrovnik', label: 'Split vs Dubrovnik', focus: 'Island-hopping weather and Dalmatian crowd gaps' },
  { slug: 'adelaide-vs-melbourne', slugA: 'adelaide', slugB: 'melbourne', label: 'Adelaide vs Melbourne', focus: 'Drier wine-country summers vs southern swings' },
];

export const CURATED_COLLECTIONS: CuratedCollection[] = [
  {
    slug: 'beach-destinations',
    title: 'Best Beach Destinations 2027 by Sea Temperature',
    shortTitle: 'Beach Destinations',
    seoTitle: 'Best Beach Destinations 2027: Sea Temp & Weather Guide',
    seoDescription: 'Compare top coastal and island beach destinations by monthly sea temperature, rainfall, sunshine hours, and crowd levels for your 2027 getaway.',
    quickAnswer: 'The top beach destinations combine warm sea temperatures (24–29°C / 75–84°F), low rainfall, and generous daily sunshine. Maldives, Bora Bora, Maui, Cancun, Bali, Krabi, and Zanzibar deliver peak swimming conditions during their dry windows without heavy monsoon storms.',
    description: 'Coastal and island destinations ranked by warm ocean swimming comfort, dry sunshine days, and balanced crowd calendars.',
    faqs: [
      { q: 'What sea temperature feels comfortable for swimming?', a: 'Most travelers find 24–29°C (75–84°F) ideal for extended swimming and snorkeling, while 21–23°C feels refreshing on hot summer days.' },
      { q: 'When are Mediterranean beaches warmest with fewer crowds?', a: 'September and early October deliver peak residual sea warmth (23–25°C) with noticeably smaller crowds and softer accommodation prices than August.' },
      { q: 'How do I avoid monsoon rain in tropical beach destinations?', a: 'Pair opposite basins: visit Thailand’s Andaman Coast, Maldives, or Cancun in January–March, and switch to Bali, Koh Samui, or Fiji in June–September.' },
    ],
  },
  {
    slug: 'warm-winter-escapes',
    title: 'Best Warm Winter Escapes (Nov–Feb 2027)',
    shortTitle: 'Warm Winter Escapes',
    seoTitle: 'Best Warm Winter Escapes 2027: Sunniest Nov–Feb Picks',
    seoDescription: 'Escape cold weather in November through February with destinations ranked by Travel Comfort Score, daily sunshine, low rain, and warm highs for 2027.',
    quickAnswer: 'Between November and February, the highest-scoring warm escapes include Dubai, Abu Dhabi, Maldives, Phuket, Goa, Cancun, Miami, Cape Town, and Sydney. All deliver dry daytime highs between 24°C and 31°C (75–88°F) with minimal rainfall during the Northern Hemisphere winter.',
    description: 'Top sun-filled destinations between November and February ranked by average Travel Comfort Score and dry sunshine hours.',
    filterMonths: ['november', 'december', 'january', 'february'],
    faqs: [
      { q: 'Which warm winter destination has the lowest rainfall?', a: 'Dubai, Abu Dhabi, Cairo, Muscat, and Goa average under 15 mm of rain per month between November and February with abundant sunshine.' },
      { q: 'Are Southern Hemisphere cities warm during Northern winter?', a: 'Yes. Cape Town, Sydney, Perth, Rio de Janeiro, and Buenos Aires enjoy peak summer sunshine from December through February.' },
      { q: 'When should I book warm winter escapes for lower prices?', a: 'Early November, mid-January, and early February skip holiday surcharges while keeping virtually identical sunny weather.' },
    ],
  },
  {
    slug: 'budget-friendly-destinations',
    title: 'Best Budget-Friendly Travel Destinations 2027',
    shortTitle: 'Budget-Friendly',
    seoTitle: 'Best Budget Destinations 2027: Lowest Daily Travel Cost',
    seoDescription: 'Discover high-value global destinations ranked by lowest average daily budget and shoulder-season hotel savings for smart 2027 trip planning.',
    quickAnswer: 'The best-value destinations pair daily budgets under $75 USD with strong comfort scores in dry or shoulder months. Hanoi, Chiang Mai, Jaipur, Kochi, Kathmandu, Siem Reap, Yogyakarta, and Colombo deliver standout food, culture, and scenery at a fraction of Western European costs.',
    description: 'High-value destinations ranked by lowest estimated daily travel budget and smart shoulder-season price drops.',
    faqs: [
      { q: 'How are daily budget estimates calculated?', a: 'Daily budgets blend typical mid-range lodging, local meals, transit, and headline attractions in USD to enable consistent cross-region comparisons.' },
      { q: 'How much can shoulder season save on hotels?', a: 'Traveling during shoulder months typically lowers relative price indexes by 20–35% compared to holiday and summer peaks.' },
      { q: 'Which European cities offer the strongest budget value?', a: 'Krakow, Budapest, Prague, Lisbon, and Athens consistently rank among Europe’s best-value cultural capitals, especially in April–May and October.' },
    ],
  },
  {
    slug: 'cherry-blossom-and-spring',
    title: 'Cherry Blossom & Spring Destinations (Mar–May 2027)',
    shortTitle: 'Spring & Blossoms',
    seoTitle: 'Best Spring & Cherry Blossom Trips 2027 (Mar–May Guide)',
    seoDescription: 'Plan unforgettable spring travel across March, April, and May 2027 with peak blossom timing, mild temperatures, festival calendars, and crowd tips.',
    quickAnswer: 'March through May is prime season for Kyoto, Tokyo, Osaka, Seoul, Washington/NYC, Amsterdam, Paris, Seville, and Marrakech. Daytime temperatures settle comfortably between 16°C and 25°C (61–77°F), balancing blooming parks, spring festivals, and lighter summer-peak crowds.',
    description: 'Prime spring bloom, mild-weather, and festival destinations scored across March, April, and May.',
    filterMonths: ['march', 'april', 'may'],
    faqs: [
      { q: 'Which two weeks typically peak for cherry blossoms in Japan?', a: 'Kyoto, Tokyo, and Osaka usually peak between late March and the first full week of April, varying slightly with late-winter temperatures.' },
      { q: 'Where in Europe has the best spring flower weather?', a: 'Amsterdam for tulips (mid-April to early May), Seville for orange blossoms and Feria, and Paris for mild café weather.' },
      { q: 'Do I need to book cherry blossom trips far ahead?', a: 'Yes. Peak blossom weeks in Kyoto, Tokyo, and Seoul see crowd indexes above 90—reserve lodging 4–6 months ahead or shift to mid-May greenery.' },
    ],
  },
  {
    slug: 'autumn-foliage-and-culture',
    title: 'Autumn Foliage & Culture Destinations (Sep–Nov 2027)',
    shortTitle: 'Autumn & Culture',
    seoTitle: 'Best Autumn Foliage & Culture Trips 2027 (Sep–Nov)',
    seoDescription: 'Find crisp autumn foliage and shoulder-season cultural escapes for September through November 2027 with mild highs, lower crowds, and festivals.',
    quickAnswer: 'September through November delivers peak cultural weather across Kyoto, Tokyo, Seoul, New York City, Banff, Munich, Florence, Rome, Prague, and Istanbul. Cooling humidity, crisp blue skies, golden maple and larch foliage, and reduced post-summer hotel rates make autumn ideal for sightseeing.',
    description: 'Golden-leaf and mild cultural destinations ranked by comfort, sunshine, and receding crowds from September through November.',
    filterMonths: ['september', 'october', 'november'],
    faqs: [
      { q: 'When does Kyoto autumn foliage usually peak?', a: 'Kyoto maple leaves typically peak from mid-November through the first week of December, bringing vivid temple color with cool 14–18°C afternoons.' },
      { q: 'Is September still warm enough for Southern Europe?', a: 'Yes. September in Rome, Florence, Barcelona, Lisbon, and Athens brings 25–28°C highs and warm seas with fewer cruise crowds.' },
      { q: 'Why do seasoned travelers prefer October over July?', a: 'October offers comfortable walking temperatures without heatwaves, softer light for photography, and meaningful airfare savings across North America and Europe.' },
    ],
  },
  {
    slug: 'avoid-crowds-shoulder-season',
    title: 'Avoid Crowds: Best Shoulder-Season Windows 2027',
    shortTitle: 'Avoid Crowds',
    seoTitle: 'Best Shoulder Season Destinations 2027: Beat the Crowds',
    seoDescription: 'Find hidden shoulder-season sweet spots across 150 destinations where Travel Comfort Scores stay high while crowd and price indexes drop sharply.',
    quickAnswer: 'Shoulder season offers the highest reward-to-crowd ratio in global travel: destinations like Dubrovnik, Santorini, Amalfi Coast, Florence, Venice, Banff, and Queenstown preserve pleasant weather in May, June, September, or October while crowd indexes fall 20–40 points below summer peaks.',
    description: 'Destinations featuring standout shoulder-season windows with strong weather scores and meaningfully lighter crowds.',
    faqs: [
      { q: 'What defines a true shoulder-season sweet spot?', a: 'We look for months where comfort scores remain above 72 while crowd and price indexes drop noticeably below each destination’s peak season.' },
      { q: 'Which iconic Europe spots benefit most from shoulder season?', a: 'Santorini, Amalfi Coast, Dubrovnik, Venice, Florence, and Barcelona transform dramatically in May and late September without August congestion.' },
      { q: 'Are all restaurants and ferries open in shoulder season?', a: 'Yes across major hubs in May, June, September, and October—unlike deep winter off-season when seasonal island ferry schedules shrink.' },
    ],
  },
];

export const REGION_META: Record<
  RegionSlug,
  { name: string; seoTitle: string; seoDescription: string; quickAnswer: string; intro: string }
> = {
  asia: {
    name: 'Asia',
    seoTitle: 'Best Month to Visit Asia 2027: 48 Destinations Compared',
    seoDescription: 'Plan Asia travel across 48 destinations with monthly monsoon, temperature, cherry blossom, crowd, and budget charts covering East, South, and SE Asia.',
    quickAnswer: 'Asia spans distinct monsoon and four-season zones: visit Japan and Korea in April or October–November, Thailand’s Andaman Coast and India from November through March, and Bali or Koh Samui from May through September for dry skies, moderate heat, and peak travel comfort.',
    intro: 'From temperate Japanese seasons and Himalayan foothills to tropical Indian Ocean islands, timing your Asia trip around regional monsoon shifts makes all the difference.',
  },
  europe: {
    name: 'Europe',
    seoTitle: 'Best Month to Visit Europe 2027: 44 Cities & Coasts',
    seoDescription: 'Compare weather, rainfall, sea temps, crowds, and hotel prices across 44 European destinations from Lisbon and Paris to Santorini, Oslo, and Malta.',
    quickAnswer: 'The ideal overall window for Europe is May–June and September–early October, when highs stay comfortable (20–27°C / 68–81°F) with long daylight and lighter crowds than July–August. Mediterranean coasts stay warm for swimming into October, while Northern Europe peaks in June–August.',
    intro: 'Compare Mediterranean beaches, Alpine valleys, Central European capitals, and Nordic summers month by month to balance sunshine against peak-season congestion.',
  },
  americas: {
    name: 'Americas',
    seoTitle: 'Best Month to Visit the Americas 2027: 29 Top Guides',
    seoDescription: 'Compare monthly climate, hurricane windows, ski peaks, crowds, and budgets across 29 destinations in North, Central, and South America for 2027.',
    quickAnswer: 'The Americas flip seasons across the equator: visit Caribbean beaches, Mexico, Miami, and Peru highlands during dry months (December–April or May–September for Cusco), North American cities in May–June or September–October, and Patagonia or Rio from October through April.',
    intro: 'Navigate Caribbean dry windows, Pacific Northwest rainfall, Patagonian glacier treks, and inverted South American seasons across 29 curated guides.',
  },
  'middle-east': {
    name: 'Middle East',
    seoTitle: 'Best Month to Visit Middle East 2027: 5 Climate Guides',
    seoDescription: 'Avoid extreme summer heat with monthly comfort scores, rainfall, sea temperatures, and crowd data across Dubai, Abu Dhabi, Doha, Muscat, and Amman.',
    quickAnswer: 'Visit Dubai, Abu Dhabi, Doha, and Muscat strictly between November and March, when daytime highs drop to 24–28°C (75–82°F) with calm seas and sunny blue skies. Amman and Jordan shine brightest in spring (March–May) and autumn (September–November) with mild desert trekking weather.',
    intro: 'Desert cities and Red Sea corridors reward careful winter-sun timing, skipping intense 40°C+ summer peaks in favor of crisp outdoor dining and beach weather.',
  },
  africa: {
    name: 'Africa',
    seoTitle: 'Best Month to Visit Africa 2027: 14 Destinations Guide',
    seoDescription: 'Compare monthly dry seasons, wildlife safari windows, sea temperatures, and budgets across Serengeti, Victoria Falls, Cairo, Marrakech, and islands.',
    quickAnswer: 'Africa’s top destinations split between dry safari seasons and Red Sea warmth: visit Cairo, Luxor, Sharm El Sheikh, and Marrakech in October–April, Cape Town in November–March, Serengeti and Victoria Falls in June–October, and Mauritius or Seychelles in May and October.',
    intro: 'Time your safari drives, waterfall sprays, Red Sea dives, and desert souk walks around dry-season clarity across fourteen iconic African destinations.',
  },
  oceania: {
    name: 'Oceania',
    seoTitle: 'Best Month to Visit Oceania 2027: 10 Island & City Guides',
    seoDescription: 'Plan Australia, New Zealand, Fiji, and Bora Bora travel with monthly climate, cyclone-safe windows, sea warmth, and crowd calendars across 10 guides.',
    quickAnswer: 'In Oceania, southern summers run December through February—ideal for Sydney, Melbourne, Adelaide, Brisbane, Perth, and Auckland—while Queenstown and Rotorua shine in autumn and winter. Tropical South Pacific islands like Fiji and Bora Bora stay driest from May through October.',
    intro: 'Balance Southern Hemisphere summer heat, geothermal North Island valleys, and dry South Pacific trade winds across Australia, New Zealand, and Polynesia.',
  },
};

export function getComparePresetBySlug(slug: string): ComparePreset | undefined {
  return COMPARE_PRESETS.find((p) => p.slug === slug);
}

export function getCollectionBySlug(slug: string): CuratedCollection | undefined {
  return CURATED_COLLECTIONS.find((c) => c.slug === slug);
}

export const ALL_COLLECTION_SLUGS: CollectionSlug[] = CURATED_COLLECTIONS.map((c) => c.slug);
export const ALL_REGION_SLUGS: RegionSlug[] = [
  'asia',
  'europe',
  'americas',
  'middle-east',
  'africa',
  'oceania',
];
