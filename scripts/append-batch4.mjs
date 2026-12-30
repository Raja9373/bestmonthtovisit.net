import fs from 'node:fs';
import path from 'node:path';

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];
const MONTH_LABELS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// [slug, name, country, region, subregion, coastal, lat, lon, currency, budgetUsd, peakFestival, climateType, tags[], highs[12], lows[12], rain[12], seaOffset, signatureHighlight]
const BATCH4 = [
  // --- ASIA (16) ---
  ['shimla', 'Shimla', 'India', 'asia', 'South Asia', false, 31.10, 77.17, 'INR', 48, 'Summer Festival (Jun)', 'Subtropical Highland', ['nature', 'budget', 'spring'], [11,12,17,22,26,25,21,20,21,19,16,13], [2,3,7,11,15,16,15,15,13,9,6,3], [66,72,68,48,62,188,430,415,158,32,16,28], null, 'pine-lined Ridge walks and heritage toy-train rides'],
  ['rishikesh', 'Rishikesh', 'India', 'asia', 'South Asia', false, 30.09, 78.27, 'INR', 42, 'International Yoga Fest (Mar)', 'Humid Subtropical', ['culture', 'nature', 'budget', 'spring'], [20,23,29,35,39,37,32,31,32,30,26,22], [7,9,14,19,23,25,25,24,22,16,11,7], [46,42,35,19,38,165,510,485,195,28,8,18], null, 'Ganges river rafting and sunrise yoga retreats'],
  ['leh-ladakh', 'Leh-Ladakh', 'India', 'asia', 'South Asia', false, 34.15, 77.58, 'INR', 58, 'Hemis Monastery Festival (Jun)', 'Cold Desert Highland', ['nature', 'summer', 'budget'], [2,5,10,16,21,25,28,27,24,17,10,4], [-14,-11,-5,0,4,9,12,12,7,0,-7,-12], [11,9,11,7,8,5,15,16,9,4,3,6], null, 'high-altitude Himalayan passes and turquoise Pangong Lake'],
  ['munnar', 'Munnar', 'India', 'asia', 'South Asia', false, 10.09, 77.06, 'INR', 50, 'Neelakurinji & Harvest (Sep)', 'Subtropical Highland', ['nature', 'budget', 'warm-winter'], [23,24,26,26,25,21,19,20,21,22,22,22], [10,11,13,15,16,15,15,15,14,14,12,11], [28,32,48,132,265,680,740,485,295,310,175,62], null, 'rolling emerald tea estates and misty Western Ghats peaks'],
  ['andaman-islands', 'Andaman Islands', 'India', 'asia', 'South Asia', true, 11.62, 92.73, 'INR', 72, 'Island Tourism Festival (Jan)', 'Tropical Monsoon', ['beach', 'warm-winter'], [29,30,31,32,31,29,29,29,29,29,29,29], [22,22,23,25,25,24,24,24,24,24,23,22], [42,24,26,65,365,455,410,415,445,305,245,148], -2, 'crystal-clear Radhanagar Beach coral reefs and calm winter bays'],
  ['pokhara', 'Pokhara', 'Nepal', 'asia', 'South Asia', false, 28.21, 83.99, 'NPR', 38, 'Street Festival (Dec)', 'Humid Subtropical', ['nature', 'budget', 'autumn'], [20,22,27,30,30,30,29,29,28,26,23,20], [7,9,13,16,19,21,22,22,20,16,11,8], [23,35,58,125,355,668,940,865,642,145,22,18], null, 'mirror-still Phewa Lake views of the Annapurna massif'],
  ['luang-prabang', 'Luang Prabang', 'Laos', 'asia', 'Southeast Asia', false, 19.89, 102.13, 'LAK', 45, 'Pi Mai Lao New Year (Apr)', 'Tropical Savanna', ['culture', 'budget', 'warm-winter'], [27,30,33,35,34,32,31,31,31,30,28,26], [13,14,17,21,23,24,24,23,23,20,17,14], [14,18,32,102,165,198,252,295,228,118,28,14], null, 'golden Buddhist temples, Mekong sunsets, and Kuang Si cascades'],
  ['boracay', 'Boracay', 'Philippines', 'asia', 'Southeast Asia', true, 11.97, 121.92, 'PHP', 80, 'Ati-Atihan Festival (Jan)', 'Tropical Monsoon', ['beach', 'warm-winter'], [29,30,31,32,32,31,30,30,30,30,30,29], [24,24,24,25,26,26,25,25,25,25,25,24], [88,52,58,64,142,265,335,310,275,265,198,145], -1, 'powdery White Beach sunsets and gentle dry-season trade winds'],
  ['palawan', 'Palawan', 'Philippines', 'asia', 'Southeast Asia', true, 9.84, 118.74, 'PHP', 75, 'Baragatan Festival (Jun)', 'Tropical Monsoon', ['beach', 'nature', 'warm-winter'], [30,31,32,33,32,31,30,30,30,30,30,30], [23,23,24,25,25,25,24,24,24,24,24,23], [38,24,32,46,142,215,245,228,235,218,162,108], -2, 'limestone lagoons around El Nido and Coron island-hopping'],
  ['cebu', 'Cebu', 'Philippines', 'asia', 'Southeast Asia', true, 10.32, 123.89, 'PHP', 62, 'Sinulog Festival (Jan)', 'Tropical Monsoon', ['beach', 'budget', 'culture'], [30,30,31,32,32,31,31,31,31,31,30,30], [24,24,24,25,25,25,25,25,25,25,24,24], [108,72,58,56,118,176,192,165,184,195,152,126], -2, 'whale-shark coast coves, sardine runs, and heritage plazas'],
  ['busan', 'Busan', 'South Korea', 'asia', 'East Asia', true, 35.18, 129.08, 'KRW', 95, 'Busan Film Festival (Oct)', 'Humid Subtropical', ['beach', 'city', 'autumn'], [8,10,13,18,22,25,28,29,26,22,16,10], [0,2,5,10,14,18,22,23,19,13,7,2], [34,47,84,132,158,207,315,260,185,68,54,28], -4, 'Haeundae coastal boardwalks, seafood markets, and Gamcheon hills'],
  ['sapporo', 'Sapporo', 'Japan', 'asia', 'East Asia', false, 43.06, 141.35, 'JPY', 115, 'Sapporo Snow Festival (Feb)', 'Humid Continental', ['nature', 'summer', 'food'], [-1,0,4,11,17,22,25,26,22,16,8,2], [-7,-7,-3,3,9,13,18,19,14,8,2,-4], [113,94,78,57,53,47,81,124,135,109,104,112], null, 'powder snow sculptures in February and lavender hills in July'],
  ['okinawa', 'Okinawa', 'Japan', 'asia', 'East Asia', true, 26.21, 127.68, 'JPY', 110, 'Naha Tug-of-War (Oct)', 'Humid Subtropical', ['beach', 'shoulder'], [20,20,22,24,27,30,32,32,31,28,24,21], [15,15,17,19,22,25,27,27,26,23,20,16], [107,119,161,166,232,247,141,241,260,153,110,103], -2, 'coral-reef Kerama blues and subtropical island culture'],
  ['macau', 'Macau', 'China', 'asia', 'East Asia', true, 22.20, 113.54, 'MOP', 135, 'Macau Grand Prix (Nov)', 'Humid Subtropical', ['city', 'food', 'autumn'], [18,19,21,25,29,31,32,32,30,28,24,20], [13,14,16,20,24,26,27,27,26,23,19,14], [32,59,82,175,315,382,272,332,248,96,42,29], -1, 'Portuguese-tiled heritage squares and glowing harbor skylines'],
  ['almaty', 'Almaty', 'Kazakhstan', 'asia', 'Central Asia', false, 43.24, 76.89, 'KZT', 68, 'Nauryz Spring Festival (Mar)', 'Humid Continental', ['nature', 'budget', 'autumn'], [0,2,10,18,24,29,32,31,25,17,8,2], [-9,-7,0,6,11,16,19,17,12,5,-2,-7], [34,35,66,112,104,61,39,28,28,53,52,41], null, 'Tian Shan mountain lakes, Big Almaty Peak, and apple orchards'],
  ['baku', 'Baku', 'Azerbaijan', 'asia', 'Caucasus', true, 40.41, 49.87, 'AZN', 72, 'Novruz Spring Fest (Mar)', 'Cold Semi-Arid', ['culture', 'budget', 'shoulder'], [7,7,10,16,22,28,31,31,26,20,14,9], [2,2,5,9,15,20,23,23,19,14,9,4], [21,20,21,18,18,8,2,6,15,25,30,26], -6, 'Caspian Sea promenades beside walled Old City stonework'],

  // --- EUROPE (14) ---
  ['bruges', 'Bruges', 'Belgium', 'europe', 'Western Europe', false, 51.21, 3.22, 'EUR', 165, 'Procession of Holy Blood (May)', 'Oceanic', ['culture', 'spring', 'autumn'], [6,7,10,14,18,21,23,23,20,15,10,7], [1,1,3,5,9,12,14,14,11,8,4,2], [69,51,57,49,64,69,72,76,74,78,79,76], null, 'medieval canal reflections, belfry chimes, and chocolate ateliers'],
  ['porto', 'Porto', 'Portugal', 'europe', 'Southern Europe', true, 41.16, -8.63, 'EUR', 115, 'Sao Joao Festival (Jun)', 'Mediterranean', ['city', 'food', 'budget', 'shoulder'], [14,15,17,19,21,24,26,26,25,21,17,15], [5,6,8,10,12,15,16,16,15,12,9,6], [147,111,96,101,90,46,20,27,71,138,158,181], -5, 'Douro River wine cellars, azulejo stations, and Atlantic surf'],
  ['valencia', 'Valencia', 'Spain', 'europe', 'Southern Europe', true, 39.47, -0.38, 'EUR', 120, 'Las Fallas (Mar)', 'Mediterranean', ['beach', 'city', 'shoulder'], [16,17,19,21,25,29,31,32,29,24,19,17], [7,8,10,12,15,19,22,23,20,16,11,8], [36,33,33,38,34,20,11,22,63,76,56,48], -4, 'Turia park gardens, futuristic arts domes, and paella coast'],
  ['palma-de-mallorca', 'Palma de Mallorca', 'Spain', 'europe', 'Southern Europe', true, 39.57, 2.65, 'EUR', 155, 'Sant Sebastia (Jan)', 'Mediterranean', ['beach', 'shoulder'], [15,15,18,20,24,28,31,31,28,24,19,16], [8,8,10,12,15,19,22,23,20,17,12,9], [36,34,28,35,32,14,6,18,52,68,54,48], -4, 'Tramuntana limestone coves and golden sandstone cathedral bays'],
  ['mykonos', 'Mykonos', 'Greece', 'europe', 'Southern Europe', true, 37.45, 25.33, 'EUR', 215, 'Cycladic Summer Nights (Jul)', 'Mediterranean', ['beach', 'shoulder'], [14,14,16,19,23,27,29,29,26,22,19,16], [9,9,10,13,16,20,22,22,20,17,14,11], [78,61,44,24,13,4,1,2,12,35,58,76], -4, 'whitewashed wind-swept lanes and turquoise Aegean beach clubs'],
  ['split', 'Split', 'Croatia', 'europe', 'Southern Europe', true, 43.51, 16.44, 'EUR', 135, 'Ultra Europe & Summer (Jul)', 'Mediterranean', ['beach', 'shoulder'], [11,12,15,19,24,28,31,31,26,21,16,12], [5,5,8,11,15,19,22,22,18,14,10,6], [78,65,64,63,56,48,26,41,69,80,113,102], -5, 'Roman Diocletian walls paired with ferry hops to Hvar and Vis'],
  ['kotor', 'Kotor', 'Montenegro', 'europe', 'Southern Europe', true, 42.42, 18.77, 'EUR', 110, 'Kotor Summer Carnival (Aug)', 'Mediterranean', ['nature', 'budget', 'shoulder'], [12,12,15,19,23,28,31,31,26,21,16,13], [4,4,6,10,14,18,20,20,16,12,9,5], [148,136,128,112,86,62,38,54,108,162,218,184], -5, 'fjord-like Adriatic cliffs cradling fortified Venetian streets'],
  ['sofia', 'Sofia', 'Bulgaria', 'europe', 'Eastern Europe', false, 42.70, 23.32, 'BGN', 68, 'Surva Folk Festival (Jan)', 'Humid Continental', ['culture', 'budget', 'autumn'], [3,5,10,16,21,25,28,28,23,17,10,4], [-4,-2,1,6,10,14,16,16,12,7,2,-3], [36,34,38,51,73,76,53,51,48,40,46,45], null, 'domed cathedrals framed by the sweeping Vitosha mountain ridge'],
  ['bucharest', 'Bucharest', 'Romania', 'europe', 'Eastern Europe', false, 44.43, 26.10, 'RON', 72, 'George Enescu Festival (Sep)', 'Humid Continental', ['city', 'budget', 'autumn'], [2,5,11,18,24,28,30,30,25,18,10,4], [-5,-3,1,6,11,15,17,17,12,7,2,-3], [42,36,41,47,68,78,64,53,42,39,46,45], null, 'Belle Epoque boulevards, thermal spas, and lively Old Town cafes'],
  ['oslo', 'Oslo', 'Norway', 'europe', 'Northern Europe', true, 59.91, 10.75, 'NOK', 205, 'Oya Music Festival (Aug)', 'Humid Continental', ['city', 'summer'], [0,1,5,11,17,21,23,21,16,10,5,1], [-5,-5,-2,2,8,12,14,13,9,4,0,-4], [55,41,46,42,54,68,82,91,83,84,74,56], -7, 'harborfront saunas, sculpted opera roofs, and forested islands'],
  ['bergen', 'Bergen', 'Norway', 'europe', 'Northern Europe', true, 60.39, 5.32, 'NOK', 195, 'Bergen Intl Festival (May)', 'Temperate Oceanic', ['nature', 'summer'], [4,4,6,10,15,18,20,19,15,11,7,5], [0,-1,1,4,7,11,13,13,10,6,3,1], [238,186,184,138,104,132,158,204,262,276,258,246], -6, 'wooden Bryggen wharves opening directly onto western fjords'],
  ['helsinki', 'Helsinki', 'Finland', 'europe', 'Northern Europe', true, 60.17, 24.94, 'EUR', 180, 'Midsummer Seurasaari (Jun)', 'Humid Continental', ['city', 'summer'], [-2,-2,2,8,15,19,22,20,15,9,4,1], [-7,-7,-4,1,6,11,14,13,9,4,0,-4], [52,36,38,32,37,57,63,80,56,76,70,58], -7, 'Baltic seafront design districts, smoke saunas, and endless June light'],
  ['tallinn', 'Tallinn', 'Estonia', 'europe', 'Northern Europe', true, 59.44, 24.75, 'EUR', 110, 'Song & Dance Festival (Jul)', 'Humid Continental', ['culture', 'budget', 'summer'], [-1,-2,2,9,15,19,22,20,15,9,4,1], [-6,-6,-3,1,6,11,14,13,9,4,0,-3], [56,40,37,35,37,68,82,85,58,78,64,53], -7, 'fairy-tale turret walls and snow-dusted winter Old Town squares'],
  ['malta', 'Malta', 'Malta', 'europe', 'Southern Europe', true, 35.90, 14.51, 'EUR', 125, 'Isle of MTV & Village Festas', 'Mediterranean', ['beach', 'culture', 'shoulder'], [15,16,17,20,24,29,32,32,29,25,21,17], [9,9,10,12,16,20,22,23,21,18,14,11], [89,61,41,23,9,4,1,7,40,90,80,112], -4, 'honey-stone Valletta bastions and glowing Blue Lagoon coves'],

  // --- AMERICAS (10) ---
  ['los-angeles', 'Los Angeles', 'United States', 'americas', 'North America', true, 34.05, -118.24, 'USD', 225, 'Desert-to-Coast Sunshine', 'Mediterranean', ['city', 'beach', 'shoulder'], [20,20,21,22,23,25,28,29,28,25,22,20], [9,10,11,12,14,16,18,18,18,15,11,9], [79,92,62,23,8,2,0,1,6,17,26,59], -4, 'Pacific canyon trails, Santa Monica piers, and bright golden light'],
  ['seattle', 'Seattle', 'United States', 'americas', 'North America', true, 47.61, -122.33, 'USD', 200, 'Seafair Summer (Aug)', 'Warm Mediterranean', ['city', 'nature', 'summer'], [8,10,12,15,19,22,25,25,22,15,10,8], [3,3,4,6,9,12,14,14,12,8,5,3], [142,92,94,69,48,38,18,22,38,88,160,136], -7, 'Puget Sound ferries, evergreen parks, and clear summer Rainier views'],
  ['boston', 'Boston', 'United States', 'americas', 'North America', true, 42.36, -71.06, 'USD', 220, 'Boston Marathon & Fall Foliage', 'Humid Continental', ['city', 'culture', 'autumn'], [2,4,8,14,20,25,28,27,23,17,11,5], [-6,-4,0,5,10,16,19,18,14,8,3,-2], [92,84,110,95,88,99,87,82,88,100,101,96], -6, 'brick Freedom Trail walks and fiery New England October maples'],
  ['austin', 'Austin', 'United States', 'americas', 'North America', false, 30.27, -97.74, 'USD', 185, 'SXSW & ACL Music Fest (Mar/Oct)', 'Humid Subtropical', ['city', 'food', 'spring'], [16,19,23,27,31,34,36,37,33,28,22,17], [5,7,11,15,19,23,24,24,21,15,10,6], [56,51,68,53,111,110,50,60,76,99,74,61], null, 'live-music avenues, Hill Country springs, and smoky barbecue'],
  ['montreal', 'Montreal', 'Canada', 'americas', 'North America', false, 45.50, -73.57, 'CAD', 165, 'Montreal Jazz Festival (Jul)', 'Humid Continental', ['city', 'culture', 'autumn'], [-5,-3,3,11,19,24,26,25,20,13,6,-2], [-13,-12,-6,1,8,13,16,15,10,4,-2,-9], [77,63,69,82,81,87,90,94,83,91,96,81], null, 'cobblestone Old Montreal patios and crisp Mount Royal foliage'],
  ['tulum', 'Tulum', 'Mexico', 'americas', 'Central America', true, 20.21, -87.46, 'MXN', 150, 'Dry Cenote Season (Jan–Apr)', 'Tropical Savanna', ['beach', 'warm-winter'], [28,29,30,31,32,32,33,33,32,31,29,28], [19,19,21,22,24,24,24,24,24,23,21,20], [64,45,42,48,112,158,96,118,215,198,108,74], -1, 'cliffside Mayan ruins hovering above turquoise Caribbean water'],
  ['playa-del-carmen', 'Playa del Carmen', 'Mexico', 'americas', 'Central America', true, 20.63, -87.07, 'MXN', 135, 'BPM & Dry Beach Peak (Feb)', 'Tropical Savanna', ['beach', 'warm-winter'], [28,29,30,31,32,32,33,33,32,31,29,28], [20,20,21,22,24,25,25,25,24,23,22,20], [72,48,40,46,98,148,88,108,205,196,115,78], -1, 'coral reefs, Quinta Avenida evenings, and easy Cozumel ferries'],
  ['lima', 'Lima', 'Peru', 'americas', 'South America', true, -12.05, -77.04, 'PEN', 85, 'Mistura Food Season (Sep)', 'Arid Coastal', ['food', 'culture', 'warm-winter'], [26,27,26,24,22,20,19,19,19,20,22,24], [19,20,19,18,16,15,14,14,14,15,16,18], [1,1,1,0,0,2,2,2,1,0,0,1], -5, 'cliff-top Miraflores sunsets and world-famous ceviche kitchens'],
  ['medellin', 'Medellin', 'Colombia', 'americas', 'South America', false, 6.24, -75.58, 'COP', 65, 'Feria de las Flores (Aug)', 'Tropical Highland', ['city', 'budget', 'spring'], [28,28,28,27,27,28,28,28,27,27,27,27], [17,17,17,17,17,17,17,17,17,17,17,17], [63,82,129,171,214,139,126,153,182,216,156,88], null, 'eternal-spring valley weather, cable cars, and orchid hills'],
  ['el-calafate', 'Patagonia (El Calafate)', 'Argentina', 'americas', 'South America', false, -50.34, -72.26, 'ARS', 140, 'Southern Summer Trekking (Jan)', 'Cold Steppe', ['nature', 'warm-winter'], [19,18,15,11,7,4,4,6,10,14,16,18], [8,7,5,2,-1,-3,-3,-1,1,4,6,7], [11,14,17,22,25,22,19,18,13,12,11,13], null, 'towering blue walls of Perito Moreno Glacier and wild steppe winds'],

  // --- MIDDLE EAST, AFRICA & OCEANIA (10) ---
  ['sharm-el-sheikh', 'Sharm El Sheikh', 'Egypt', 'africa', 'North Africa', true, 27.92, 34.33, 'EGP', 95, 'Red Sea Dive Peak (Oct/Nov)', 'Hot Desert', ['beach', 'warm-winter'], [22,23,26,30,34,37,38,38,36,32,27,23], [13,14,16,20,24,26,28,28,26,23,19,15], [1,1,1,0,0,0,0,0,0,1,1,1], -1, 'sunny winter desert beaches and coral walls of Ras Mohammed'],
  ['luxor', 'Luxor', 'Egypt', 'africa', 'North Africa', false, 25.69, 32.64, 'EGP', 70, 'Winter Nile Cruise Season (Jan)', 'Hot Desert', ['culture', 'budget', 'warm-winter'], [23,25,29,35,39,41,41,41,39,35,29,24], [6,7,11,16,21,23,24,24,22,18,12,7], [0,0,0,0,0,0,0,0,0,0,0,0], null, 'sunrise hot-air balloons over Karnak and the Valley of the Kings'],
  ['tunis', 'Tunis', 'Tunisia', 'africa', 'North Africa', true, 36.81, 10.18, 'TND', 68, 'Carthage Intl Festival (Jul)', 'Mediterranean', ['culture', 'budget', 'spring'], [16,17,19,22,26,30,33,34,30,26,21,17], [7,8,9,11,14,18,21,22,20,16,12,8], [59,57,47,38,22,10,3,7,32,66,56,67], -4, 'blue-and-white Sidi Bou Said cliffs beside ancient Carthage'],
  ['victoria-falls', 'Victoria Falls', 'Zimbabwe', 'africa', 'Southern Africa', false, -17.92, 25.85, 'USD', 150, 'Peak Spray & Dry Safari (May/Aug)', 'Humid Subtropical', ['nature', 'summer'], [30,29,30,30,28,26,26,29,33,35,33,30], [19,19,18,16,12,9,9,12,16,19,20,19], [164,136,81,22,3,1,0,0,2,23,66,158], null, 'thundering Zambezi cascades and golden dry-season wildlife drives'],
  ['serengeti', 'Serengeti', 'Tanzania', 'africa', 'East Africa', false, -2.33, 34.83, 'USD', 280, 'Great Migration Crossing (Jul–Sep)', 'Tropical Savanna', ['nature', 'summer'], [28,28,28,27,26,26,26,27,29,29,28,28], [15,15,16,16,14,12,11,12,13,14,15,15], [84,88,118,142,76,18,12,16,24,48,96,104], null, 'endless golden savannas echoing with wildebeest migration herds'],
  ['kigali', 'Kigali', 'Rwanda', 'africa', 'East Africa', false, -1.94, 30.06, 'RWF', 120, 'Kwita Izina Gorilla Naming (Sep)', 'Tropical Highland', ['nature', 'culture', 'summer'], [27,27,27,25,25,26,27,28,28,26,25,26], [16,16,16,16,16,15,15,16,16,16,16,16], [76,88,114,155,92,22,12,34,69,102,119,86], null, 'clean hillside boulevards launching dry-season gorilla treks'],
  ['cape-verde', 'Cape Verde', 'Cape Verde', 'africa', 'West Africa', true, 16.00, -24.01, 'CVE', 95, 'Mindelo Carnival (Feb)', 'Hot Arid', ['beach', 'warm-winter'], [24,24,25,25,26,27,28,29,29,29,27,25], [19,18,19,19,20,21,22,24,24,23,22,20], [5,2,1,0,0,0,6,34,42,16,4,3], -1, 'sun-baked Sal beaches, trade-wind kite surfing, and morna music'],
  ['brisbane', 'Brisbane', 'Australia', 'oceania', 'Australia', true, -27.47, 153.03, 'AUD', 165, 'Brisbane Festival (Sep)', 'Humid Subtropical', ['city', 'beach', 'warm-winter'], [29,29,28,26,24,21,21,22,25,27,28,29], [21,21,20,17,14,11,10,10,13,16,18,20], [138,142,135,98,85,68,52,42,36,78,96,125], -4, 'riverfront parklands and gateway ferries to sandy Moreton islands'],
  ['adelaide', 'Adelaide', 'Australia', 'oceania', 'Australia', true, -34.93, 138.60, 'AUD', 145, 'Adelaide Fringe (Feb/Mar)', 'Mediterranean', ['food', 'culture', 'shoulder'], [29,29,26,22,19,16,15,16,19,22,25,27], [17,17,15,12,10,8,7,8,9,11,14,15], [19,14,26,38,61,79,76,68,58,41,29,28], -6, 'Barossa wine valleys, art festivals, and wide Gulf St Vincent shores'],
  ['rotorua', 'Rotorua', 'New Zealand', 'oceania', 'New Zealand', false, -38.14, 176.25, 'NZD', 150, 'Matariki Maori New Year (Jun)', 'Oceanic', ['nature', 'autumn', 'shoulder'], [23,23,21,18,15,12,12,13,15,17,19,21], [12,12,11,8,5,3,3,3,5,7,9,11], [95,92,98,108,118,132,142,130,115,112,96,112], null, 'steaming geothermal pools, redwood groves, and Maori cultural shows'],
];

