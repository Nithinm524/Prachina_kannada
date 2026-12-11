import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, ExternalLink, Play, Pause, ChevronRight } from 'lucide-react';
import type { Language } from '../../types/inscription';
import { KarnatakaFlagWave } from './KarnatakaFlagWave';

export interface KarnatakaCinematicScene {
  id: string;
  titleEn: string;
  titleKn: string;
  categoryEn: string;
  categoryKn: string;
  mediaType: 'video' | 'image' | 'flag';
  mediaUrl: string;
  posterImage: string;
  photographer: string;
  license: string;
  sourceUrl: string;
  durationMs?: number;
}

export const KARNATAKA_CINEMATIC_SCENES: KarnatakaCinematicScene[] = [
  {
    id: 'scene-hampi',
    titleEn: 'Hampi Stone Chariot & Vijayanagara Monuments',
    titleKn: 'ಹಂಪಿ ಕಲ್ಲಿನ ರಥ ಮತ್ತು ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯದ ಸ್ಮಾರಕಗಳು',
    categoryEn: 'UNESCO World Heritage',
    categoryKn: 'ಯುನೆಸ್ಕೋ ವಿಶ್ವ ಪರಂಪರೆ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/hampi_heritage.mp4',
    posterImage: '/assets/videos/hampi_heritage.jpg',
    photographer: 'Incredible India / Wikimedia Commons',
    license: 'CC BY 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Destination_-_Hampi_-_India.webm',
    durationMs: 7000,
  },
  {
    id: 'scene-mysore-palace',
    titleEn: 'Mysore Royal Palace & Amba Vilas Illumination',
    titleKn: 'ಮೈಸೂರು ಅಂಬಾ ವಿಲಾಸ ಅರಮನೆ ಹಾಗೂ ದೀಪಾಲಂಕಾರ ವೈಭವ',
    categoryEn: 'Royal Architecture',
    categoryKn: 'ರಾಜಮನೆತನದ ವಾಸ್ತುಶಿಲ್ಪ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/mysore_city.mp4',
    posterImage: '/assets/videos/mysore_city.jpg',
    photographer: 'Wikimedia Commons Contributor',
    license: 'CC BY 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cityscapes_-_Mysore.webm',
    durationMs: 7000,
  },
  {
    id: 'scene-karnataka-flag',
    titleEn: 'Authentic Karnataka Yellow & Red Flag over Vidhana Soudha',
    titleKn: 'ವಿಧಾನಸೌಧದ ಹಿನ್ನೆಲೆಯಲ್ಲಿ ಹಾರಾಡುವ ಅಧಿಕೃತ ಕನ್ನಡ ಬಾವುಟ',
    categoryEn: 'State Symbol & Democracy',
    categoryKn: 'ನಾಡಧ್ವಜ ಹಾಗೂ ಪ್ರಜಾಪ್ರಭುತ್ವ',
    mediaType: 'flag',
    mediaUrl: '/assets/videos/flag_kannada.png',
    posterImage: '/assets/districts/bengaluru-urban/cover.jpg',
    photographer: 'Shashidhar Hatti & Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Flag_of_Kannada.png',
    durationMs: 7500,
  },
  {
    id: 'scene-vande-bharat',
    titleEn: 'Vande Bharat Express High-Speed Rail in Karnataka',
    titleKn: 'ಕರ್ನಾಟಕದಲ್ಲಿ ಸಂಚರಿಸುವ ವಂದೇ ಭಾರತ್ ಎಕ್ಸ್‌ಪ್ರೆಸ್ ರೈಲು',
    categoryEn: 'Modern Transport & Railways',
    categoryKn: 'ಆಧುನಿಕ ರೈಲ್ವೆ ಸಂಚಾರ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/vande_bharat_aerial.mp4',
    posterImage: '/assets/videos/vande_bharat_aerial.jpg',
    photographer: 'Saiphani02 / Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Visakhapatnam_Bhubaneswar_Vande_Bharat_Express_aerial_video.webm',
    durationMs: 7000,
  },
  {
    id: 'scene-belur-heritage',
    titleEn: 'Belur Chennakeshava Hoysala Temple Architecture',
    titleKn: 'ಬೇಲೂರು ಚೆನ್ನಕೇಶವ ಹೊಯ್ಸಳ ದೇವಾಲಯ ಶಿಲ್ಪಕಲೆ',
    categoryEn: 'Hoysala Sacred Art',
    categoryKn: 'ಹೊಯ್ಸಳ ಶಿಲ್ಪಕಲೆ',
    mediaType: 'image',
    mediaUrl: '/assets/heritage/belur.jpg',
    posterImage: '/assets/heritage/belur.jpg',
    photographer: 'Wikimedia Commons Archive',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chennakesava_Temple,_Belur.jpg',
    durationMs: 6500,
  },
  {
    id: 'scene-halebidu-heritage',
    titleEn: 'Halebidu Hoysaleswara Twin Temple Shrines',
    titleKn: 'ಹಳೇಬೀಡು ಹೊಯ್ಸಳೇಶ್ವರ ದ್ವಿಕೂಟ ದೇವಾಲಯದ ವೈಭವ',
    categoryEn: 'Hoysala Sacred Art',
    categoryKn: 'ಹೊಯ್ಸಳ ಶಿಲ್ಪಕಲೆ',
    mediaType: 'image',
    mediaUrl: '/assets/heritage/halebidu.jpg',
    posterImage: '/assets/heritage/halebidu.jpg',
    photographer: 'Dineshkumar P / Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hoysaleswara_Temple_Halebidu_Karnataka_India.jpg',
    durationMs: 6500,
  },
  {
    id: 'scene-badami-caves',
    titleEn: 'Badami Rock-Cut Cave Temples & Agastya Lake',
    titleKn: 'ಬಾದಾಮಿ ಗುಹಾ ದೇವಾಲಯಗಳು ಮತ್ತು ಅಗಸ್ತ್ಯ ತೀರ್ಥ',
    categoryEn: 'Chalukya Rock Architecture',
    categoryKn: 'ಚಾಲುಕ್ಯ ಗುಹಾ ವಾಸ್ತುಶಿಲ್ಪ',
    mediaType: 'image',
    mediaUrl: '/assets/heritage/badami.jpg',
    posterImage: '/assets/heritage/badami.jpg',
    photographer: 'Pratishkhede / Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Badami_Cave_Temple_3_facade.jpg',
    durationMs: 6500,
  },
  {
    id: 'scene-pattadakal-heritage',
    titleEn: 'Pattadakal UNESCO Coronation Temple Complex',
    titleKn: 'ಪಟ್ಟದಕಲ್ಲು ಯುನೆಸ್ಕೋ ಪಟ್ಟಾಭಿಷೇಕ ದೇವಾಲಯ ಸಂಕೀರ್ಣ',
    categoryEn: 'UNESCO World Heritage',
    categoryKn: 'ಯುನೆಸ್ಕೋ ವಿಶ್ವ ಪರಂಪರೆ',
    mediaType: 'image',
    mediaUrl: '/assets/heritage/pattadakal.jpg',
    posterImage: '/assets/heritage/pattadakal.jpg',
    photographer: 'Bernard Gagnon / Wikimedia Commons',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Virupaksha_temple_at_Pattadakal.jpg',
    durationMs: 6500,
  },
  {
    id: 'scene-yakshagana',
    titleEn: 'Yakshagana Classical Theatre, Coastal Karnataka',
    titleKn: 'ಕರಾವಳಿ ಕರ್ನಾಟಕದ ಯಕ್ಷಗಾನ ಕಲೆ ಮತ್ತು ವೇಷಭೂಷಣ',
    categoryEn: 'Traditional Performing Arts',
    categoryKn: 'ಪ್ರಾಚೀನ ರಂಗಭೂಮಿ ಕಲೆ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/yakshagana_dance.mp4',
    posterImage: '/assets/videos/yakshagana_dance.jpg',
    photographer: 'Shaale / Keremane Mandali',
    license: 'CC BY 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Yakshagana_-_Rakshasa_Vesha_-_Sri_Idagunji_Mahaganapati_Yakshagana_Mandali,_Keremane.webm',
    durationMs: 7000,
  },
  {
    id: 'scene-jog-falls',
    titleEn: 'Jog Falls Monsoon Cascade, Shivamogga & Western Ghats',
    titleKn: 'ಶಿವಮೊಗ್ಗದ ಜೋಗ ಜಲಪಾತ ಮತ್ತು ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಸೌಂದರ್ಯ',
    categoryEn: 'Nature & Waterfalls',
    categoryKn: 'ಪ್ರಕೃತಿ ಮತ್ತು ಜಲಪಾತ',
    mediaType: 'image',
    mediaUrl: '/assets/videos/jog_falls.jpg',
    posterImage: '/assets/videos/jog_falls.jpg',
    photographer: 'Wikimedia Commons Contributor',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jog_Falls,_Sep,_2016.jpg',
    durationMs: 6500,
  },
  {
    id: 'scene-dollu-kunitha',
    titleEn: 'Dollu Kunitha Traditional Folk Drum Dance',
    titleKn: 'ಕರ್ನಾಟಕದ ಜನಪದ ಕಲೆ ಡೊಳ್ಳು ಕುಣಿತ',
    categoryEn: 'Folk Heritage',
    categoryKn: 'ಜನಪದ ಸಾಂಸ್ಕೃತಿಕ ಪರಂಪರೆ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/dollu_kunitha.mp4',
    posterImage: '/assets/videos/dollu_kunitha.jpg',
    photographer: 'Santhosh Notagar99 / Wikimedia Commons',
    license: 'CC0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dollu_Kunitha_-_Karnataka_Folk_Art3.webm',
    durationMs: 7000,
  },
  {
    id: 'scene-coorg-coffee',
    titleEn: 'Kodagu Coffee Plantations & Western Ghats Rainforest',
    titleKn: 'ಕೊಡಗಿನ ಹಚ್ಚಹಸಿರಿನ ಕಾಫಿ ತೋಟಗಳು ಮತ್ತು ಪಶ್ಚಿಮ ಘಟ್ಟಗಳು',
    categoryEn: 'Nature & Landscapes',
    categoryKn: 'ಪ್ರಕೃತಿ ಸಿರಿಸಂಪತ್ತು',
    mediaType: 'video',
    mediaUrl: '/assets/videos/coorg_coffee.mp4',
    posterImage: '/assets/videos/coorg_coffee.jpg',
    photographer: 'Subhashish Panigrahi / Wikimedia Commons',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ripen_coffee_fruits,_Kodagu,_Karnataka.webm',
    durationMs: 7000,
  },
  {
    id: 'scene-kambala',
    titleEn: 'Coastal Karnataka Kambala Traditional Buffalo Race',
    titleKn: 'ಕರಾವಳಿ ಕರ್ನಾಟಕದ ವೀರ ಕ್ರೀಡೆ ಕಂಬಳ ಉತ್ಸವ',
    categoryEn: 'Traditional Festivals & Sports',
    categoryKn: 'ಸಾಂಪ್ರದಾಯಿಕ ಕ್ರೀಡೆ ಮತ್ತು ಹಬ್ಬ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/kambala_race.mp4',
    posterImage: '/assets/videos/kambala_race.jpg',
    photographer: 'Gpkp / Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bangalore_Kambala,_November_2023.ogg',
    durationMs: 7000,
  },
  {
    id: 'scene-village-women',
    titleEn: 'Rural Karnataka Village Life & Traditional Sarees',
    titleKn: 'ಗ್ರಾಮೀಣ ಕರ್ನಾಟಕದ ಜನಜೀವನ, ಸಂಸ್ಕೃತಿ ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ಉಡುಗೆ',
    categoryEn: 'People & Traditions',
    categoryKn: 'ಜನಜೀವನ ಹಾಗೂ ಸಂಸ್ಕೃತಿ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/karnataka_village_women.mp4',
    posterImage: '/assets/videos/karnataka_village_women.jpg',
    photographer: 'Hariprasad Shetty10 / Wikimedia Commons',
    license: 'CC0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Badami_(41).webm',
    durationMs: 7000,
  },
  {
    id: 'scene-shravanabelagola',
    titleEn: 'Shravanabelagola Monolithic Gommateshwara Bahubali',
    titleKn: 'ಶ್ರವಣಬೆಳಗೊಳ ವಿಂಧ್ಯಗಿರಿಯ ಗೊಮ್ಮಟೇಶ್ವರ ಬಾಹುಬಲಿ',
    categoryEn: 'Monolithic Sculpture & Epigraphy',
    categoryKn: 'ಏಕಶಿಲಾ ಶಿಲ್ಪ ಹಾಗೂ ಶಾಸನ ಪರಂಪರೆ',
    mediaType: 'image',
    mediaUrl: '/assets/heritage/shravanabelagola.jpg',
    posterImage: '/assets/heritage/shravanabelagola.jpg',
    photographer: 'Bikashrd / Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gommateshwara_Statue_Shravanabelagola.jpg',
    durationMs: 6500,
  },
  {
    id: 'scene-dasara-procession',
    titleEn: 'Mysore Dasara Elephant Procession & Veeragase',
    titleKn: 'ಮೈಸೂರು ದಸರಾ ಜಂಬೂ ಸವಾರಿ ಹಾಗೂ ವೀರಗಾಸೆ ಮೆರವಣಿಗೆ',
    categoryEn: 'Nada Habba Festivals',
    categoryKn: 'ನಾಡಹಬ್ಬ ದಸರಾ ಮಹೋತ್ಸವ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/dasara_procession.mp4',
    posterImage: '/assets/videos/dasara_procession.jpg',
    photographer: 'Indian TV Karnataka / Wikimedia Commons',
    license: 'CC BY 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mysore_Dasara_Elephant_Procession.ogg',
    durationMs: 7000,
  },
  {
    id: 'scene-ksrtc-airavat',
    titleEn: 'KSRTC Airavat Luxury Volvo Bus on Karnataka Highways',
    titleKn: 'ಕರ್ನಾಟಕ ರಾಜ್ಯ ರಸ್ತೆ ಸಾರಿಗೆಯ ಐರಾವತ ಕ್ಲಬ್ ಕ್ಲಾಸ್ ಬಸ್',
    categoryEn: 'State Road Transport (KSRTC)',
    categoryKn: 'ಕರ್ನಾಟಕ ರಾಜ್ಯ ರಸ್ತೆ ಸಾರಿಗೆ',
    mediaType: 'image',
    mediaUrl: '/assets/videos/ksrtc_airavat.jpg',
    posterImage: '/assets/videos/ksrtc_airavat.jpg',
    photographer: 'Rsrikanth05 / Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:KSRTC-Airavat-Club-Class-Volvo-B9R.jpg',
    durationMs: 6500,
  },
  {
    id: 'scene-ksrtc-tumakuru',
    titleEn: 'Tumakuru Bus Terminus & Regional Transit',
    titleKn: 'ತುಮಕೂರು ಬಸ್ ನಿಲ್ದಾಣ ಮತ್ತು ಪ್ರಾದೇಶಿಕ ಸಾರಿಗೆ',
    categoryEn: 'Transit & District Life',
    categoryKn: 'ಜಿಲ್ಲಾ ಸಾರಿಗೆ ಸಂಪರ್ಕ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/ksrtc_tumakuru.mp4',
    posterImage: '/assets/videos/ksrtc_tumakuru.jpg',
    photographer: 'Yathra Visheshangal / Wikimedia Commons',
    license: 'CC BY 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:KSRTC_Bus_Station_TUMAKURU,_Karnataka.webm',
    durationMs: 7000,
  },
  {
    id: 'scene-chitradurga',
    titleEn: 'Chitradurga Historic Seven-Tiered Stone Fort',
    titleKn: 'ಚಿತ್ರದುರ್ಗದ ಐತಿಹಾಸಿಕ ಏಳು ಸುತ್ತಿನ ಭದ್ರ ಕೋಟೆ',
    categoryEn: 'Historic Forts of Karnataka',
    categoryKn: 'ಐತಿಹಾಸಿಕ ಕೋಟೆಗಳು',
    mediaType: 'image',
    mediaUrl: '/assets/videos/chitradurga_fort.jpg',
    posterImage: '/assets/videos/chitradurga_fort.jpg',
    photographer: 'Wikimedia Commons Contributor',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chitradurga_Fort.jpg',
    durationMs: 6500,
  },
  {
    id: 'scene-hubli-brts',
    titleEn: 'Hubballi–Dharwad BRTS Chigari Transit Corridor',
    titleKn: 'ಹುಬ್ಬಳ್ಳಿ–ಧಾರವಾಡ ಬಿ.ಆರ್.ಟಿ.ಎಸ್ ಚಿಗರಿ ಬಸ್ ಸಂಚಾರ',
    categoryEn: 'North Karnataka Transit',
    categoryKn: 'ಉತ್ತರ ಕರ್ನಾಟಕ ಸಾರಿಗೆ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/hubli_dharwad_brts.mp4',
    posterImage: '/assets/videos/hubli_dharwad_brts.jpg',
    photographer: 'Yathra Visheshangal / Wikimedia Commons',
    license: 'CC BY 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:India%27s_Number_one_BRTS_Bus_Service_Hubli_to_Dharwad_Karnataka.webm',
    durationMs: 7000,
  },
  {
    id: 'scene-namma-metro',
    titleEn: 'Bengaluru Namma Metro Rapid Transit Line',
    titleKn: 'ಬೆಂಗಳೂರು ನಮ್ಮ ಮೆಟ್ರೋ ರೈಲು ಸಂಚಾರ',
    categoryEn: 'Urban Tech & Transit',
    categoryKn: 'ಆಧುನಿಕ ನಗರ ಮೆಟ್ರೋ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/namma_metro_moving.mp4',
    posterImage: '/assets/videos/namma_metro_moving.jpg',
    photographer: 'Gpkp / Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Namma_metro_transit_(2024).webm',
    durationMs: 7000,
  },
  {
    id: 'scene-lalbagh',
    titleEn: 'Bengaluru Lalbagh Botanical Garden Flower Show',
    titleKn: 'ಬೆಂಗಳೂರು ಲಾಲ್‌ಬಾಗ್ ಸಸ್ಯೋದ್ಯಾನ ಫಲಪುಷ್ಪ ಪ್ರದರ್ಶನ',
    categoryEn: 'Botanical Heritage',
    categoryKn: 'ಸಸ್ಯೋದ್ಯಾನ ಪರಂಪರೆ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/lalbagh_flower_show.mp4',
    posterImage: '/assets/videos/lalbagh_flower_show.jpg',
    photographer: 'Gpkp / Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Indian_Independence_day_celebration_216th_flower_show_2024,_Lalbagh,_Bangalore_04.ogg',
    durationMs: 7000,
  },
  {
    id: 'scene-kr-market',
    titleEn: 'Bengaluru KR Market Daily Culture & Flower Bazaars',
    titleKn: 'ಬೆಂಗಳೂರು ಕೆ.ಆರ್ ಮಾರುಕಟ್ಟೆ ಹೂವಿನ ವ್ಯಾಪಾರ ಮತ್ತು ಜನಜೀವನ',
    categoryEn: 'City Life & Bazaars',
    categoryKn: 'ಜನಜೀವನ ಮತ್ತು ಮಾರುಕಟ್ಟೆ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/kr_market_bengaluru.mp4',
    posterImage: '/assets/videos/kr_market_bengaluru.jpg',
    photographer: 'Victorgrigas / Wikimedia Commons',
    license: 'CC0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:KR_Market_in_Bangalore,_2011.webm',
    durationMs: 7000,
  },
  {
    id: 'scene-intercity-train',
    titleEn: 'Express Train Journey Crossing River Bridges',
    titleKn: 'ಕರ್ನಾಟಕದ ನದಿತೀರಗಳಲ್ಲಿ ಸಾಗುವ ಎಕ್ಸ್‌ಪ್ರೆಸ್ ರೈಲು ಪಯಣ',
    categoryEn: 'Indian Railways Heritage',
    categoryKn: 'ಭಾರತೀಯ ರೈಲ್ವೆ ಪಯಣ',
    mediaType: 'video',
    mediaUrl: '/assets/videos/intercity_river_bridge.mp4',
    posterImage: '/assets/videos/intercity_river_bridge.jpg',
    photographer: '4-RAZOR 01 / Wikimedia Commons',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Crossing_Bharathapuzha_River_On_ERS-BAN_Intercity.webm',
    durationMs: 7000,
  },
];

