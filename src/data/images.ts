import heroAtlasCoast from '../assets/images/hero_atlas_coast_1798621864422.jpg';
import destKyoto from '../assets/images/dest_kyoto_1798621863317.jpg';
import destBali from '../assets/images/dest_bali_1798621863894.jpg';
import destDubai from '../assets/images/dest_dubai_1798621864720.jpg';
import destParis from '../assets/images/dest_paris_1798621864475.jpg';
import destReykjavik from '../assets/images/dest_reykjavik_1798621864279.jpg';

export const HERO_IMAGE_URL = heroAtlasCoast;

const DESTINATION_IMAGES: Record<string, string> = {
  kyoto: destKyoto,
  bali: destBali,
  dubai: destDubai,
  paris: destParis,
  reykjavik: destReykjavik,
};

export function getDestinationImage(slug: string): string | undefined {
  return DESTINATION_IMAGES[slug];
}