function computeDaylight(lat, monthIdx) {
  const decl = 23.44 * Math.sin(((2 * Math.PI) / 365) * ((monthIdx * 30.4 + 15) - 81));
  const latRad = (lat * Math.PI) / 180;
  const declRad = (decl * Math.PI) / 180;
  let cosH = -Math.tan(latRad) * Math.tan(declRad);
  cosH = Math.max(-0.98, Math.min(0.98, cosH));
  return Number(((2 * Math.acos(cosH) * 180) / Math.PI / 15).toFixed(1));
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function makeTitle(name, bestShort) {
  const opts = [
    `Best Time to Visit ${name} 2027: Weather & Month Guide`,
    `Best Month to Visit ${name} 2027 (${bestShort} Peak)`,
    `Best Time to Visit ${name} 2027 | Monthly Climate Guide`,
    `Best Time to Visit ${name} 2027: Climate & Budget Guide`,
    `Best Time to Visit ${name} 2027 — Weather & Cost`,
    `Best Time to Visit ${name} 2027 Guide`,
  ];
  for (const o of opts) {
    if (o.length >= 50 && o.length <= 62) return o;
  }
  const base = `Best Time to Visit ${name} 2027`;
  if (base.length < 50) return `${base}: Monthly Weather & Crowd Guide`.slice(0, 62);
  return `${name} Travel Guide 2027: Best Months & Weather`.slice(0, 62);
}

function makeDesc(name, country, bestNames, peakHi, dryRain) {
  const c1 = `Plan 2027 travel to ${name}, ${country} with monthly highs, rain, crowds, and costs. Top months: ${bestNames} (${peakHi}°C, ~${dryRain} mm rain).`;
  if (c1.length >= 140 && c1.length <= 158) return c1;
  const c2 = `Compare 12-month weather, rainfall, crowds, and daily budgets for ${name}, ${country} in 2027. Ideal window: ${bestNames} with ~${peakHi}°C highs.`;
  if (c2.length >= 140 && c2.length <= 158) return c2;
  const c3 = `Best month to visit ${name}, ${country} in 2027: check temperatures, rainfall, crowd levels, festivals, and travel costs. Peak: ${bestNames}.`;
  if (c3.length >= 140 && c3.length <= 158) return c3;
  if (c3.length < 140) return `${c3} Free climate chart & packing tips.`.slice(0, 158);
  return c3.slice(0, 155).replace(/\s+\S*$/, '') + '.';
}

function ensureWordCount(text, extra) {
  const words = text.trim().split(/\s+/);
  if (words.length >= 40 && words.length <= 60) return words.join(' ');
  if (words.length > 60) return words.slice(0, 56).join(' ').replace(/[,;:-]+$/, '') + '.';
  return [...words, ...extra.trim().split(/\s+/)].slice(0, 52).join(' ').replace(/[,;:-]+$/, '') + '.';
}

const existingPath = path.resolve(process.cwd(), 'src/data/destinations.json');
const existing = JSON.parse(fs.readFileSync(existingPath, 'utf8'));
const existingSlugs = new Set(existing.map((d) => d.slug));

const added = [];
for (const s of BATCH4) {
  const [slug, name, country, region, subregion, coastal, lat, lon, currency, budgetUsd, peakFestival, climateType, tags, highs, lows, rains, seaOffset, highlight] = s;
  if (existingSlugs.has(slug)) {
    throw new Error(`Duplicate slug detected in Batch 4: ${slug}`);
  }
  existingSlugs.add(slug);

  const rawMonthly = MONTHS.map((m, i) => {
    const hi = highs[i];
    const lo = lows[i];
    const rain = rains[i];
    const daylight = computeDaylight(lat, i);
    const rainDays = clamp(rain / 14 + (rain > 20 ? 2 : 0), 0, 26);
    const humidity = clamp(40 + Math.min(46, rain / 5.2) + (Math.abs(lat) < 20 ? 10 : 0), 20, 92);
    const sunHours = Number(Math.max(2.5, Math.min(daylight - 1.1, daylight * 0.78 - rainDays * 0.22)).toFixed(1));
    const seaTempC = coastal && seaOffset !== null ? clamp(hi + seaOffset, 7, 30) : null;
    const uvIndex = clamp((10 - Math.abs(lat) / 9) + (hi - 18) * 0.16 - (rain > 200 ? 1.5 : 0), 1, 12);

    const tempPenalty = hi > 29 ? (hi - 29) * 3.8 : hi < 20 ? (20 - hi) * 2.2 : 0;
    const rainPenalty = rain > 40 ? Math.min(38, (rain - 40) * 0.14) : 0;
    const humPenalty = humidity > 75 ? (humidity - 75) * 0.45 : 0;
    const comfortScore = clamp(96 - tempPenalty - rainPenalty - humPenalty, 30, 96);

    return {
      month: m,
      monthIndex: i,
      highC: hi,
      lowC: lo,
      rainMm: rain,
      rainDays,
      sunHours,
      humidityPct: humidity,
      seaTempC,
      uvIndex,
      daylightHours: daylight,
      comfortScore,
    };
  });

  const sortedIdx = rawMonthly
    .map((m) => ({ i: m.monthIndex, score: m.comfortScore }))
    .sort((a, b) => b.score - a.score);

  const bestIdx = sortedIdx.slice(0, 3).map((x) => x.i).sort((a, b) => a - b);
  const shoulderIdx = sortedIdx.slice(3, 6).map((x) => x.i).sort((a, b) => a - b);
  const worstIdx = sortedIdx.slice(9, 12).map((x) => x.i);

  const monthly = rawMonthly.map((m) => {
    const isPeak = bestIdx.includes(m.monthIndex);
    const isShoulder = shoulderIdx.includes(m.monthIndex);
    const season = isPeak ? 'peak' : isShoulder ? 'shoulder' : 'off-peak';
    const crowdIndex = clamp(
      season === 'peak' ? 74 + (m.monthIndex % 3) * 7 : season === 'shoulder' ? 50 + (m.monthIndex % 4) * 5 : 26 + (m.monthIndex % 4) * 6,
      16,
      98
    );
    const priceIndex = clamp(
      season === 'peak' ? 76 + (m.monthIndex % 3) * 6 : season === 'shoulder' ? 54 + (m.monthIndex % 4) * 5 : 32 + (m.monthIndex % 4) * 5,
      22,
      98
    );
    const packingTip =
      m.highC >= 30
        ? `Pack airy linen, wide-brim hat, UV sunglasses, and SPF 50+ for ${name}'s sunny ${MONTH_LABELS[m.monthIndex]} afternoons.`
        : m.highC >= 22
        ? m.rainMm > 140
          ? `Bring quick-dry clothing, packable rain shell, and non-slip footwear for passing tropical showers.`
          : `Light daytime cottons and a breathable evening wrap handle ${name}'s ${MONTH_LABELS[m.monthIndex]} breezes cleanly.`
        : m.highC >= 12
        ? `Layer merino sweaters with a wind-resistant jacket and sturdy walking shoes for ${MONTH_LABELS[m.monthIndex]} outings.`
        : `Pack thermal base layers, insulated outerwear, warm gloves, and waterproof boots for ${name}'s chill.`;

    const verdict =
      season === 'peak'
        ? `Standout timing for ${highlight} with ${m.comfortScore}/100 comfort and ${m.highC}°C afternoons.`
        : season === 'shoulder'
        ? `Balanced ${MONTH_LABELS[m.monthIndex]} value—pleasant ${m.highC}°C days and lighter demand near ${highlight}.`
        : `Lower-crowd ${MONTH_LABELS[m.monthIndex]} window (${m.rainMm} mm rain, ${m.highC}°C highs) rewarding flexible budgets.`;

    return {
      ...m,
      crowdIndex,
      priceIndex,
      season,
      festival: isPeak ? peakFestival : `${MONTH_LABELS[m.monthIndex]} regional food & craft markets`,
      packingTip,
      verdict,
    };
  });

  const bestMonths = bestIdx.map((i) => MONTHS[i]);
  const shoulderMonths = shoulderIdx.map((i) => MONTHS[i]);
  const rainyMonths = [...rawMonthly].sort((a, b) => b.rainMm - a.rainMm).slice(0, 3).map((m) => m.month);
  const bestNames = bestIdx.map((i) => MONTH_LABELS[i]).join(', ');
  const bestShort = MONTH_LABELS[bestIdx[0]].slice(0, 3);
  const peakM = monthly[bestIdx[0]];
  const shM = monthly[shoulderIdx[0]];
  const wetM = monthly[worstIdx[0]];

  const qaBase = `Plan ${name}, ${country} around ${bestNames} for ${highlight}: daytime highs settle near ${peakM.highC}°C with ${peakM.rainMm} mm rainfall and a ${peakM.comfortScore}/100 comfort score. Travelers chasing softer rates near $${budgetUsd}/day should target ${MONTH_LABELS[shoulderIdx[0]]} (${shM.highC}°C, ${shM.crowdIndex}/100 crowds).`;
  const quickAnswer = ensureWordCount(
    qaBase,
    `Full 2027 rainfall, UV, daylight, and seasonal festival calendars sit directly below.`
  );

  added.push({
    slug,
    name,
    country,
    region,
    subregion,
    coastal,
    tags,
    lat,
    lon,
    currency,
    avgDailyBudgetUsd: budgetUsd,
    bestMonths,
    shoulderMonths,
    rainyMonths,
    peakFestival,
    overview: `${name} blends a ${climateType.toLowerCase()} climate across ${subregion} with ${highlight}. Optimum outdoor comfort arrives in ${bestNames}, while shoulder savings peak around ${shoulderIdx.map((i) => MONTH_LABELS[i]).join(', ')}.`,
    climateType,
    monthly,
    seoTitle: makeTitle(name, bestShort),
    seoDescription: makeDesc(name, country, bestNames, peakM.highC, peakM.rainMm),
    quickAnswer,
    faqs: [
      {
        q: `When is weather best for ${highlight} in ${name}?`,
        a: `${MONTH_LABELS[bestIdx[0]]} hits ${peakM.comfortScore}/100 comfort with ${peakM.highC}°C highs, ${peakM.rainMm} mm rain, and ${peakM.sunHours} daily sunshine hours across ${name}.`,
      },
      {
        q: `Which months bring fewer crowds and softer hotel rates in ${name}?`,
        a: `Deepest discounts arrive around ${MONTH_LABELS[worstIdx[0]]} (${wetM.rainMm} mm rain, ${wetM.crowdIndex}/100 crowds), while ${MONTH_LABELS[shoulderIdx[0]]} balances mild ${shM.highC}°C skies with lower pricing.`,
      },
      {
        q: `What daily budget works for ${name} (${currency}) in 2027?`,
        a: `Mid-range stays, local meals, and sightseeing average roughly $${budgetUsd} USD per day in ${name}, climbing 20–30% around ${peakFestival}.`,
      },
    ],
  });
}

const merged = [...existing, ...added];
if (merged.length !== 150) {
  throw new Error(`Expected 150 total destinations, got ${merged.length}`);
}

fs.writeFileSync(existingPath, JSON.stringify(merged, null, 2) + '\n', 'utf8');
console.log(`Added ${added.length} Batch 4 destinations. Total: ${merged.length} destinations (${merged.length * 12} monthly records).`);