interface SceneMediaRendererProps {
  scene: KarnatakaCinematicScene;
  onEnded: () => void;
  language: Language;
}

/**
 * Self-contained media renderer for each scene.
 * Manages its own video element and lifecycle without colliding across AnimatePresence transitions.
 */
function SceneMediaRenderer({ scene, onEnded, language }: SceneMediaRendererProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoHasError, setVideoHasError] = useState(false);

  useEffect(() => {
    if (scene.mediaType !== 'video') return;
    const vid = videoRef.current;
    if (!vid) return;

    vid.currentTime = 0;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay policy or initial delay fallback: mute and retry smoothly
        vid.muted = true;
        vid.play().catch(() => {
          // If browser strictly prevents video, keep the high-res poster visible
          setVideoHasError(true);
        });
      });
    }
  }, [scene.id, scene.mediaType]);

  if (scene.mediaType === 'flag') {
    return <KarnatakaFlagWave backdropUrl={scene.posterImage} />;
  }

  if (scene.mediaType === 'video' && !videoHasError) {
    return (
      <div className="relative w-full h-full">
        {/* High-res poster pre-underlay to guarantee zero black frames */}
        <img
          src={scene.posterImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center filter saturate-105 contrast-105"
        />
        <video
          ref={videoRef}
          src={scene.mediaUrl}
          poster={scene.posterImage}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onEnded={onEnded}
          onError={() => setVideoHasError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center filter saturate-105 contrast-105"
        />
      </div>
    );
  }

  // Image scene or safe graceful image fallback (never passing .mp4 into img src)
  const imageSource = scene.mediaType === 'image' ? scene.mediaUrl : scene.posterImage;

  return (
    <img
      src={imageSource}
      alt={language === 'kn' ? scene.titleKn : scene.titleEn}
      className="absolute inset-0 w-full h-full object-cover object-center animate-[kenBurns_20s_ease-in-out_infinite_alternate] filter saturate-105 contrast-105"
    />
  );
}

interface HeritageVideoPlayerProps {
  language: Language;
}

export function HeritageVideoPlayer({ language }: HeritageVideoPlayerProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentScene = KARNATAKA_CINEMATIC_SCENES[sceneIdx];
  const nextScene = KARNATAKA_CINEMATIC_SCENES[(sceneIdx + 1) % KARNATAKA_CINEMATIC_SCENES.length];

  const advanceScene = useCallback(() => {
    setSceneIdx((prev) => (prev + 1) % KARNATAKA_CINEMATIC_SCENES.length);
  }, []);

  const goToScene = (idx: number) => {
    setSceneIdx(idx % KARNATAKA_CINEMATIC_SCENES.length);
  };

  // Autonomous, fail-safe scene transition timer
  useEffect(() => {
    if (isPaused) return;

    const duration = currentScene.durationMs ?? 7000;
    const timer = window.setTimeout(() => {
      advanceScene();
    }, duration);

    return () => window.clearTimeout(timer);
  }, [sceneIdx, currentScene, isPaused, advanceScene]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#101010]">
      {/* Background preloader for upcoming video clip */}
      {nextScene.mediaType === 'video' && (
        <video
          key={`preload-${nextScene.id}`}
          src={nextScene.mediaUrl}
          preload="auto"
          muted
          playsInline
          aria-hidden="true"
          className="hidden"
        />
      )}

      {/* Seamless Crossfade Across Karnataka Scenes */}
      <AnimatePresence mode="sync">
        <motion.div
          key={currentScene.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.25, ease: [0.25, 1, 0.5, 1] }}
          className="absolute inset-0 w-full h-full will-change-transform will-change-opacity pointer-events-none"
        >
          <SceneMediaRenderer
            scene={currentScene}
            onEnded={advanceScene}
            language={language}
          />
        </motion.div>
      </AnimatePresence>

      {/* Cinematic subtle edge vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/65 via-black/20 to-transparent pointer-events-none"
      />

      {/* Bottom Scene Progress Dots & Category Pill */}
      <div className="absolute bottom-4 left-4 z-25 hidden md:flex items-center gap-3 pointer-events-auto">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-[#C49A45]/45 text-[#FFF9ED] text-[11px] font-semibold shadow-lg">
          <span className="text-[#E5B45B] font-bold">
            {language === 'kn' ? currentScene.categoryKn : currentScene.categoryEn}
          </span>
          <span className="text-white/40">·</span>
          <span className="text-white/80 tabular-nums">
            {String(sceneIdx + 1).padStart(2, '0')} / {String(KARNATAKA_CINEMATIC_SCENES.length).padStart(2, '0')}
          </span>
        </div>

        {/* Play/Pause & Next Scene Control */}
        <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md border border-[#C49A45]/45 rounded-full p-1 shadow-lg">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? 'Resume Karnataka journey' : 'Pause Karnataka journey'}
            className="p-1.5 rounded-full text-[#E5B45B] hover:text-white hover:bg-white/10 transition-colors"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={advanceScene}
            aria-label="Next Karnataka scene"
            className="p-1.5 rounded-full text-[#E5B45B] hover:text-white hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick Scene Dots */}
        <div className="hidden lg:flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-[#C49A45]/30">
          {KARNATAKA_CINEMATIC_SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goToScene(idx)}
              aria-label={`Jump to ${s.titleEn}`}
              className={`h-1.5 rounded-full transition-all ${
                sceneIdx === idx ? 'w-4 bg-[#E5B45B]' : 'w-1.5 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Non-intrusive Photographic & Footage Attribution Badge */}
      <div className="absolute bottom-4 right-4 z-25 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-[#C49A45]/50 text-[#FFF9ED] text-[10px] font-medium pointer-events-auto shadow-lg">
        <ShieldCheck className="w-3.5 h-3.5 text-[#E5B45B] shrink-0" />
        <span className="truncate max-w-[320px]">
          {language === 'kn' ? currentScene.titleKn : currentScene.titleEn} · {currentScene.photographer}
        </span>
        <a
          href={currentScene.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View verified source on Wikimedia Commons"
          className="text-[#E5B45B] hover:text-white transition-colors shrink-0"
        >
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
