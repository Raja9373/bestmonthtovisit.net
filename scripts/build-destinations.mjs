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

// [slug, name, country, region, subregion, coastal, lat, lon, currency, budgetUsd, peakFestival, climateType, tags[], highs[12], lows[12], rain[12], seaOffset(null if inland)]
const DEST_SEEDS = [
  // --- ASIA (32) ---
  ['tokyo', 'Tokyo', 'Japan', 'asia', 'East Asia', true, 35.68, 139.65, 'JPY', 145, 'Cherry Blossom Hanami (Apr)', 'Humid Subtropical', ['city', 'culture', 'spring', 'autumn'], [10,11,14,19,24,27,31,32,28,23,17,12], [2,2,5,10,15,19,23,24,20,15,9,4], [52,56,118,125,138,168,154,168,210,198,92,51], -4],
  ['kyoto', 'Kyoto', 'Japan', 'asia', 'East Asia', false, 35.01, 135.77, 'JPY', 135, 'Gion Matsuri & Koyo (Jul/Nov)', 'Humid Subtropical', ['culture', 'spring', 'autumn'], [9,10,14,20,25,28,32,33,29,23,17,11], [1,1,4,9,14,19,23,24,20,14,8,3], [50,68,113,115,161,214,220,132,176,121,71,48], null],
  ['osaka', 'Osaka', 'Japan', 'asia', 'East Asia', true, 34.69, 135.50, 'JPY', 125, 'Tenjin Matsuri (Jul)', 'Humid Subtropical', ['city', 'food', 'spring', 'autumn'], [9,10,14,20,25,28,32,33,29,23,17,12], [3,3,6,11,16,20,24,25,22,16,10,5], [45,62,104,104,146,184,157,91,161,112,69,44], -3],
  ['seoul', 'Seoul', 'South Korea', 'asia', 'East Asia', false, 37.57, 126.98, 'KRW', 110, 'Yeouido Spring Flower (Apr)', 'Continental Monsoon', ['city', 'culture', 'spring', 'autumn'], [2,4,10,18,23,27,29,30,26,20,12,4], [-6,-4,1,8,13,18,22,22,17,10,3,-4], [21,25,47,65,106,133,395,364,169,52,53,22], null],
  ['beijing', 'Beijing', 'China', 'asia', 'East Asia', false, 39.90, 116.41, 'CNY', 85, 'Mid-Autumn Festival (Sep)', 'Humid Continental', ['culture', 'autumn', 'spring'], [2,5,12,20,26,30,31,30,26,19,10,3], [-8,-5,1,8,14,19,22,21,15,8,0,-6], [3,5,9,22,35,76,184,144,49,23,9,2], null],
  ['hong-kong', 'Hong Kong', 'China', 'asia', 'East Asia', true, 22.32, 114.17, 'HKD', 150, 'Chinese New Year (Jan/Feb)', 'Subtropical Monsoon', ['city', 'food', 'autumn'], [19,19,22,25,28,31,32,31,30,28,24,20], [14,15,17,21,24,27,27,27,26,23,19,15], [25,48,82,174,305,456,376,432,328,101,38,27], 1],
  ['taipei', 'Taipei', 'Taiwan', 'asia', 'East Asia', false, 25.03, 121.57, 'TWD', 90, 'Lantern Festival (Feb)', 'Humid Subtropical', ['city', 'food', 'autumn'], [19,20,22,26,29,32,34,34,31,28,24,20], [14,14,16,19,22,25,26,26,24,22,19,15], [83,170,180,178,234,326,245,322,360,149,83,73], null],
  ['bali', 'Bali', 'Indonesia', 'asia', 'Southeast Asia', true, -8.34, 115.09, 'IDR', 75, 'Nyepi Day of Silence (Mar)', 'Tropical Wet-Dry', ['beach', 'nature', 'shoulder'], [30,30,31,31,30,29,29,29,30,31,31,31], [24,24,24,24,23,22,22,22,23,24,24,24], [345,275,235,98,75,58,42,26,48,96,178,295], -1],
  ['yogyakarta', 'Yogyakarta', 'Indonesia', 'asia', 'Southeast Asia', false, -7.80, 110.36, 'IDR', 45, 'Waisak at Borobudur (May)', 'Tropical Monsoon', ['culture', 'budget'], [30,30,31,31,31,31,30,31,32,32,31,30], [23,23,23,23,22,21,20,20,21,22,23,23], [352,306,294,168,125,68,42,24,38,112,245,318], null],
  ['bangkok', 'Bangkok', 'Thailand', 'asia', 'Southeast Asia', false, 13.76, 100.50, 'THB', 65, 'Songkran Water Festival (Apr)', 'Tropical Savanna', ['city', 'food', 'budget'], [32,33,34,35,34,33,33,33,32,32,32,31], [22,24,25,26,26,26,25,25,25,24,23,21], [13,18,42,91,220,178,175,219,334,292,50,6], null],
  ['phuket', 'Phuket', 'Thailand', 'asia', 'Southeast Asia', true, 7.88, 98.39, 'THB', 85, 'Vegetarian Festival (Oct)', 'Tropical Monsoon', ['beach', 'warm-winter'], [32,33,34,34,32,31,31,31,30,31,31,31], [24,24,25,25,25,25,25,25,24,24,24,24], [30,22,49,122,265,270,290,285,360,315,175,58], -3],
  ['chiang-mai', 'Chiang Mai', 'Thailand', 'asia', 'Southeast Asia', false, 18.79, 98.98, 'THB', 50, 'Yi Peng Lanterns (Nov)', 'Tropical Savanna', ['culture', 'budget', 'warm-winter'], [29,32,35,36,34,32,31,31,31,31,30,28], [14,16,19,22,23,24,24,23,23,22,19,15], [7,11,18,52,162,126,162,226,216,120,54,16], null],
  ['krabi', 'Krabi', 'Thailand', 'asia', 'Southeast Asia', true, 8.09, 98.91, 'THB', 75, 'Loy Krathong (Nov)', 'Tropical Monsoon', ['beach', 'warm-winter'], [32,33,34,33,31,31,31,31,30,30,31,31], [23,23,24,24,24,24,24,24,24,23,23,23], [32,20,62,145,280,255,260,275,330,305,165,55], -3],
  ['koh-samui', 'Koh Samui', 'Thailand', 'asia', 'Southeast Asia', true, 9.51, 100.01, 'THB', 85, 'Full Moon Festival (Monthly)', 'Tropical Monsoon', ['beach', 'summer'], [29,30,31,32,32,32,31,31,31,30,29,29], [24,25,25,26,26,25,25,25,25,24,24,24], [86,54,82,84,158,125,112,110,126,310,498,215], -2],
  ['singapore', 'Singapore', 'Singapore', 'asia', 'Southeast Asia', true, 1.35, 103.82, 'SGD', 145, 'F1 Night Race (Sep)', 'Equatorial Rainforest', ['city', 'food'], [30,31,32,32,32,31,31,31,31,31,31,30], [24,25,25,25,25,25,25,25,25,24,24,24], [235,113,170,155,171,131,159,150,165,193,256,287], -2],
  ['kuala-lumpur', 'Kuala Lumpur', 'Malaysia', 'asia', 'Southeast Asia', false, 3.14, 101.69, 'MYR', 65, 'Thaipusam (Jan/Feb)', 'Equatorial', ['city', 'food', 'budget'], [32,33,33,33,33,32,32,32,32,32,32,32], [23,23,24,24,24,24,23,23,23,23,23,23], [169,165,241,259,192,131,126,155,196,254,288,246], null],
  ['penang', 'Penang', 'Malaysia', 'asia', 'Southeast Asia', true, 5.41, 100.33, 'MYR', 55, 'George Town Festival (Jul)', 'Equatorial', ['food', 'culture', 'budget'], [32,32,33,32,32,31,31,31,30,30,31,31], [24,24,24,25,25,24,24,24,24,24,24,24], [69,72,146,221,203,178,192,243,356,383,232,114], -2],
  ['langkawi', 'Langkawi', 'Malaysia', 'asia', 'Southeast Asia', true, 6.35, 99.80, 'MYR', 70, 'LIMA Maritime (May)', 'Tropical Monsoon', ['beach', 'warm-winter'], [33,34,34,33,32,31,31,31,30,31,31,32], [24,24,24,25,25,25,24,24,24,24,24,24], [25,40,108,185,220,215,245,270,310,335,195,55], -3],
  ['hanoi', 'Hanoi', 'Vietnam', 'asia', 'Southeast Asia', false, 21.03, 105.85, 'VND', 45, 'Tet Lunar New Year (Jan/Feb)', 'Humid Subtropical', ['culture', 'food', 'budget', 'autumn'], [19,20,23,28,32,33,33,32,31,28,25,21], [14,15,18,22,25,26,26,26,25,22,18,15], [19,26,44,90,188,240,288,318,265,131,43,23], null],
  ['ho-chi-minh-city', 'Ho Chi Minh City', 'Vietnam', 'asia', 'Southeast Asia', false, 10.82, 106.63, 'VND', 50, 'Tet Flower Street (Feb)', 'Tropical Wet-Dry', ['city', 'food', 'budget', 'warm-winter'], [32,33,34,35,34,33,32,32,32,32,31,31], [22,23,25,26,26,25,25,25,25,24,23,22], [14,4,10,50,218,312,294,270,327,267,117,48], null],
  ['da-nang', 'Da Nang', 'Vietnam', 'asia', 'Southeast Asia', true, 16.05, 108.20, 'VND', 55, 'Fireworks Festival (Jun)', 'Tropical Monsoon', ['beach', 'budget'], [25,26,29,31,33,34,34,34,32,29,27,25], [19,20,22,24,25,26,26,26,25,23,22,20], [96,42,33,30,62,88,82,115,348,612,366,198], -4],
  ['siem-reap', 'Siem Reap', 'Cambodia', 'asia', 'Southeast Asia', false, 13.36, 103.86, 'USD', 48, 'Water Festival (Nov)', 'Tropical Savanna', ['culture', 'budget', 'warm-winter'], [31,33,35,35,34,33,32,32,32,31,30,30], [20,22,24,25,25,25,25,25,24,24,22,20], [6,12,25,75,168,185,205,215,270,225,68,14], null],
  ['colombo', 'Colombo', 'Sri Lanka', 'asia', 'South Asia', true, 6.93, 79.86, 'LKR', 55, 'Esala Perahera (Aug)', 'Tropical Rainforest', ['beach', 'culture', 'budget'], [31,31,32,32,31,30,30,30,30,30,30,31], [22,23,24,25,25,25,25,25,25,24,23,22], [58,73,128,246,392,185,122,119,245,365,310,175], -2],
  ['maldives', 'Maldives', 'Maldives', 'asia', 'South Asia', true, 4.18, 73.51, 'MVR', 260, 'Dry Season Peak (Jan–Mar)', 'Tropical Monsoon', ['beach', 'warm-winter'], [30,30,31,31,31,30,30,30,30,30,30,30], [25,26,26,27,26,26,26,26,26,25,25,25], [75,50,73,132,216,172,147,188,243,222,201,232], -1],
  ['goa', 'Goa', 'India', 'asia', 'South Asia', true, 15.30, 74.12, 'INR', 55, 'Goa Carnival (Feb)', 'Tropical Monsoon', ['beach', 'budget', 'warm-winter'], [32,32,32,33,34,30,29,29,29,31,33,32], [20,21,23,25,26,25,24,24,24,23,22,21], [1,1,1,8,85,870,995,515,255,112,35,6], -3],
  ['jaipur', 'Jaipur', 'India', 'asia', 'South Asia', false, 26.91, 75.79, 'INR', 50, 'Jaipur Lit Fest (Jan)', 'Semi-Arid', ['culture', 'budget', 'warm-winter'], [22,26,32,37,41,39,34,32,33,33,29,24], [8,11,16,22,26,27,26,25,23,19,13,9], [7,11,4,4,15,61,210,198,85,22,3,4], null],
  ['udaipur', 'Udaipur', 'India', 'asia', 'South Asia', false, 24.59, 73.71, 'INR', 52, 'Mewar Festival (Mar/Apr)', 'Semi-Arid', ['culture', 'budget', 'warm-winter'], [24,28,33,38,40,37,32,30,32,33,29,26], [8,11,16,21,25,26,24,23,22,18,13,9], [4,3,2,4,14,72,225,195,95,18,6,2], null],
  ['varanasi', 'Varanasi', 'India', 'asia', 'South Asia', false, 25.32, 82.97, 'INR', 40, 'Dev Deepawali (Nov)', 'Humid Subtropical', ['culture', 'budget', 'warm-winter'], [23,27,33,39,41,39,34,33,33,32,29,24], [9,12,17,22,26,28,26,26,25,21,15,10], [16,18,9,5,15,102,285,255,195,38,8,5], null],
  ['manali', 'Manali', 'India', 'asia', 'South Asia', false, 32.24, 77.19, 'INR', 45, 'Winter Carnival (Jan)', 'Subtropical Highland', ['nature', 'budget', 'summer'], [10,11,16,21,26,27,26,25,24,21,17,13], [-2,0,4,8,12,15,17,17,13,7,2,-1], [78,94,106,62,48,74,232,218,108,35,24,42], null],
  ['darjeeling', 'Darjeeling', 'India', 'asia', 'South Asia', false, 27.04, 88.26, 'INR', 42, 'Spring Tea Harvest (Apr)', 'Subtropical Highland', ['nature', 'budget', 'autumn'], [10,11,15,18,19,20,20,20,19,18,15,12], [2,3,6,9,12,14,15,15,14,11,7,3], [18,22,52,115,198,530,785,575,415,122,16,11], null],
  ['kochi', 'Kochi', 'India', 'asia', 'South Asia', true, 9.93, 76.27, 'INR', 48, 'Onam Harvest (Aug/Sep)', 'Tropical Monsoon', ['culture', 'budget', 'warm-winter'], [32,32,33,33,32,30,29,29,30,30,31,31], [22,23,25,26,25,24,24,24,24,24,23,22], [24,26,38,118,325,675,585,375,275,325,145,38], -3],
  ['kathmandu', 'Kathmandu', 'Nepal', 'asia', 'South Asia', false, 27.72, 85.32, 'NPR', 40, 'Dashain & Tihar (Oct/Nov)', 'Subtropical Highland', ['culture', 'nature', 'budget', 'autumn'], [18,21,25,28,29,29,28,28,27,26,22,19], [2,5,8,12,16,19,20,20,18,13,8,4], [14,19,34,61,123,236,363,331,200,51,8,13], null],

  // --- EUROPE (30) ---
  ['paris', 'Paris', 'France', 'europe', 'Western Europe', false, 48.86, 2.35, 'EUR', 185, 'Fete de la Musique (Jun)', 'Oceanic', ['city', 'culture', 'spring', 'autumn'], [7,8,12,16,20,23,25,25,21,16,11,8], [3,3,5,7,11,14,16,16,13,9,6,3], [51,41,48,52,63,50,62,53,48,62,51,58], null],
  ['nice', 'Nice', 'France', 'europe', 'Western Europe', true, 43.71, 7.26, 'EUR', 175, 'Nice Carnival (Feb)', 'Mediterranean', ['beach', 'shoulder'], [13,13,15,17,21,24,27,28,25,21,16,14], [5,6,8,10,14,17,20,20,17,13,9,6], [69,45,38,63,46,34,12,18,74,133,104,81], -5],
  ['london', 'London', 'United Kingdom', 'europe', 'Northern Europe', false, 51.51, -0.13, 'GBP', 200, 'Wimbledon & Proms (Jul)', 'Oceanic', ['city', 'culture', 'summer'], [8,8,11,14,18,21,23,23,20,15,11,8], [3,3,4,6,9,12,14,14,12,9,6,3], [55,41,42,44,49,45,45,50,49,69,59,55], null],
  ['edinburgh', 'Edinburgh', 'United Kingdom', 'europe', 'Northern Europe', false, 55.95, -3.19, 'GBP', 165, 'Edinburgh Fringe (Aug)', 'Oceanic', ['culture', 'summer'], [7,7,9,12,15,17,19,19,16,13,9,7], [1,1,2,4,7,10,12,12,10,7,4,1], [67,47,51,41,51,54,66,66,57,76,63,60], null],
  ['dublin', 'Dublin', 'Ireland', 'europe', 'Northern Europe', false, 53.35, -6.26, 'EUR', 170, 'St. Patrick’s Day (Mar)', 'Oceanic', ['culture', 'summer'], [8,8,10,12,15,18,20,19,17,14,10,8], [2,2,3,5,7,10,12,12,10,7,4,3], [63,49,53,54,59,66,56,73,59,79,73,73], null],
  ['amsterdam', 'Amsterdam', 'Netherlands', 'europe', 'Western Europe', false, 52.37, 4.90, 'EUR', 180, 'Tulip Season & King’s Day (Apr)', 'Oceanic', ['city', 'spring'], [6,6,10,14,18,20,22,22,19,14,10,7], [1,1,3,5,9,12,14,14,12,8,5,2], [67,47,65,41,59,68,74,77,81,86,82,78], null],
  ['rome', 'Rome', 'Italy', 'europe', 'Southern Europe', false, 41.90, 12.50, 'EUR', 170, 'Estate Romana (Jul)', 'Mediterranean', ['city', 'culture', 'spring', 'autumn'], [12,13,16,19,24,28,31,31,27,22,17,13], [3,3,6,9,13,17,19,19,16,12,7,4], [67,73,58,81,53,34,19,26,76,113,115,95], null],
  ['venice', 'Venice', 'Italy', 'europe', 'Southern Europe', true, 45.44, 12.32, 'EUR', 190, 'Venice Carnival (Feb)', 'Humid Subtropical', ['culture', 'shoulder'], [7,9,13,17,22,26,28,28,24,18,12,8], [0,1,4,8,13,16,18,18,14,9,5,1], [47,48,49,70,66,78,64,65,67,72,72,53], -6],
  ['florence', 'Florence', 'Italy', 'europe', 'Southern Europe', false, 43.77, 11.25, 'EUR', 175, 'Scoppio del Carro (Apr)', 'Mediterranean', ['culture', 'autumn', 'shoulder'], [11,12,16,20,24,29,32,32,27,21,15,11], [2,3,5,8,12,16,18,18,15,11,6,3], [61,60,64,79,68,55,34,53,73,92,107,75], null],
  ['milan', 'Milan', 'Italy', 'europe', 'Southern Europe', false, 45.46, 9.19, 'EUR', 175, 'Milan Design Week (Apr)', 'Humid Subtropical', ['city', 'autumn'], [6,9,14,18,23,27,30,29,25,18,11,7], [-1,0,4,8,12,16,19,18,15,10,4,0], [58,49,64,76,94,74,62,79,78,108,105,64], null],
  ['amalfi-coast', 'Amalfi Coast', 'Italy', 'europe', 'Southern Europe', true, 40.63, 14.60, 'EUR', 220, 'Regatta of Maritime (Jun)', 'Mediterranean', ['beach', 'shoulder'], [12,13,15,18,22,26,29,29,26,21,17,13], [6,6,8,10,14,18,21,21,18,14,10,7], [98,84,74,68,45,28,17,28,74,112,138,118], -4],
  ['barcelona', 'Barcelona', 'Spain', 'europe', 'Southern Europe', true, 41.39, 2.17, 'EUR', 165, 'La Merce Festival (Sep)', 'Mediterranean', ['beach', 'city', 'shoulder'], [14,14,16,18,22,26,29,29,26,22,17,14], [5,5,7,10,13,17,21,21,18,14,9,6], [37,32,36,48,47,30,24,49,81,96,46,40], -5],
  ['madrid', 'Madrid', 'Spain', 'europe', 'Southern Europe', false, 40.42, -3.70, 'EUR', 145, 'San Isidro Festival (May)', 'Hot-Summer Mediterranean', ['city', 'culture', 'spring'], [10,12,16,18,22,28,32,31,26,19,13,10], [3,4,6,8,12,16,19,19,15,10,6,3], [33,35,26,47,52,25,15,10,28,49,56,56], null],
  ['seville', 'Seville', 'Spain', 'europe', 'Southern Europe', false, 37.39, -5.98, 'EUR', 130, 'Feria de Abril (Apr)', 'Mediterranean', ['culture', 'spring'], [16,18,22,24,28,33,36,36,32,26,20,17], [6,7,9,11,14,18,20,20,18,14,10,7], [66,50,36,54,30,10,2,5,27,68,91,99], null],
  ['lisbon', 'Lisbon', 'Portugal', 'europe', 'Southern Europe', true, 38.72, -9.14, 'EUR', 130, 'Santos Populares (Jun)', 'Mediterranean', ['city', 'budget', 'shoulder'], [15,16,18,20,22,25,28,28,26,22,18,15], [8,9,11,12,14,16,18,18,17,15,12,9], [99,85,53,68,54,16,4,6,33,101,128,127], -6],
  ['athens', 'Athens', 'Greece', 'europe', 'Southern Europe', true, 37.98, 23.73, 'EUR', 120, 'Athens Epidaurus Fest (Jun)', 'Mediterranean', ['culture', 'budget', 'shoulder'], [13,14,17,21,26,31,34,34,29,24,19,15], [7,7,9,12,16,21,24,24,20,16,12,8], [52,47,41,31,23,12,7,6,18,48,68,69], -5],
  ['santorini', 'Santorini', 'Greece', 'europe', 'Southern Europe', true, 36.39, 25.46, 'EUR', 210, 'Ifestia Festival (Sep)', 'Mediterranean', ['beach', 'shoulder'], [14,14,16,19,23,27,29,29,26,22,19,16], [9,9,11,13,17,21,23,23,21,17,14,11], [72,54,40,22,12,3,1,1,11,31,52,70], -4],
  ['dubrovnik', 'Dubrovnik', 'Croatia', 'europe', 'Southern Europe', true, 42.65, 18.09, 'EUR', 155, 'Summer Festival (Jul/Aug)', 'Mediterranean', ['beach', 'shoulder'], [12,13,15,18,22,26,29,29,26,21,17,13], [6,6,8,11,15,19,21,21,18,14,10,7], [98,94,86,88,75,49,24,59,89,118,142,125], -5],
  ['prague', 'Prague', 'Czech Republic', 'europe', 'Central Europe', false, 50.08, 14.44, 'CZK', 105, 'Christmas Markets (Dec)', 'Oceanic-Continental', ['culture', 'budget', 'autumn'], [2,4,9,15,20,23,25,25,20,14,7,3], [-3,-2,1,5,10,13,15,14,11,6,2,-2], [22,22,26,32,77,73,66,70,40,30,31,26], null],
  ['vienna', 'Vienna', 'Austria', 'europe', 'Central Europe', false, 48.21, 16.37, 'EUR', 145, 'Vienna Opera Ball (Feb)', 'Continental', ['culture', 'autumn'], [3,5,10,16,21,24,27,26,21,15,8,4], [-2,-1,3,7,11,15,17,16,13,8,4,0], [38,40,51,45,69,70,70,72,61,38,49,44], null],
  ['munich', 'Munich', 'Germany', 'europe', 'Central Europe', false, 48.14, 11.58, 'EUR', 155, 'Oktoberfest (Sep/Oct)', 'Continental', ['culture', 'autumn'], [3,4,9,14,19,22,24,24,19,14,7,4], [-3,-2,1,5,9,12,14,14,10,6,2,-2], [48,46,65,65,96,115,122,115,88,68,71,62], null],
  ['berlin', 'Berlin', 'Germany', 'europe', 'Central Europe', false, 52.52, 13.41, 'EUR', 130, 'Festival of Lights (Oct)', 'Oceanic-Continental', ['city', 'culture', 'summer'], [3,4,9,15,20,23,25,25,20,14,8,4], [-2,-2,1,5,10,13,15,15,11,7,3,-1], [42,33,41,37,54,69,56,58,45,37,44,55], null],
  ['zurich', 'Zurich', 'Switzerland', 'europe', 'Central Europe', false, 47.37, 8.54, 'CHF', 240, 'Street Parade (Aug)', 'Oceanic-Continental', ['city', 'nature', 'summer'], [3,5,10,14,19,22,25,24,19,14,7,4], [-2,-2,1,4,9,12,14,14,10,6,2,-1], [63,64,78,83,122,128,124,124,99,86,79,83], null],
  ['interlaken', 'Interlaken', 'Switzerland', 'europe', 'Central Europe', false, 46.69, 7.86, 'CHF', 230, 'Alpine Summer Peaks (Jul)', 'Alpine', ['nature', 'summer'], [3,4,9,13,18,21,23,23,19,14,8,4], [-4,-3,0,3,8,11,13,13,9,5,1,-3], [62,62,74,82,118,136,142,145,105,84,78,76], null],
  ['budapest', 'Budapest', 'Hungary', 'europe', 'Central Europe', false, 47.50, 19.04, 'HUF', 95, 'Sziget Festival (Aug)', 'Continental', ['culture', 'budget', 'autumn'], [3,5,11,17,22,25,27,27,22,16,9,4], [-3,-1,3,8,12,15,17,17,13,8,3,-1], [37,29,30,42,62,63,45,49,40,39,53,43], null],
  ['krakow', 'Krakow', 'Poland', 'europe', 'Central Europe', false, 50.06, 19.95, 'PLN', 85, 'Wianki Midsummer (Jun)', 'Continental', ['culture', 'budget'], [2,3,8,15,20,23,25,25,20,14,7,3], [-4,-3,0,4,9,12,14,14,10,5,1,-3], [36,30,36,45,76,84,81,76,56,48,40,38], null],
  ['stockholm', 'Stockholm', 'Sweden', 'europe', 'Northern Europe', true, 59.33, 18.07, 'SEK', 175, 'Midsummer Eve (Jun)', 'Humid Continental', ['city', 'summer'], [0,0,4,10,16,20,23,21,16,10,5,2], [-4,-5,-2,2,7,11,14,13,9,5,1,-2], [39,27,26,30,30,45,72,66,55,50,53,46], -8],
  ['copenhagen', 'Copenhagen', 'Denmark', 'europe', 'Northern Europe', true, 55.68, 12.57, 'DKK', 185, 'Tivoli Summer (Jun–Aug)', 'Oceanic', ['city', 'summer'], [3,3,6,12,17,20,22,22,18,12,7,4], [-1,-1,0,4,8,12,14,14,11,7,3,1], [46,30,39,39,42,52,68,64,60,56,52,50], -7],
  ['reykjavik', 'Reykjavik', 'Iceland', 'europe', 'Northern Europe', true, 64.15, -21.94, 'ISK', 220, 'Northern Lights / Midnight Sun', 'Subpolar Oceanic', ['nature', 'summer'], [2,3,4,7,10,13,14,13,11,7,4,2], [-3,-2,-2,1,4,7,9,8,6,3,0,-2], [76,86,82,58,44,44,50,62,67,77,73,79], -9],
  ['istanbul', 'Istanbul', 'Turkey', 'europe', 'Southeastern Europe', true, 41.01, 28.98, 'TRY', 85, 'Tulip Festival (Apr)', 'Mediterranean-Transitional', ['culture', 'budget', 'autumn'], [9,9,11,16,21,26,29,29,25,20,15,11], [3,3,5,8,13,18,20,20,17,13,9,5], [89,74,63,46,35,34,32,37,51,78,89,104], -6],

  // --- AMERICAS (19) ---
  ['new-york-city', 'New York City', 'United States', 'americas', 'North America', true, 40.71, -74.01, 'USD', 240, 'Macy’s Parade & Fall Foliage', 'Humid Subtropical', ['city', 'culture', 'autumn'], [4,5,10,16,22,26,29,28,24,18,12,7], [-3,-2,2,7,13,18,21,20,16,10,5,0], [92,78,109,114,106,112,117,112,109,112,101,106], -7],
  ['miami', 'Miami', 'United States', 'americas', 'North America', true, 25.76, -80.19, 'USD', 210, 'Art Basel Miami (Dec)', 'Tropical Monsoon', ['beach', 'warm-winter'], [25,26,27,29,31,32,33,33,32,30,27,25], [16,17,19,21,23,25,26,26,25,24,20,17], [46,56,70,84,136,245,165,226,249,158,83,52], -1],
  ['las-vegas', 'Las Vegas', 'United States', 'americas', 'North America', false, 36.17, -115.14, 'USD', 195, 'Spring Desert Clear Skies', 'Hot Desert', ['city', 'spring'], [14,17,21,26,31,37,40,39,35,27,19,14], [4,6,10,14,19,24,27,26,22,15,8,4], [15,20,11,5,3,2,10,8,7,7,10,12], null],
  ['san-francisco', 'San Francisco', 'United States', 'americas', 'North America', true, 37.77, -122.42, 'USD', 230, 'Hardly Strictly Bluegrass (Oct)', 'Warm Mediterranean', ['city', 'autumn'], [14,16,17,18,19,21,21,22,23,21,17,14], [8,9,10,10,11,12,13,13,13,12,10,8], [107,108,82,36,15,4,1,2,4,25,65,112], -6],
  ['chicago', 'Chicago', 'United States', 'americas', 'North America', false, 41.88, -87.63, 'USD', 190, 'Lollapalooza & Air Show (Aug)', 'Humid Continental', ['city', 'summer'], [0,2,8,15,21,26,29,28,24,17,9,2], [-7,-5,0,5,11,16,19,19,15,8,2,-4], [44,45,63,86,93,88,94,124,84,80,80,57], null],
  ['orlando', 'Orlando', 'United States', 'americas', 'North America', false, 28.54, -81.38, 'USD', 180, 'Theme Park Spring Break (Mar)', 'Humid Subtropical', ['city', 'warm-winter'], [22,24,26,28,31,32,33,33,32,29,25,22], [10,11,14,16,20,22,23,23,22,19,15,11], [63,52,83,68,90,192,185,181,154,84,56,64], null],
  ['honolulu', 'Honolulu', 'United States', 'americas', 'Oceania-Pacific', true, 21.31, -157.86, 'USD', 235, 'Aloha Festivals (Sep)', 'Tropical Semi-Arid', ['beach', 'warm-winter'], [27,27,27,28,29,30,31,31,31,30,28,27], [19,19,19,20,21,22,23,23,23,22,21,20], [58,50,51,16,16,7,13,14,18,47,61,57], -2],
  ['maui', 'Maui', 'United States', 'americas', 'Oceania-Pacific', true, 20.80, -156.33, 'USD', 260, 'Whale Watching Season (Feb)', 'Tropical', ['beach', 'warm-winter'], [27,27,27,28,29,30,30,31,31,30,28,27], [18,18,19,19,20,21,22,22,22,21,20,19], [66,46,56,36,20,5,11,13,10,27,54,67], -2],
  ['vancouver', 'Vancouver', 'Canada', 'americas', 'North America', true, 49.28, -123.12, 'CAD', 180, 'Celebration of Light (Jul)', 'Oceanic', ['nature', 'summer'], [7,8,10,13,17,20,22,22,19,14,9,6], [2,2,4,6,9,12,14,14,11,8,4,1], [168,125,114,89,65,54,36,37,51,121,189,162], -8],
  ['toronto', 'Toronto', 'Canada', 'americas', 'North America', false, 43.65, -79.38, 'CAD', 185, 'TIFF Film Festival (Sep)', 'Humid Continental', ['city', 'summer', 'autumn'], [-1,0,5,12,18,24,27,26,22,14,8,2], [-7,-6,-2,3,9,14,17,16,13,7,2,-4], [52,48,57,69,80,71,76,81,75,64,75,58], null],
  ['banff', 'Banff', 'Canada', 'americas', 'North America', false, 51.18, -115.57, 'CAD', 210, 'Larch Foliage & Ski Peak', 'Subarctic Alpine', ['nature', 'summer', 'shoulder'], [-3,0,5,10,15,19,22,22,17,10,2,-3], [-14,-11,-7,-2,2,5,7,7,3,-2,-8,-13], [21,19,22,32,53,73,54,57,41,29,25,22], null],
  ['cancun', 'Cancun', 'Mexico', 'americas', 'Central America', true, 21.16, -86.85, 'MXN', 155, 'Whale Shark Season (Jun–Aug)', 'Tropical Savanna', ['beach', 'warm-winter'], [28,29,30,31,32,33,33,33,32,31,29,28], [20,20,21,23,24,25,25,25,24,23,22,20], [104,58,47,42,87,138,78,94,195,212,126,88], -1],
  ['mexico-city', 'Mexico City', 'Mexico', 'americas', 'North America', false, 19.43, -99.13, 'MXN', 90, 'Dia de los Muertos (Nov)', 'Subtropical Highland', ['city', 'culture', 'spring'], [22,24,26,27,26,24,23,23,22,22,22,21], [6,7,9,11,12,12,12,12,12,10,8,6], [11,4,10,26,56,135,175,169,144,67,12,6], null],
  ['punta-cana', 'Punta Cana', 'Dominican Republic', 'americas', 'Caribbean', true, 18.56, -68.37, 'DOP', 160, 'Dry Trade-Wind Peak (Feb)', 'Tropical Monsoon', ['beach', 'warm-winter'], [29,29,30,30,31,32,32,32,32,31,30,29], [21,21,21,22,23,24,24,24,24,23,22,21], [68,54,48,66,125,94,88,112,118,136,114,82], -2],
  ['cartagena', 'Cartagena', 'Colombia', 'americas', 'South America', true, 10.39, -75.48, 'COP', 95, 'Hay Literary Festival (Jan)', 'Tropical Savanna', ['beach', 'culture', 'warm-winter'], [31,31,31,31,32,32,32,32,31,31,31,31], [24,24,25,25,26,26,26,26,26,25,25,24], [3,2,3,28,92,104,78,116,134,218,148,42], -2],
  ['rio-de-janeiro', 'Rio de Janeiro', 'Brazil', 'americas', 'South America', true, -22.91, -43.17, 'BRL', 105, 'Rio Carnival (Feb)', 'Tropical Savanna', ['beach', 'warm-winter'], [30,31,30,28,26,25,25,26,26,27,28,29], [23,24,23,22,20,19,18,19,19,20,21,22], [137,130,136,95,70,43,42,51,65,88,96,145], -4],
  ['cusco', 'Cusco / Machu Picchu', 'Peru', 'americas', 'South America', false, -13.53, -71.97, 'PEN', 95, 'Inti Raymi Sun Fest (Jun)', 'Subtropical Highland', ['culture', 'nature'], [19,19,19,20,20,20,20,21,21,21,21,20], [7,7,7,6,4,2,1,2,4,6,7,7], [160,132,108,45,9,3,4,8,22,48,79,119], null],
  ['buenos-aires', 'Buenos Aires', 'Argentina', 'americas', 'South America', false, -34.60, -58.38, 'ARS', 85, 'Tango Festival (Aug)', 'Humid Subtropical', ['city', 'culture', 'warm-winter'], [30,29,27,23,19,16,15,17,19,22,26,29], [20,19,18,14,11,8,8,9,11,13,16,19], [138,127,140,119,92,59,60,64,72,127,117,118], null],
  ['santiago', 'Santiago', 'Chile', 'americas', 'South America', false, -33.45, -70.67, 'CLP', 95, 'Vendimia Wine Harvest (Mar)', 'Mediterranean', ['city', 'culture'], [30,29,27,23,18,15,15,17,19,23,26,29], [13,13,11,8,6,4,4,5,7,9,11,12], [1,1,5,16,42,84,76,58,28,15,9,2], null],

  // --- MIDDLE EAST (5) ---
  ['dubai', 'Dubai', 'United Arab Emirates', 'middle-east', 'Gulf', true, 25.20, 55.27, 'AED', 195, 'Dubai Shopping Festival (Jan)', 'Hot Desert', ['city', 'beach', 'warm-winter'], [24,26,29,34,38,40,41,41,39,35,31,26], [14,16,18,22,26,28,30,31,28,24,20,16], [19,25,22,7,1,0,0,0,0,1,3,16], -1],
  ['abu-dhabi', 'Abu Dhabi', 'United Arab Emirates', 'middle-east', 'Gulf', true, 24.45, 54.38, 'AED', 180, 'F1 Grand Prix (Nov/Dec)', 'Hot Desert', ['city', 'warm-winter'], [24,26,29,34,39,41,42,42,40,36,31,26], [13,15,17,21,25,28,29,30,28,24,19,15], [7,21,15,6,1,0,0,0,0,1,2,10], -1],
  ['doha', 'Doha', 'Qatar', 'middle-east', 'Gulf', true, 25.29, 51.53, 'QAR', 165, 'Winter Souq Season (Nov–Mar)', 'Hot Desert', ['city', 'warm-winter'], [22,24,27,32,39,42,42,41,39,35,30,24], [13,14,17,21,26,29,31,30,28,24,20,15], [13,17,16,9,4,0,0,0,0,1,3,12], -1],
  ['muscat', 'Muscat', 'Oman', 'middle-east', 'Gulf', true, 23.59, 58.41, 'OMR', 135, 'Muscat Festival (Jan)', 'Hot Desert', ['beach', 'culture', 'warm-winter'], [25,26,30,35,40,40,38,36,36,35,31,27], [17,18,21,25,30,31,30,28,27,25,22,19], [13,24,16,11,4,2,3,2,1,1,7,13], -1],
  ['amman', 'Amman / Petra', 'Jordan', 'middle-east', 'Levant', false, 31.95, 35.91, 'JOD', 105, 'Spring Desert Trekking (Apr)', 'Mediterranean-Desert', ['culture', 'spring', 'autumn'], [13,14,18,23,28,31,33,33,31,27,20,15], [4,4,7,10,14,17,19,19,17,14,9,5], [63,62,43,14,4,0,0,0,1,7,25,49], null],

  // --- AFRICA (7) ---
  ['cape-town', 'Cape Town', 'South Africa', 'africa', 'Southern Africa', true, -33.92, 18.42, 'ZAR', 110, 'Cape Town Cycle Tour (Mar)', 'Mediterranean', ['nature', 'beach', 'warm-winter'], [26,27,25,23,20,18,18,18,19,21,24,25], [16,16,14,12,9,8,7,7,9,11,13,15], [15,17,20,41,69,93,82,77,40,30,14,17], -8],
  ['marrakech', 'Marrakech', 'Morocco', 'africa', 'North Africa', false, 31.63, -7.98, 'MAD', 85, 'Oasis Festival (Sep)', 'Hot Semi-Arid', ['culture', 'budget', 'spring'], [19,21,24,26,29,34,38,38,33,28,23,20], [6,8,10,12,15,18,21,21,18,15,10,7], [32,38,38,39,24,5,1,2,10,24,41,31], null],
  ['cairo', 'Cairo', 'Egypt', 'africa', 'North Africa', false, 30.04, 31.24, 'EGP', 65, 'Winter Nile Season (Nov–Feb)', 'Hot Desert', ['culture', 'budget', 'warm-winter'], [19,20,24,28,32,34,35,34,33,29,25,20], [9,10,12,15,18,21,22,22,21,18,14,11], [5,4,4,1,1,0,0,0,0,1,4,6], null],
  ['nairobi', 'Nairobi', 'Kenya', 'africa', 'East Africa', false, -1.29, 36.82, 'KES', 115, 'Great Migration (Jul–Oct)', 'Subtropical Highland', ['nature', 'summer'], [25,26,26,24,23,22,21,22,24,25,23,24], [12,12,13,14,13,11,10,11,11,13,13,12], [64,56,93,219,176,35,17,24,31,55,154,101], null],
  ['zanzibar', 'Zanzibar', 'Tanzania', 'africa', 'East Africa', true, -6.17, 39.20, 'TZS', 120, 'Sauti za Busara (Feb)', 'Tropical Monsoon', ['beach', 'warm-winter'], [32,33,33,30,29,29,28,29,30,31,32,32], [24,24,24,23,22,21,20,19,20,21,22,23], [69,62,147,330,231,56,28,31,42,66,178,139], -3],
  ['seychelles', 'Seychelles', 'Seychelles', 'africa', 'Indian Ocean', true, -4.68, 55.49, 'SCR', 230, 'Creole Festival (Oct)', 'Tropical Rainforest', ['beach', 'warm-winter'], [30,30,31,31,31,29,28,28,29,30,30,30], [24,25,25,25,25,25,24,24,24,24,24,24], [405,274,173,178,171,104,80,114,149,192,216,304], -2],
  ['mauritius', 'Mauritius', 'Mauritius', 'africa', 'Indian Ocean', true, -20.35, 57.55, 'MUR', 165, 'Diwali / Cavadee', 'Tropical Marine', ['beach', 'shoulder'], [30,30,30,29,27,25,24,24,25,27,28,30], [23,23,23,22,20,18,17,17,18,19,21,22], [262,286,219,194,142,102,94,89,69,66,85,186], -3],

  // --- OCEANIA (7) ---
  ['sydney', 'Sydney', 'Australia', 'oceania', 'Australia', true, -33.87, 151.21, 'AUD', 180, 'Vivid Sydney (May/Jun)', 'Humid Subtropical', ['city', 'beach', 'warm-winter'], [26,26,25,23,20,17,17,18,20,22,24,25], [19,19,18,15,12,9,8,9,11,14,16,18], [101,118,131,126,118,132,97,81,68,77,84,78], -4],
  ['melbourne', 'Melbourne', 'Australia', 'oceania', 'Australia', true, -37.81, 144.96, 'AUD', 165, 'Australian Open (Jan)', 'Oceanic', ['city', 'culture'], [26,26,24,20,17,14,14,15,17,20,22,24], [14,15,13,11,9,7,6,7,8,10,11,13], [47,48,50,57,56,49,47,50,58,66,60,59], -7],
  ['perth', 'Perth', 'Australia', 'oceania', 'Australia', true, -31.95, 115.86, 'AUD', 155, 'Fringe World (Jan/Feb)', 'Mediterranean', ['beach', 'warm-winter'], [31,32,30,26,22,19,18,19,20,23,27,29], [18,18,17,14,11,9,8,8,10,12,14,16], [10,13,20,37,89,127,146,122,87,40,22,10], -6],
  ['auckland', 'Auckland', 'New Zealand', 'oceania', 'New Zealand', true, -36.85, 174.76, 'NZD', 155, 'Lantern Festival (Feb)', 'Oceanic', ['city', 'nature'], [24,24,23,20,17,15,15,15,17,18,20,22], [15,16,14,12,10,8,7,8,9,11,12,14], [73,66,87,99,113,126,145,118,105,99,83,91], -4],
  ['queenstown', 'Queenstown', 'New Zealand', 'oceania', 'New Zealand', false, -45.03, 168.66, 'NZD', 175, 'Autumn Gold & Winter Fest', 'Oceanic Alpine', ['nature', 'autumn', 'shoulder'], [22,22,19,15,12,8,8,10,13,16,18,20], [10,10,8,5,2,0,-1,0,2,5,7,9], [65,54,53,56,68,72,62,64,67,67,64,68], null],
  ['fiji', 'Fiji', 'Fiji', 'oceania', 'South Pacific', true, -17.71, 178.07, 'FJD', 175, 'Bula Festival (Jul)', 'Tropical Marine', ['beach', 'summer'], [31,31,31,30,29,28,27,27,28,29,30,31], [24,24,24,23,22,21,20,20,21,22,23,24], [372,265,374,239,179,104,70,92,107,138,195,264], -2],
  ['bora-bora', 'Bora Bora', 'French Polynesia', 'oceania', 'South Pacific', true, -16.50, -151.74, 'XPF', 340, 'Heiva i Bora Bora (Jul)', 'Tropical Monsoon', ['beach', 'summer'], [30,30,31,30,29,28,28,28,28,29,30,30], [25,25,25,25,24,23,23,23,23,24,24,25], [268,233,177,140,127,104,97,79,88,125,213,281], -1],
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

function makeTitle(name, bestLabel) {
  const opts = [
    `Best Time to Visit ${name} 2027: Weather & Month Guide`,
    `Best Month to Visit ${name} 2027 (${bestLabel} Peak)`,
    `Best Time to Visit ${name} 2027 | Monthly Climate Guide`,
    `Best Time to Visit ${name} 2027: Monthly Weather Guide`,
    `Best Time to Visit ${name} 2027: Climate & Budget Guide`,
    `Best Time to Visit ${name} 2027 — Weather, Crowds & Cost`,
  ];
  for (const o of opts) {
    if (o.length >= 50 && o.length <= 62) return o;
  }
  const base = `Best Time to Visit ${name} 2027`;
  if (base.length < 50) return `${base}: Monthly Weather & Crowd Guide`.slice(0, 62);
  return `${name} Best Time to Visit 2027 | Climate Guide`.slice(0, 62);
}

function makeDesc(name, country, bestNames, peakHi, dryRain) {
  const c1 = `Plan your 2027 ${name}, ${country} trip with 12-month highs, rainfall, crowds, and budgets. Best months: ${bestNames} (${peakHi}°C, ~${dryRain} mm rain).`;
  if (c1.length >= 140 && c1.length <= 158) return c1;
  const c2 = `Compare 12-month weather, rainfall, sea temps, crowds, and budgets for ${name}, ${country} in 2027. Ideal window: ${bestNames} with ~${peakHi}°C highs.`;
  if (c2.length >= 140 && c2.length <= 158) return c2;
  const c3 = `Best month to visit ${name}, ${country} in 2027: compare monthly temperatures, rainfall, crowd levels, festivals, and travel costs. Peak: ${bestNames}.`;
  if (c3.length >= 140 && c3.length <= 158) return c3;
  if (c3.length < 140) {
    return `${c3} Free climate chart & packing tips.`.slice(0, 158);
  }
  return c3.slice(0, 155).replace(/\s+\S*$/, '') + '.';
}

function trimToWords(str, minW = 42, maxW = 58) {
  const words = str.trim().split(/\s+/);
  if (words.length > maxW) return words.slice(0, maxW).join(' ').replace(/[,;:-]+$/, '') + '.';
  if (words.length < minW) {
    const pad = 'Compare full twelve-month climate charts, rainfall totals, UV exposure, daylight hours, crowd indexes, and daily budget estimates below to pick the exact week that matches your travel style.';
    return [...words, ...pad.split(/\s+/)].slice(0, 50).join(' ') + '.';
  }
  return str;
}

const destinations = DEST_SEEDS.map((s) => {
  const [slug, name, country, region, subregion, coastal, lat, lon, currency, budgetUsd, peakFestival, climateType, tags, highs, lows, rains, seaOffset] = s;

  // Compute comfort scores first
  const rawMonthly = MONTHS.map((m, i) => {
    const hi = highs[i];
    const lo = lows[i];
    const rain = rains[i];
    const daylight = computeDaylight(lat, i);
    const rainDays = clamp(rain / 14 + (rain > 20 ? 2 : 0), 0, 26);
    const humidity = clamp(42 + Math.min(45, rain / 5.5) + (Math.abs(lat) < 20 ? 10 : 0), 22, 92);
    const sunHours = Number(Math.max(2.5, Math.min(daylight - 1.2, daylight * 0.78 - rainDays * 0.22)).toFixed(1));
    const seaTempC = coastal && seaOffset !== null ? clamp(hi + seaOffset, 8, 30) : null;
    const uvIndex = clamp((10 - Math.abs(lat) / 9) + (hi - 18) * 0.16 - (rain > 200 ? 1.5 : 0), 1, 12);

    // Comfort formula favoring 20-28°C highs and <90mm rain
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

  // Sort months by comfort score to assign peak, shoulder, off-peak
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
      season === 'peak' ? 76 + (m.monthIndex % 3) * 7 : season === 'shoulder' ? 54 + (m.monthIndex % 4) * 5 : 28 + (m.monthIndex % 4) * 6,
      18,
      98
    );
    const priceIndex = clamp(
      season === 'peak' ? 78 + (m.monthIndex % 3) * 6 : season === 'shoulder' ? 56 + (m.monthIndex % 4) * 5 : 34 + (m.monthIndex % 4) * 5,
      24,
      98
    );
    const packingTip =
      m.highC >= 30
        ? 'Breathable linen, wide-brim sun hat, refillable bottle, and SPF 50+ sunscreen.'
        : m.highC >= 22
        ? m.rainMm > 140
          ? 'Light quick-dry layers, compact umbrella, and grippy waterproof sandals.'
          : 'Comfortable cotton daywear, sunglasses, and a light layer for evening breezes.'
        : m.highC >= 12
        ? 'Layered knitwear, packable windbreaker, and cushioned walking shoes.'
        : 'Insulated coat, thermal base layers, gloves, and weather-resistant boots.';

    const verdict =
      season === 'peak'
        ? `Prime travel month in ${name} with top comfort (${m.comfortScore}/100) and ${m.highC}°C highs.`
        : season === 'shoulder'
        ? `Smart shoulder value in ${name}—pleasant ${m.highC}°C days with lighter crowds and softer hotel rates.`
        : `Quieter off-peak window in ${name} (${m.rainMm} mm rain, ${m.highC}°C highs) suited to budget travelers.`;

    return {
      ...m,
      crowdIndex,
      priceIndex,
      season,
      festival: isPeak ? peakFestival : `${MONTH_LABELS[m.monthIndex]} local markets & seasonal dining`,
      packingTip,
      verdict,
    };
  });

  const bestMonths = bestIdx.map((i) => MONTHS[i]);
  const shoulderMonths = shoulderIdx.map((i) => MONTHS[i]);
  const rainyMonths = [...rawMonthly]
    .sort((a, b) => b.rainMm - a.rainMm)
    .slice(0, 3)
    .map((m) => m.month);

  const bestNames = bestIdx.map((i) => MONTH_LABELS[i]).join(', ');
  const bestShort = MONTH_LABELS[bestIdx[0]].slice(0, 3);
  const peakM = monthly[bestIdx[0]];
  const wetM = monthly[worstIdx[0]];

  const qa = trimToWords(
    `The best months to visit ${name}, ${country} in 2027 are ${bestNames}, delivering daytime highs near ${peakM.highC}°C, modest rainfall (${peakM.rainMm} mm), and our highest Travel Comfort Score (${peakM.comfortScore}/100). Shoulder months (${shoulderIdx.map((i) => MONTH_LABELS[i]).join(', ')}) trim crowds and typical $${budgetUsd}/day budgets while keeping reliable outdoor conditions.`
  );

  return {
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
    overview: `${name} (${country}) features a ${climateType.toLowerCase()} climate across ${subregion}. Peak comfort clusters in ${bestNames}, while shoulder travelers find standout value across ${shoulderIdx.map((i) => MONTH_LABELS[i]).join(', ')}.`,
    climateType,
    monthly,
    seoTitle: makeTitle(name, bestShort),
    seoDescription: makeDesc(name, country, bestNames, peakM.highC, peakM.rainMm),
    quickAnswer: qa,
    faqs: [
      {
        q: `What is the absolute best month to visit ${name}?`,
        a: `${MONTH_LABELS[bestIdx[0]]} leads ${name} with a ${peakM.comfortScore}/100 comfort score, ${peakM.highC}°C average highs, ${peakM.rainMm} mm rainfall, and ${peakM.sunHours} daily sunshine hours.`,
      },
      {
        q: `What are the cheapest and least crowded months in ${name}?`,
        a: `Lowest prices and crowds occur around ${MONTH_LABELS[worstIdx[0]]} (${wetM.rainMm} mm rain, ${wetM.highC}°C highs). For balanced weather and savings, pick ${shoulderIdx.map((i) => MONTH_LABELS[i]).join(' or ')}.`,
      },
      {
        q: `How much should I budget per day in ${name} in 2027?`,
        a: `Mid-range travelers average roughly $${budgetUsd} USD per day in ${name} (local currency: ${currency}), rising 20–30% during peak weeks and falling in shoulder season.`,
      },
    ],
  };
});

if (destinations.length !== 100) {
  throw new Error(`Expected 100 destinations, got ${destinations.length}`);
}

const outPath = path.resolve(process.cwd(), 'src/data/destinations.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(destinations, null, 2) + '\n', 'utf8');
console.log(`Wrote ${destinations.length} destinations (${destinations.length * 12} monthly records) to src/data/destinations.json`);
