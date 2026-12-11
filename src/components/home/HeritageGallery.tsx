import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Landmark,
  Calendar,
  X,
  ExternalLink,
  BookOpen,
  Camera,
  ChevronDown,
} from 'lucide-react';
import type { Language } from '../../types/inscription';
import { HERITAGE_IMAGES, type HeritageImageRecord } from '../../data/heritageImages';
import { useSmoothHorizontalScroll } from '../../hooks/useSmoothHorizontalScroll';
import {
  ArchitecturalLightRays,
  CinematicReveal,
  Exhibition3DCard,
  FloatingHeritageMotif,
  GoldenDustField,
  GoldRuleDraw,
  ParallaxLayer,
  ScrollDepthStage,
  HERITAGE_EASE,
} from '../motion/HeritageMotion';
import heroStoneAsset from '../../assets/images/hero_halmidi_stone_1795080555286.jpg';
import heroCinematicAsset from '../../assets/images/hero_cinematic_stele_1796216270363.jpg';
import halmidiAsset from '../../assets/images/inscription_halmidi_1795080555185.jpg';
import badamiAsset from '../../assets/images/inscription_badami_1795080555628.jpg';
import talagundaAsset from '../../assets/images/inscription_talagunda_1795080555858.jpg';

export interface HeritageMonument {
  id: string;
  nameEn: string;
  nameKn: string;
  locationEn: string;
  locationKn: string;
  dynastyEn: string;
  dynastyKn: string;
  centuryEn: string;
  centuryKn: string;
  styleEn: string;
  styleKn: string;
  image: string;
  fallbackImage: string;
  photographerEn: string;
  photographerKn: string;
  license: string;
  sourceUrl: string;
  shortDescEn: string;
  shortDescKn: string;
  fullHistoryEn: string;
  fullHistoryKn: string;
  inscriptionsEn: string[];
  inscriptionsKn: string[];
  architecturalHighlightsEn: string[];
  architecturalHighlightsKn: string[];
}

export const HERITAGE_MONUMENTS: HeritageMonument[] = [
  {
    id: 'hampi',
    nameEn: 'Hampi & Vittala Complex',
    nameKn: 'ಹಂಪಿ ಮತ್ತು ವಿಠ್ಠಲ ದೇವಾಲಯ ಸಂಕೀರ್ಣ',
    locationEn: 'Vijayanagara District, Karnataka',
    locationKn: 'ವಿಜಯನಗರ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    dynastyEn: 'Vijayanagara Empire (Krishnadevaraya)',
    dynastyKn: 'ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯ (ಶ್ರೀ ಕೃಷ್ಣದೇವರಾಯ)',
    centuryEn: '14th–16th Century CE',
    centuryKn: 'ಕ್ರಿ.ಶ. 14–16ನೇ ಶತಮಾನ',
    styleEn: 'Vijayanagara Dravidian',
    styleKn: 'ವಿಜಯನಗರ ದ್ರಾವಿಡ ಶೈಲಿ',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Stone_Chariot%2C_Vittala_Temple%2C_Hampi_%2849925232147%29.jpg/1280px-Stone_Chariot%2C_Vittala_Temple%2C_Hampi_%2849925232147%29.jpg',
    fallbackImage: heroStoneAsset,
    photographerEn: 'Vinay Ravindra (Wikimedia Commons)',
    photographerKn: 'ವಿನಯ್ ರವೀಂದ್ರ (ವಿಕಿಪೀಡಿಯಾ ಕಾಮನ್ಸ್)',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Stone_Chariot,_Vittala_Temple,_Hampi_(49925232147).jpg',
    shortDescEn:
      'The glorious capital of the Vijayanagara Empire on the banks of Tungabhadra, famed for the Stone Chariot, musical pillars, and Virupaksha Temple.',
    shortDescKn:
      'ತುಂಗಭದ್ರಾ ನದಿತೀರದಲ್ಲಿ ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯದ ಗತವೈಭವವನ್ನು ಸಾರುವ ರಾಜಧಾನಿ. ಕಲ್ಲಿನ ರಥ, ಸಂಗೀತ ಸ್ತಂಭಗಳು ಮತ್ತು ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯಕ್ಕೆ ವಿಶ್ವಪ್ರಸಿದ್ಧ.',
    fullHistoryEn:
      'Hampi, recognized as a UNESCO World Heritage Site, was one of the largest and richest medieval cities in the world. Described vividly by Persian ambassador Abdur Razzaq and Portuguese traveler Domingo Paes, it served as a bustling hub of international trade, Kannada literature, and monumental temple architecture.',
    fullHistoryKn:
      'ಯುನೆಸ್ಕೋ ವಿಶ್ವ ಪರಂಪರೆ ತಾಣವಾಗಿರುವ ಹಂಪಿ, ಮಧ್ಯಕಾಲೀನ ಜಗತ್ತಿನ ಅತ್ಯಂತ ಶ್ರೀಮಂತ ಮತ್ತು ಬೃಹತ್ ನಗರಗಳಲ್ಲಿ ಒಂದಾಗಿತ್ತು. ಪರ್ಷಿಯನ್ ರಾಯಭಾರಿ ಅಬ್ದುರ್ ರಜಾಕ್ ಮತ್ತು ಪೋರ್ಚುಗೀಸ್ ಪ್ರವಾಸಿ ಡೊಮಿಂಗೊ ಪಯಸ್ ಅವರ ಪ್ರವಾಸ ಕಥನಗಳಲ್ಲಿ ಈ ಮಹಾನಗರದ ವೈಭವ ವಿಸ್ತಾರವಾಗಿ ದಾಖಲಾಗಿದೆ.',
    inscriptionsEn: [
      'Krishnadevaraya Coronation Inscription at Virupaksha Temple (1509 CE)',
      'Hazara Rama Temple wall epigraphs depicting Ramayana in classical Kannada',
      'Pampa Mahatmya stone grants documenting royal benefactions',
    ],
    inscriptionsKn: [
      'ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯದ ಶ್ರೀ ಕೃಷ್ಣದೇವರಾಯ ಪಟ್ಟಾಭಿಷೇಕ ಶಾಸನ (ಕ್ರಿ.ಶ. 1509)',
      'ಹಜಾರ ರಾಮ ದೇವಾಲಯದ ಗೋಡೆಗಳಲ್ಲಿ ಕೆತ್ತಲಾದ ರಾಮಾಯಣ ಶಾಸನಗಳು',
      'ಪಂಪಾ ಮಹಾತ್ಮೆ ಶಿಲಾಶಾಸನಗಳು ಮತ್ತು ರಾಜದಾನಗಳ ವಿವರಗಳು',
    ],
    architecturalHighlightsEn: [
      'Monolithic Stone Chariot (Garuda Shrine)',
      '56 Musical Pillars in the Ranga Mandapa',
      'Towering Virupaksha Gopura standing 50 meters tall',
    ],
    architecturalHighlightsKn: [
      'ಏಕಶಿಲಾ ಕಲ್ಲಿನ ರಥ (ಗರುಡ ಮಂಟಪ)',
      'ರಂಗ ಮಂಟಪದ 56 ನಾದ ಸ್ತಂಭಗಳು',
      '50 ಮೀಟರ್ ಎತ್ತರದ ಗಗನಚುಂಬಿ ವಿರೂಪಾಕ್ಷ ರಾಜಗೋಪುರ',
    ],
  },
  {
    id: 'halebidu',
    nameEn: 'Halebidu Hoysaleswara Temple',
    nameKn: 'ಹಳೇಬೀಡು ಹೊಯ್ಸಳೇಶ್ವರ ದೇವಾಲಯ',
    locationEn: 'Hassan District, Karnataka',
    locationKn: 'ಹಾಸನ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    dynastyEn: 'Hoysala Dynasty (King Vishnuvardhana)',
    dynastyKn: 'ಹೊಯ್ಸಳ ವಂಶ (ದೊರೆ ವಿಷ್ಣುವರ್ಧನ)',
    centuryEn: '12th Century CE (1121 CE)',
    centuryKn: 'ಕ್ರಿ.ಶ. 12ನೇ ಶತಮಾನ (ಕ್ರಿ.ಶ. 1121)',
    styleEn: 'Hoysala Stellate Architecture',
    styleKn: 'ಹೊಯ್ಸಳ ನಕ್ಷತ್ರಾಕಾರ ಶೈಲಿ',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Hoysaleswara_Temple_Halebidu_Karnataka_India.jpg/1280px-Hoysaleswara_Temple_Halebidu_Karnataka_India.jpg',
    fallbackImage: heroCinematicAsset,
    photographerEn: 'Dineshkumar P (Wikimedia Commons)',
    photographerKn: 'ದಿನೇಶ್‌ಕುಮಾರ್ ಪಿ (ವಿಕಿಪೀಡಿಯಾ ಕಾಮನ್ಸ್)',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hoysaleswara_Temple_Halebidu_Karnataka_India.jpg',
    shortDescEn:
      'The pinnacle of chloritic schist (soapstone) relief carving with twin shrines dedicated to Hoysaleswara and Shantaleswara.',
    shortDescKn:
      'ಮೃದುವಾದ ಸೋಪ್‌ಸ್ಟೋನ್ (ಬಳಪದ ಕಲ್ಲು) ನಲ್ಲಿ ಕೆತ್ತಲಾದ ಹೊಯ್ಸಳೇಶ್ವರ ಮತ್ತು ಶಾಂತಲೇಶ್ವರ ದ್ವಿಕೂಟ ದೇವಾಲಯದ ಅದ್ಭುತ ಶಿಲ್ಪಕಲೆ.',
    fullHistoryEn:
      'Halebidu, formerly known as Dorasamudra, was the royal capital of the Hoysala Empire. The temple was engineered by royal architect Kedaraja under the patronage of Vishnuvardhana and officer Ketamalla. Its exterior friezes feature over 20,000 intricately carved animals, celestial dancers, and epics, where no two figures are alike.',
    fullHistoryKn:
      'ಹೊಯ್ಸಳರ ರಾಜಧಾನಿಯಾಗಿದ್ದ ದ್ವಾರಸಮುದ್ರವೇ ಇಂದಿನ ಹಳೇಬೀಡು. ವಿಷ್ಣುವರ್ಧನ ಮತ್ತು ಕೇತಮಲ್ಲ ಅಧಿಕಾರಿಗಳ ಆಶ್ರಯದಲ್ಲಿ ಕೇದಾರೋಜ ಎಂಬ ಶಿಲ್ಪಿಯಿಂದ ಇದು ನಿರ್ಮಾಣವಾಯಿತು. ದೇವಾಲಯದ ಹೊರಗೋಡೆಗಳಲ್ಲಿ ಇಪ್ಪತ್ತು ಸಾವಿರಕ್ಕೂ ಹೆಚ್ಚು ಸೂಕ್ಷ್ಮ ಶಿಲ್ಪಗಳು ಒಂದಕ್ಕೊಂದು ಹೋಲಿಕೆಯಾಗದಂತೆ ಅಪೂರ್ವವಾಗಿ ಕೆತ್ತಲ್ಪಟ್ಟಿವೆ.',
    inscriptionsEn: [
      'Kannada foundation inscription of Ketamalla on the garbhagriha doorway (1121 CE)',
      'Sculptor signatures: Kedaraja, Tanagunduru Haripa, and Masanitamma',
      'Garuda Pillar memorial inscription of Kuvara Lakshma (1184 CE)',
    ],
    inscriptionsKn: [
      'ಗರ್ಭಗೃಹದ ಬಾಗಿಲಿನಲ್ಲಿರುವ ಕೇತಮಲ್ಲನ ಕನ್ನಡ ಶಾಸನ (ಕ್ರಿ.ಶ. 1121)',
      'ಶಿಲ್ಪಿಗಳ ಸಹಿ ಇರುವ ಶಾಸನಗಳು: ಕೇದಾರೋಜ, ತಣಗುಂದೂರು ಹರಿಪ, ಮಸಣಿತಮ್ಮ',
      'ಕುವರ ಲಕ್ಷ್ಮಣನ ಗರುಡ ಸ್ತಂಭದ ವೀರ ಶಾಸನ (ಕ್ರಿ.ಶ. 1184)',
    ],
    architecturalHighlightsEn: [
      'Star-shaped stellate base allowing extended frieze relief',
      'Monolithic polished Nandi bull pavilions',
      'Intricate lattice stone windows (Jalandharas)',
    ],
    architecturalHighlightsKn: [
      'ಶಿಲ್ಪಗಳಿಗೆ ಹೆಚ್ಚಿನ ವಿಸ್ತಾರ ನೀಡುವ ನಕ್ಷತ್ರಾಕಾರದ ಜಗತಿ',
      'ಏಕಶಿಲೆಯಲ್ಲಿ ಹೊಳಪು ಕೊಟ್ಟ ಬೃಹತ್ ನಂದಿ ಮಂಟಪಗಳು',
      'ಸೂಕ್ಷ್ಮ ಕಲ್ಲಿನ ಜಾಲಂಧ್ರಗಳು (ಕಿಟಕಿಗಳು)',
    ],
  },
  {
    id: 'belur',
    nameEn: 'Belur Chennakeshava Temple',
    nameKn: 'ಬೇಲೂರು ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ',
    locationEn: 'Hassan District, Karnataka',
    locationKn: 'ಹಾಸನ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    dynastyEn: 'Hoysala Dynasty (King Vishnuvardhana)',
    dynastyKn: 'ಹೊಯ್ಸಳ ವಂಶ (ಬಿಟ್ಟಿದೇವ / ವಿಷ್ಣುವರ್ಧನ)',
    centuryEn: '1117 CE (12th Century)',
    centuryKn: 'ಕ್ರಿ.ಶ. 1117 (12ನೇ ಶತಮಾನ)',
    styleEn: 'Hoysala Stellate & Vesara',
    styleKn: 'ಹೊಯ್ಸಳ ನಕ್ಷತ್ರಾಕಾರ ಮತ್ತು ವೇಸರ ಶೈಲಿ',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Belur_Chennakesava_Temple_facade.jpg/1280px-Belur_Chennakesava_Temple_facade.jpg',
    fallbackImage: halmidiAsset,
    photographerEn: 'Rayhan (Wikimedia Commons)',
    photographerKn: 'ರೈಹಾನ್ (ವಿಕಿಪೀಡಿಯಾ ಕಾಮನ್ಸ್)',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Belur_Chennakesava_Temple_facade.jpg',
    shortDescEn:
      'Commissioned by King Vishnuvardhana to commemorate his victory over the Cholas at Talakad; renowned for its 42 Madanika (bracket dancer) sculptures.',
    shortDescKn:
      'ತಲಕಾಡಿನ ಚೋಳರ ಮೇಲಿನ ಐತಿಹಾಸಿಕ ವಿಜಯದ ನೆನಪಿನಲ್ಲಿ ನಿರ್ಮಿಸಲಾದ ದೇವಾಲಯ. 42 ಶಿಲಾಬಾಲಿಕೆಯರು (ಮದನಿಕೆಯರು) ಮತ್ತು ಸೂಕ್ಷ್ಮ ಕಂಬಗಳಿಗೆ ಪ್ರಸಿದ್ಧ.',
    fullHistoryEn:
      'The Chennakeshava ("Handsome Keshava") temple at Belur stands on the banks of the Yagachi river. Built over 103 years across generations of master artisans, the temple features celebrated Madanika figures such as Darpana Sundari (the maiden with mirror) and the huntress, masterminded by legendary sculptor Dasoja of Balligavi.',
    fullHistoryKn:
      'ಯಾಗಚಿ ನದಿಯ ತೀರದಲ್ಲಿರುವ ಬೇಲೂರಿನ ಚೆನ್ನಕೇಶವ ದೇವಾಲಯವು ಹೊಯ್ಸಳ ಶಿಲ್ಪಕಲೆಯ ಮಹೋನ್ನತ ಉದಾಹರಣೆಯಾಗಿದೆ. 103 ವರ್ಷಗಳ ಕಾಲ ನಿರ್ಮಾಣಗೊಂಡ ಈ ದೇವಾಲಯದಲ್ಲಿ ದರ್ಪಣ ಸುಂದರಿ, ಶುಕಭಾಷಿಣಿ ಸೇರಿದಂತೆ 42 ಮದನಿಕಾ ಶಿಲ್ಪಗಳನ್ನು ಬಳ್ಳಿಗಾವಿಯ ಜಕ್ಕಣಾಚಾರ್ಯ ಮತ್ತು ದಾಸೋಜ ಪ್ರಮುಖ ಶಿಲ್ಪಿಗಳು ಕೆತ್ತಿದ್ದಾರೆ.',
    inscriptionsEn: [
      'Talakad Victory Stone Inscription of King Vishnuvardhana (1117 CE)',
      'Kannada donor epigraphs by Queen Shantala Devi',
      'Sculptor attributions in Halegannada on column pedestals',
    ],
    inscriptionsKn: [
      'ವಿಷ್ಣುವರ್ಧನ ದೊರೆಯ ತಲಕಾಡು ವಿಜಯ ಸ್ಮಾರಕ ಶಿಲಾಶಾಸನ (ಕ್ರಿ.ಶ. 1117)',
      'ಶಾಂತಲಾದೇವಿ ಮಹಾರಾಣಿಯ ದಾನದತ್ತಿ ಶಾಸನಗಳು',
      'ಸ್ತಂಭಗಳ ಪೀಠದಲ್ಲಿ ಕೆತ್ತಲಾದ ಪ್ರಾಚೀನ ಶಿಲ್ಪಿಗಳ ಕನ್ನಡ ಉಲ್ಲೇಖಗಳು',
    ],
    architecturalHighlightsEn: [
      '42 Bracket Figures (Madanikas / Salabhanjikas)',
      'Turned and lathe-polished soapstone pillars with mirror finishes',
      'Ornate stepped celestial ceiling in the Navaranga',
    ],
    architecturalHighlightsKn: [
      '42 ಶಿಲಾಬಾಲಿಕೆಯರ (ಮದನಿಕೆಯರು) ಸಾಟಿಯಿಲ್ಲದ ಕೆತ್ತನೆ',
      'ಕಡೆತದ ಕಂಬಗಳು ಮತ್ತು ಕನ್ನಡಿಯಂತೆ ಹೊಳೆಯುವ ಹೊಳಪು',
      'ನವರಂಗದ ಕೆತ್ತನೆಯ ಭುವನೇಶ್ವರಿ (ಮೇಲ್ಛಾವಣಿ)',
    ],
  },
  {
    id: 'badami',
    nameEn: 'Badami Cave Temples',
    nameKn: 'ಬಾದಾಮಿ ಗುಹಾ ದೇವಾಲಯಗಳು',
    locationEn: 'Bagalkot District, Karnataka',
    locationKn: 'ಬಾಗಲಕೋಟೆ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    dynastyEn: 'Early Chalukyas of Vatapi',
    dynastyKn: 'ವಾತಾಪಿ (ಬಾದಾಮಿ) ಚಾಲುಕ್ಯರು',
    centuryEn: '6th–7th Century CE',
    centuryKn: 'ಕ್ರಿ.ಶ. 6–7ನೇ ಶತಮಾನ',
    styleEn: 'Rock-Cut Chalukyan Architecture',
    styleKn: 'ಚಾಲುಕ್ಯರ ಶಿಲಾ-ಕೊರೆತ ಶೈಲಿ',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Badami_Cave_Temple_3_facade.jpg/1280px-Badami_Cave_Temple_3_facade.jpg',
    fallbackImage: badamiAsset,
    photographerEn: 'Pratishkhede (Wikimedia Commons)',
    photographerKn: 'ಪ್ರತೀಶ್ ಖೇಡೆ (ವಿಕಿಪೀಡಿಯಾ ಕಾಮನ್ಸ್)',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Badami_Cave_Temple_3_facade.jpg',
    shortDescEn:
      'Four rock-cut shrines carved into sheer red sandstone cliffs overlooking Agastya Lake, celebrating Shiva, Vishnu, and Jain Tirthankaras.',
    shortDescKn:
      'ಅಗಸ್ತ್ಯ ತೀರ್ಥದ ದಂಡೆಯಲ್ಲಿ ಕೆಂಪು ಮರಳುಗಲ್ಲಿನ ಬಂಡೆಗಳನ್ನು ಕೊರೆದು ನಿರ್ಮಿಸಿದ ನಾಲ್ಕು ಅದ್ಭುತ ಗುಹಾ ದೇವಾಲಯಗಳು.',
    fullHistoryEn:
      'Badami was founded by Pulakeshin I in 543 CE as the capital of the Early Chalukya dynasty. The caves feature Cave 1 (dedicated to Nataraja with 81 dancing postures), Caves 2 and 3 (dedicated to Vishnu/Varaha and Trivikrama), and Cave 4 (dedicated to Mahavira and Parshvanatha). High on the cliff stands the famous Kappe Arabhatta Tripadi inscription.',
    fullHistoryKn:
      'ಕ್ರಿ.ಶ. 543ರಲ್ಲಿ ಒಂದನೇ ಪುಲಕೇಶಿಯಿಂದ ಸ್ಥಾಪಿಸಲ್ಪಟ್ಟ ವಾತಾಪಿ ಚಾಲುಕ್ಯರ ರಾಜಧಾನಿ ಬಾದಾಮಿ. ಇಲ್ಲಿನ ಗುಹೆ 1ರಲ್ಲಿ 81 ನಾಟ್ಯ ಭಂಗಿಗಳ ನಟರಾಜ, ಗುಹೆ 2 ಮತ್ತು 3ರಲ್ಲಿ ತ್ರಿವಿಕ್ರಮ ಮತ್ತು ವರಾಹ ಅವತಾರಗಳು, ಗುಹೆ 4ರಲ್ಲಿ ಜೈನ ತೀರ್ಥಂಕರರ ಕೆತ್ತನೆಗಳಿವೆ. ಬಂಡೆಯ ಮೇಲೆ ಕನ್ನಡದ ಪ್ರಥಮ ತ್ರಿಪದಿ ಶಾಸನವಾದ ಕಪ್ಪೆ ಅರಭಟ್ಟನ ಶಾಸನ ಕೆತ್ತಲ್ಪಟ್ಟಿದೆ.',
    inscriptionsEn: [
      'Cliff Inscription of Pulakeshin I dated Shaka 465 (543 CE)',
      'Kappe Arabhatta Tripadi Verse Inscription (c. 700 CE)',
      'Mangalesha Cave 3 Dedication Epigraph in Sanskrit and Old Kannada',
    ],
    inscriptionsKn: [
      'ಶಕ 465 (ಕ್ರಿ.ಶ. 543) ರ ಒಂದನೇ ಪುಲಕೇಶಿಯ ಬಂಡೆ ಶಾಸನ',
      'ಕ್ರಿ.ಶ. 700 ರ ಕಪ್ಪೆ ಅರಭಟ್ಟನ ಪ್ರಸಿದ್ಧ ತ್ರಿಪದಿ ಶಾಸನ',
      'ಮಂಗಳೇಶ ದೊರೆಯ ಗುಹೆ 3 ರ ಪ್ರತಿಷ್ಠಾಪನಾ ಶಾಸನ',
    ],
    architecturalHighlightsEn: [
      '18-armed Dancing Shiva Nataraja with 81 combined mudras',
      'Colossal rock-cut Varaha rescuing Bhudevi from the cosmic ocean',
      'Grand pillared verandahs overlooking the Agastya reservoir',
    ],
    architecturalHighlightsKn: [
      '18 ತೋಳುಗಳ ನಟರಾಜನ 81 ವಿಶಿಷ್ಟ ನಾಟ್ಯ ಮುದ್ರೆಗಳು',
      'ಭೂದೇವಿಯನ್ನು ಎತ್ತಿಹಿಡಿದ ಬೃಹತ್ ವರಾಹ ಶಿಲ್ಪ',
      'ಅಗಸ್ತ್ಯ ಸರೋವರಕ್ಕೆ ಮುಖಮಾಡಿರುವ ವಿಶಾಲ ಕಂಬದ ಮುಖಮಂಟಪಗಳು',
    ],
  },
  {
    id: 'pattadakal',
    nameEn: 'Pattadakal UNESCO Temple Complex',
    nameKn: 'ಪಟ್ಟದಕಲ್ಲು ಯುನೆಸ್ಕೋ ದೇವಾಲಯ ಸಂಕೀರ್ಣ',
    locationEn: 'Malaprabha Riverbank, Bagalkot District',
    locationKn: 'ಮಲಪ್ರಭಾ ನದಿತೀರ, ಬಾಗಲಕೋಟೆ ಜಿಲ್ಲೆ',
    dynastyEn: 'Badami Chalukyas (Vikramaditya II)',
    dynastyKn: 'ಬಾದಾಮಿ ಚಾಲುಕ್ಯರು (ವಿಕ್ರಮಾದಿತ್ಯ II)',
    centuryEn: '7th–8th Century CE',
    centuryKn: 'ಕ್ರಿ.ಶ. 7–8ನೇ ಶತಮಾನ',
    styleEn: 'Synthesis of Nagara & Dravidian (Vesara)',
    styleKn: 'ನಾಗರ ಮತ್ತು ದ್ರಾವಿಡ ಶೈಲಿಗಳ ಸಂಗಮ (ವೇಸರ)',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Virupaksha_temple_at_Pattadakal.jpg/1280px-Virupaksha_temple_at_Pattadakal.jpg',
    fallbackImage: heroCinematicAsset,
    photographerEn: 'Bernard Gagnon (Wikimedia Commons)',
    photographerKn: 'ಬರ್ನಾರ್ಡ್ ಗ್ಯಾಗ್ನಾನ್ (ವಿಕಿಪೀಡಿಯಾ ಕಾಮನ್ಸ್)',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Virupaksha_temple_at_Pattadakal.jpg',
    shortDescEn:
      'The sacred coronation site (Pattada-Kallu) of the Chalukya emperors, representing the harmonious confluence of Northern Nagara and Southern Dravida architectural forms.',
    shortDescKn:
      'ಚಾಲುಕ್ಯ ಚಕ್ರವರ್ತಿಗಳ ಪಟ್ಟಾಭಿಷೇಕದ ಪುಣ್ಯಕ್ಷೇತ್ರ. ಉತ್ತರ ಭಾರತದ ನಾಗರ ಮತ್ತು ದಕ್ಷಿಣ ಭಾರತದ ದ್ರಾವಿಡ ವಾಸ್ತುಶಿಲ್ಪಗಳ ಸಂಗಮ ತಾಣ.',
    fullHistoryEn:
      'Pattadakal was declared a UNESCO World Heritage site in 1987. Queen Lokamahadevi built the monumental Virupaksha (Lokeshwara) Temple in 740 CE to celebrate Vikramaditya II’s victory over the Pallavas of Kanchi. The temple was built by chief architect Gunda Anivaritachari, honoring the epigraphic tradition of signing master works.',
    fullHistoryKn:
      '1987ರಲ್ಲಿ ಯುನೆಸ್ಕೋ ವಿಶ್ವ ಪರಂಪರೆ ತಾಣವಾಗಿ ಘೋಷಿತವಾದ ಪಟ್ಟದಕಲ್ಲು, ಚಾಲುಕ್ಯರ ಶಿಲ್ಪಕಲಾ ಪ್ರಯೋಗಾಲಯವಾಗಿದೆ. ವಿಕ್ರಮಾದಿತ್ಯ II ಕಂಚಿಯ ಪಲ್ಲವರನ್ನು ಗೆದ್ದ ವಿಜಯೋತ್ಸವದಲ್ಲಿ ಮಹಾರಾಣಿ ಲೋಕಮಹಾದೇವಿ ನಿರ್ಮಿಸಿದ ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯ ಇಲ್ಲಿದೆ. ಇದರ ಪ್ರಮುಖ ಶಿಲ್ಪಿ ಗುಂಡ ಅನಿವಾರಿತಾಚಾರಿ.',
    inscriptionsEn: [
      'Queen Lokamahadevi Virupaksha Temple Dedication Inscription (740 CE)',
      'Epigraph honoring master architect Gunda Anivaritachari',
      'Mallikarjuna (Trilokeshwara) Temple commemorative inscriptions',
    ],
    inscriptionsKn: [
      'ಮಹಾರಾಣಿ ಲೋಕಮಹಾದೇವಿಯ ವಿರೂಪಾಕ್ಷ ದೇವಾಲಯ ಪ್ರತಿಷ್ಠಾಪನಾ ಶಾಸನ (ಕ್ರಿ.ಶ. 740)',
      'ಮುಖ್ಯ ವಾಸ್ತುಶಿಲ್ಪಿ ಗುಂಡ ಅನಿವಾರಿತಾಚಾರಿಗೆ ಬಿರುದು ನೀಡಿದ ಶಾಸನ',
      'ಮಲ್ಲಿಕಾರ್ಜುನ (ತ್ರೈಲೋಕೇಶ್ವರ) ದೇವಾಲಯದ ಸ್ಮಾರಕ ಶಾಸನಗಳು',
    ],
    architecturalHighlightsEn: [
      'Dravidian Vimana towers standing alongside Nagara Curvilinear Shikhara towers',
      'Narrative relief panels illustrating Bhagavata Purana, Ramayana, and Mahabharata',
      'Massive open Rangamandapa with monolithic carved columns',
    ],
    architecturalHighlightsKn: [
      'ದ್ರಾವಿಡ ವಿಮಾನ ಮತ್ತು ನಾಗರ ಶಿಖರಗಳು ಒಂದೇ ಆವರಣದಲ್ಲಿರುವ ಸೌಹಾರ್ದತೆ',
      'ಭಾಗವತ, ರಾಮಾಯಣ, ಮಹಾಭಾರತ ಕಥೆಗಳನ್ನು ಬಿಂಬಿಸುವ ಶಿಲಾಫಲಕಗಳು',
      'ಬೃಹತ್ ಏಕಶಿಲಾ ಕಂಬಗಳುಳ್ಳ ನವರಂಗ',
    ],
  },
  {
    id: 'talagunda',
    nameEn: 'Talagunda Pranaveshwara & Royal Pillar',
    nameKn: 'ತಾಳಗುಂದ ಪ್ರಣವೇಶ್ವರ ಮತ್ತು ಕದಂಬ ಸ್ತಂಭ ಶಾಸನ',
    locationEn: 'Shikaripura, Shivamogga District, Karnataka',
    locationKn: 'ಶಿಕಾರಿಪುರ, ಶಿವಮೊಗ್ಗ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    dynastyEn: 'Kadamba Dynasty (Shantivarma / Kakusthavarma)',
    dynastyKn: 'ಕದಂಬ ವಂಶ (ಶಾಂತಿವರ್ಮ / ಕಾಕುಸ್ಥವರ್ಮ)',
    centuryEn: 'c. 450–470 CE (5th Century)',
    centuryKn: 'ಕ್ರಿ.ಶ. ಸುಮಾರು 450–470 (5ನೇ ಶತಮಾನ)',
    styleEn: 'Early Kadamba Stone Epigraphy',
    styleKn: 'ಆರಂಭಿಕ ಕದಂಬ ಶಿಲಾ ವಾಸ್ತುಶಿಲ್ಪ',
    image: talagundaAsset,
    fallbackImage: talagundaAsset,
    photographerEn: 'State Epigraphical Survey of Karnataka',
    photographerKn: 'ಕರ್ನಾಟಕ ಪ್ರಾಕ್ತನ ಮತ್ತು ಶಾಸನ ಇಲಾಖೆ',
    license: 'Open Government Data',
    sourceUrl: 'Internal Epigraphical Archive',
    shortDescEn:
      'The cradle of the Kadamba dynasty and the earliest native empire of Karnataka, featuring the famous box-headed Kadamba pillar inscription composed by poet Kubja.',
    shortDescKn:
      'ಕರ್ನಾಟಕದ ಪ್ರಥಮ ಸ್ಥಳೀಯ ಸಾಮ್ರಾಜ್ಯವಾದ ಕದಂಬರ ಮೂಲಸ್ಥಾನ. ಕವಿ ಕುಬ್ಜ ರಚಿಸಿದ ಪ್ರಸಿದ್ಧ ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ಕದಂಬ ಸ್ತಂಭ ಶಾಸನ ಇಲ್ಲಿದೆ.',
    fullHistoryEn:
      'Talagunda (ancient Sthanakundur) is one of the most historically sacred sites in South Indian history. It houses the ancient Pranaveshwara Shiva temple. In front of the temple stands an 8-sided granite pillar with 34 lines of metric verses describing how the Brahmin scholar Mayurasharma was insulted at Kanchi, took up the sword, established the Kadamba kingdom, and excavated a great reservoir.',
    fullHistoryKn:
      'ಸ್ಥಾನಕುಂದೂರು ಎಂದೇ ಪ್ರಸಿದ್ಧವಾಗಿದ್ದ ತಾಳಗುಂದವು ಕರ್ನಾಟಕದ ಇತಿಹಾಸದ ಉಗಮಸ್ಥಾನ. ಇಲ್ಲಿನ ಪ್ರಣವೇಶ್ವರ ದೇವಾಲಯದ ಮುಂದೆ ನಿಂತಿರುವ ಅಷ್ಟಕೋನ ಗ್ರಾನೈಟ್ ಕಂಬದಲ್ಲಿ ಕವಿ ಕುಬ್ಜನು ಕದಂಬ ಸ್ಥಾಪಕ ಮಯೂರಶರ್ಮನ ಶೌರ್ಯ, ಕಾಂಚಿಯಲ್ಲಿ ನಡೆದ ಘಟನೆ ಮತ್ತು ಬನವಾಸಿಯ ಸಾಮ್ರಾಜ್ಯ ಸ್ಥಾಪನೆಯ ವಿವರಗಳನ್ನು ಕೆತ್ತಿಸಿದ್ದಾನೆ.',
    inscriptionsEn: [
      'Pillar Inscription of King Shantivarma composed by Poet Kubja (c. 455 CE)',
      'Western Chalukya and Rashtrakuta copper plate records of Sthanakundura',
      'Hoysala period renovation stone edicts',
    ],
    inscriptionsKn: [
      'ಕವಿ ಕುಬ್ಜ ರಚಿತ ಶಾಂತಿವರ್ಮನ ತಾಳಗುಂದ ಸ್ತಂಭ ಶಾಸನ (ಕ್ರಿ.ಶ. ಸುಮಾರು 455)',
      'ಸ್ಥಾನಕುಂದೂರಿನ ಪಶ್ಚಿಮ ಚಾಲುಕ್ಯ ಮತ್ತು ರಾಷ್ಟ್ರಕೂಟ ತಾಮ್ರಶಾಸನಗಳು',
      'ಹೊಯ್ಸಳರ ಕಾಲದ ಜೀರ್ಣೋದ್ಧಾರ ಶಿಲಾಶಾಸನಗಳು',
    ],
    architecturalHighlightsEn: [
      'Octagonal Kadamba granite pillar with box-headed epigraphic engraving',
      'Ancient Pranaveshwara Garbhagriha with pre-Chalukyan foundations',
      'Historic stone-stepped Pushkarini tank described in the epigraph',
    ],
    architecturalHighlightsKn: [
      'ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ಲಿಪಿ ಕೆತ್ತಲಾದ ಅಷ್ಟಕೋನ ಗ್ರಾನೈಟ್ ಕಂಬ',
      'ಚಾಲುಕ್ಯ ಪೂರ್ವದ ಅಡಿಪಾಯ ಹೊಂದಿರುವ ಪ್ರಣವೇಶ್ವರ ಗರ್ಭಗುಡಿ',
      'ಶಾಸನದಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾದ ಐತಿಹಾಸಿಕ ಕಲ್ಲಿನ ಪುಷ್ಕರಿಣಿ',
    ],
  },
  {
    id: 'mysore-palace',
    nameEn: 'Mysore Royal Palace (Amba Vilas)',
    nameKn: 'ಮೈಸೂರು ಅರಮನೆ (ಅಂಬಾ ವಿಲಾಸ)',
    locationEn: 'Mysore City, Karnataka',
    locationKn: 'ಮೈಸೂರು ನಗರ, ಕರ್ನಾಟಕ',
    dynastyEn: 'Wodeyar Dynasty (Krishnaraja Wodeyar IV)',
    dynastyKn: 'ಒಡೆಯರ್ ರಾಜವಂಶ (ನಾಲ್ವಡಿ ಕೃಷ್ಣರಾಜ ಒಡೆಯರ್)',
    centuryEn: '1897–1912 CE',
    centuryKn: 'ಕ್ರಿ.ಶ. 1897–1912',
    styleEn: 'Indo-Saracenic & Classical Karnataka',
    styleKn: 'ಇಂಡೋ-ಸಾರ್ಸೆನಿಕ್ ಮತ್ತು ಶಾಸ್ತ್ರೀಯ ಮೈಸೂರು ಶೈಲಿ',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Mysore_Palace_Lighting.jpg/1280px-Mysore_Palace_Lighting.jpg',
    fallbackImage: heroStoneAsset,
    photographerEn: 'Yathin S Krishnappa (Wikimedia Commons)',
    photographerKn: 'ಯತಿನ್ ಎಸ್ ಕೃಷ್ಣಪ್ಪ (ವಿಕಿಪೀಡಿಯಾ ಕಾಮನ್ಸ್)',
    license: 'CC BY-SA 3.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mysore_Palace_Lighting.jpg',
    shortDescEn:
      'The breathtaking official residence of the Wodeyars, designed by Henry Irwin, illuminated by nearly 100,000 bulbs during royal celebrations.',
    shortDescKn:
      'ಒಡೆಯರ್ ರಾಜಮನೆತನದ ಭವ್ಯ ನಿವಾಸ. ಸುಮಾರು ಒಂದು ಲಕ್ಷ ವಿದ್ಯುತ್ ದೀಪಗಳಿಂದ ಕಂಗೊಳಿಸುವ ದಸರಾ ಸಂಭ್ರಮದ ಕೇಂದ್ರಬಿಂದು.',
    fullHistoryEn:
      'Constructed following the fire that destroyed the old wooden palace in 1897, the Amba Vilas Palace is a monumental triumph of Indo-Saracenic architecture blending Hindu, Muslim, Rajput, and Gothic elements. It houses the legendary Golden Throne (Chinnada Simhasana), magnificent Durbar Halls, and paintings by Raja Ravi Varma.',
    fullHistoryKn:
      '1897ರಲ್ಲಿ ಮರದ ಹಳೆಯ ಅರಮನೆ ಅಗ್ನಿದುರಂತಕ್ಕೀಡಾದ ನಂತರ ಬ್ರಿಟಿಷ್ ವಾಸ್ತುಶಿಲ್ಪಿ ಹೆನ್ರಿ ಇರ್ವಿನ್ ಅವರ ಮಾರ್ಗದರ್ಶನದಲ್ಲಿ ನಾಲ್ವಡಿ ಕೃಷ್ಣರಾಜ ಒಡೆಯರ್ ಈ ಭವ್ಯ ಅರಮನೆಯನ್ನು ನಿರ್ಮಿಸಿದರು. ಇಲ್ಲಿನ ರತ್ನಖಚಿತ ಚಿನ್ನದ ಸಿಂಹಾಸನ, ಕಲ್ಯಾಣ ಮಂಟಪದ ಬಣ್ಣದ ಗಾಜಿನ ಛಾವಣಿ ಮತ್ತು ರಾಜಾ ರವಿವರ್ಮರ ತೈಲಚಿತ್ರಗಳು ಜಗತ್ಪ್ರಸಿದ್ಧ.',
    inscriptionsEn: [
      'Royal foundation stone in Halegannada-derived script laid by Maharani Vani Vilasa (1897)',
      'Gombe Mane genealogical scrolls of the Yadu dynasty in Kannada',
      'Royal decree proclamations for the Mysore Dasara celebrations',
    ],
    inscriptionsKn: [
      'ಮಹಾರಾಣಿ ವಾಣಿ ವಿಲಾಸ ಸನ್ನಿಧಾನದಿಂದ ಶಿಲಾನ್ಯಾಸ ಮಾಡಲಾದ ಕನ್ನಡ ಶಾಸನ (1897)',
      'ಗೊಂಬೆ ಮನೆಯಲ್ಲಿರುವ ಯದುವಂಶದ ವಂಶಾವಳಿ ಕನ್ನಡ ದಾಖಲೆಗಳು',
      'ಮೈಸೂರು ದಸರಾ ಮಹೋತ್ಸವದ ರಾಜಾಜ್ಞಾ ಶಾಸನಗಳು',
    ],
    architecturalHighlightsEn: [
      'Octagonal Kalyana Mandapa with stained-glass peacock dome from Glasgow',
      'Massive open Durbar Hall with sculpted mahogany ceilings and gold leaf pillars',
      'Central five-story tower with gilded dome rising 145 feet',
    ],
    architecturalHighlightsKn: [
      'ಗ್ಲ್ಯಾಸ್ಗೋದಿಂದ ತರಿಸಿದ ನವಿಲು ವಿನ್ಯಾಸದ ಬಣ್ಣದ ಗಾಜಿನ ಕಲ್ಯಾಣ ಮಂಟಪ',
      'ಚಿನ್ನದ ಎಲೆಗಳಿಂದ ಅಲಂಕೃತವಾದ ಭವ್ಯ ದರ್ಬಾರ್ ಹಾಲ್ ಮತ್ತು ತೇಗದ ಮೇಲ್ಛಾವಣಿ',
      '145 ಅಡಿ ಎತ್ತರದ ಚಿನ್ನದ ಲೇಪಿತ ಕೇಂದ್ರ ಗೋಪುರ',
    ],
  },
  {
    id: 'shravanabelagola',
    nameEn: 'Shravanabelagola Monolithic Colossus',
    nameKn: 'ಶ್ರವಣಬೆಳಗೊಳ ಗೊಮ್ಮಟೇಶ್ವರ ಬಾಹುಬಲಿ',
    locationEn: 'Channarayapatna, Hassan District, Karnataka',
    locationKn: 'ಹಾಸನ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    dynastyEn: 'Western Ganga Dynasty (Chavundaraya)',
    dynastyKn: 'ಪಶ್ಚಿಮ ಗಂಗ ವಂಶ (ಚಾವುಂಡರಾಯ)',
    centuryEn: '981 CE (10th Century)',
    centuryKn: 'ಕ್ರಿ.ಶ. 981 (10ನೇ ಶತಮಾನ)',
    styleEn: 'Monolithic Granite Scupture & Epigraphy',
    styleKn: 'ಏಕಶಿಲಾ ಗ್ರಾನೈಟ್ ಶಿಲ್ಪ ಮತ್ತು ಶಾಸನ ಕಲೆ',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Gommateshwara_Statue_Shravanabelagola.jpg/1280px-Gommateshwara_Statue_Shravanabelagola.jpg',
    fallbackImage: halmidiAsset,
    photographerEn: 'Bikashrd (Wikimedia Commons)',
    photographerKn: 'ಬಿಕಾಶ್‌ಆರ್.ಡಿ (ವಿಕಿಪೀಡಿಯಾ ಕಾಮನ್ಸ್)',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gommateshwara_Statue_Shravanabelagola.jpg',
    shortDescEn:
      'The 57-foot tall free-standing monolithic statue of Bahubali carved atop Vindhyagiri hill, accompanied by over 800 historical Kannada inscriptions.',
    shortDescKn:
      'ವಿಂಧ್ಯಗಿರಿ ಬೆಟ್ಟದ ಮೇಲೆ ಗ್ರಾನೈಟ್ ಏಕಶಿಲೆಯಲ್ಲಿ ಕೆತ್ತಲಾದ 57 ಅಡಿ ಎತ್ತರದ ಬಾಹುಬಲಿ ಪ್ರತಿಮೆ. 800ಕ್ಕೂ ಹೆಚ್ಚು ಐತಿಹಾಸಿಕ ಕನ್ನಡ ಶಾಸನಗಳ ಸಂಗ್ರಹ.',
    fullHistoryEn:
      'Consecrated in 981 CE by Chavundaraya, military commander and prime minister of Ganga King Rachamalla IV, this colossal statue is the largest free-standing monolithic sculpture in the world. Shravanabelagola is one of the premier centers of Kannada epigraphy, preserving records from Chandragupta Maurya and Acharya Bhadrabahu through Hoysala and Vijayanagara eras.',
    fullHistoryKn:
      'ಗಂಗ ದೊರೆ ನಾಲ್ಕನೇ ರಾಚಮಲ್ಲನ ದಂಡನಾಯಕ ಚಾವುಂಡರಾಯನಿಂದ ಕ್ರಿ.ಶ. 981ರಲ್ಲಿ ವಿಂಧ್ಯಗಿರಿಯ ತುದಿಯಲ್ಲಿ ಪ್ರತಿಷ್ಠಾಪಿಸಲ್ಪಟ್ಟಿತು. ಜಗತ್ತಿನ ಅತಿ ಎತ್ತರದ ಮುಕ್ತ ಏಕಶಿಲಾ ಪ್ರತಿಮೆಯಾಗಿರುವ ಗೊಮ್ಮಟೇಶ್ವರನ ಪಾದದ ಬಳಿ ಕನ್ನಡ, ತಮಿಳು ಮತ್ತು ಮರಾಠಿ ಭಾಷೆಗಳ ಪ್ರಾಚೀನ ಶಾಸನಗಳಿವೆ. ಚಂದ್ರಗಿರಿಯಲ್ಲಿ ಚಂದ್ರಗುಪ್ತ ಮೌರ್ಯ ಮತ್ತು ಭದ್ರಬಾಹು ಮುನಿಗಳ ಐತಿಹಾಸಿಕ ನೆನಪುಗಳಿವೆ.',
    inscriptionsEn: [
      'Foundational bilingual inscription at the feet of the colossus: "ಚಾವುಂಡರಾಯಂ ಮಾಡಿಸಿದಂ" (Chavundaraya caused it to be made)',
      'Chandragiri Tyagada Kamba inscriptions in poetic classical Halegannada',
      'Sallekhana vow memorial inscriptions of Jain ascetics and Kannada poets (Ranna era)',
    ],
    inscriptionsKn: [
      'ಗೊಮ್ಮಟೇಶ್ವರನ ಪಾದದ ಬಳಿ ಇರುವ ಮೂಲ ಶಾಸನ: "ಶ್ರೀ ಚಾವುಂಡರಾಜಂ ಮಾಡಿಸಿದಂ"',
      'ಚಂದ್ರಗಿರಿಯ ತ್ಯಾಗದ ಕಂಬದ ಮೇಲಿನ ಉನ್ನತ ಹಳೆಗನ್ನಡ ಕಾವ್ಯ ಶಾಸನಗಳು',
      'ಸಲ್ಲೇಖನ ವ್ರತ ಆಚರಿಸಿದ ಜೈನ ಮುನಿಗಳು ಹಾಗೂ ಕವಿಗಳ ಸಮಾಧಿ ಶಾಸನಗಳು',
    ],
    architecturalHighlightsEn: [
      '57-foot tall monolithic statue carved from a single granite outcrop',
      '600+ stone steps carved into natural rock climbing Vindhyagiri',
      'Odegal Basadi and Akkana Basadi Hoysala granite shrines',
    ],
    architecturalHighlightsKn: [
      'ಒಂದೇ ಗ್ರಾನೈಟ್ ಬಂಡೆಯಿಂದ ಕೆತ್ತಲಾದ 57 ಅಡಿ ಎತ್ತರದ ಏಕಶಿಲಾ ಮೂರ್ತಿ',
      'ವಿಂಧ್ಯಗಿರಿಯನ್ನು ಏರಲು ಬಂಡೆಯಲ್ಲೇ ಕೆತ್ತಲಾದ 600ಕ್ಕೂ ಹೆಚ್ಚು ಮೆಟ್ಟಿಲುಗಳು',
      'ಒಡೆಗಲ್ ಬಸದಿ ಮತ್ತು ಅಕ್ಕನ ಬಸದಿಯ ಹೊಯ್ಸಳ ಶೈಲಿಯ ಗರ್ಭಗುಡಿಗಳು',
    ],
  },
];

interface MonumentImageProps {
  monument: HeritageMonument;
  imageRecord: HeritageImageRecord;
  language: Language;
  priority?: boolean;
  className?: string;
}

function MonumentImage({
  monument,
  imageRecord,
  language,
  priority = false,
  className = '',
}: MonumentImageProps) {
  const [src, setSrc] = useState(imageRecord.localImagePath);
  const [triedRemote, setTriedRemote] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setSrc(imageRecord.localImagePath);
    setTriedRemote(false);
    setIsLoaded(false);
    setHasError(false);
  }, [imageRecord.id, imageRecord.localImagePath]);

  const handleError = () => {
    if (!triedRemote && imageRecord.remoteImageUrl && src !== imageRecord.remoteImageUrl) {
      setTriedRemote(true);
      setSrc(imageRecord.remoteImageUrl);
      return;
    }
    setHasError(true);
    setIsLoaded(true);
  };

  const posClass =
    imageRecord.objectPosition === 'top'
      ? 'object-top'
      : imageRecord.objectPosition === 'bottom'
      ? 'object-bottom'
      : 'object-center';

  if (hasError) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#EFE3CD] via-[#E8D7B8] to-[#DFC8A0] flex flex-col items-center justify-center p-5 text-center border-b border-[#C49A45]/30">
        <Landmark className="w-8 h-8 text-[#713B36] mb-2 opacity-80" />
        <p className="font-display text-sm font-bold text-[#292821]">
          {language === 'kn' ? monument.nameKn : monument.nameEn}
        </p>
        <p className="text-[11px] text-[#713B36] font-medium mt-0.5">
          {language === 'kn' ? monument.locationKn : monument.locationEn}
        </p>
      </div>
    );
  }

  return (
    <>
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#EFE3CD] via-[#E8D7B8] to-[#EFE3CD] animate-pulse"
        />
      )}
      <img
        src={src}
        alt={`${monument.nameEn} — ${imageRecord.imageDescription}`}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        onLoad={() => setIsLoaded(true)}
        onError={handleError}
        className={`w-full h-full object-cover ${posClass} ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } transition-all duration-700 ease-out ${className}`}
      />
    </>
  );
}

interface HeritageGalleryProps {
  language: Language;
}

export function HeritageGallery({ language }: HeritageGalleryProps) {
  const [selectedMonument, setSelectedMonument] = useState<HeritageMonument | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<'overview' | 'photo' | 'history'>('overview');
  const [showCredits, setShowCredits] = useState(false);
  const [imageMap, setImageMap] = useState<Record<string, HeritageImageRecord>>(HERITAGE_IMAGES);

  const {
    scrollRef,
    activeIndex,
    scrollProgress,
    canScrollLeft,
    canScrollRight,
    isDragging,
    didDragRef,
    scrollByDirection,
    scrollToIndex,
    trackProps,
  } = useSmoothHorizontalScroll({
    itemCount: HERITAGE_MONUMENTS.length,
    stepSize: 384,
  });

  useEffect(() => {
    setActiveModalTab('overview');
  }, [selectedMonument?.id]);

  useEffect(() => {
    let active = true;
    fetch('/api/v1/heritage/images')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload?.byId) return;
        setImageMap((prev) => ({ ...prev, ...payload.byId }));
      })
      .catch(() => {
        // Keep verified local HERITAGE_IMAGES mapping
      });
    return () => {
      active = false;
    };
  }, []);

  const getImageRecord = (monument: HeritageMonument): HeritageImageRecord => {
    return (
      imageMap[monument.id] ||
      HERITAGE_IMAGES[monument.id] || {
        id: monument.id,
        monumentNameEn: monument.nameEn,
        monumentNameKn: monument.nameKn,
        localImagePath: monument.image,
        remoteImageUrl: '',
        sourceName: 'Wikimedia Commons',
        sourcePageUrl: monument.sourceUrl,
        photographer: monument.photographerEn,
        license: monument.license,
        imageDescription: monument.shortDescEn,
        mimeType: 'image/jpeg',
        width: 1280,
        height: 853,
        objectPosition: 'center',
        verified: true,
      }
    );
  };

  const handleScroll = (direction: 'left' | 'right') => {
    scrollByDirection(direction, 384);
  };

  return (
    <section
      id="heritage-destinations-section"
      className="py-24 bg-[#F8F3E8] border-b border-[#C49A45]/30 relative overflow-hidden"
    >
      {/* Decorative Traditional Temple Grid / Sandstone Background with Parallax Depth */}
      <ParallaxLayer
        ariaHidden
        offsetY={56}
        className="absolute inset-0 heritage-atmosphere pointer-events-none opacity-80"
      />
      <ArchitecturalLightRays tone="gold" />
      <GoldenDustField tone="gold" count={10} />
      <FloatingHeritageMotif
        variant="mandala"
        positionClassName="-top-10 -right-10 hidden md:block opacity-70"
        parallaxOffset={72}
      />
      <FloatingHeritageMotif
        variant="glyph"
        glyphText="ಶ್ರೀ"
        positionClassName="bottom-12 left-6 hidden lg:block"
        parallaxOffset={50}
        reverse
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header with Left/Right Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <CinematicReveal variant="slide-left" className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#A95636] uppercase tracking-[0.2em]">
              <Landmark className="w-3.5 h-3.5 text-[#C49A45]" />
              <span>
                {language === 'kn' ? 'ಪ್ರವಾಸಿ ಪರಂಪರೆ ತಾಣಗಳು' : 'Heritage Destinations of Karnataka'}
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#292821]">
              {language === 'kn'
                ? 'ಕರ್ನಾಟಕದ ಕಾಲಾತೀತ ಪರಂಪರೆ ತಾಣಗಳು'
                : "Iconic Temples, Forts & Sacred Landmarks"}
            </h2>

            <GoldRuleDraw className="h-0.5 w-24 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />

            <p className="text-base text-[#594638] leading-relaxed font-medium">
              {language === 'kn'
                ? 'ಕದಂಬ, ಚಾಲುಕ್ಯ, ಹೊಯ್ಸಳ, ಗಂಗ ಮತ್ತು ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯಗಳ ವಿಶ್ವಪ್ರಸಿದ್ಧ ಶಿಲ್ಪಕಲೆ, ದೇವಾಲಯ ಸಂಕೀರ್ಣಗಳು ಮತ್ತು ಶಿಲಾಶಾಸನಗಳ ಸಚಿತ್ರ ಯಾತ್ರೆ.'
                : 'Journey through centuries of monumental temple architecture, rock-cut sanctuaries, and legendary Kannada inscriptions carved across the Deccan plateau.'}
            </p>
          </CinematicReveal>

          {/* Navigation Scroll Buttons & Active Indicator */}
          <CinematicReveal variant="slide-right" delay={0.1} className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-bold tabular-nums text-[#713B36] bg-[#EFE3CD] px-2.5 py-1 rounded-lg border border-[#C49A45]/40">
              {String(activeIndex + 1).padStart(2, '0')} / {String(HERITAGE_MONUMENTS.length).padStart(2, '0')}
            </span>
            <motion.button
              type="button"
              whileHover={canScrollLeft ? { scale: 1.08, x: -2 } : undefined}
              whileTap={canScrollLeft ? { scale: 0.94 } : undefined}
              disabled={!canScrollLeft}
              onClick={() => handleScroll('left')}
              aria-label="Scroll left in monuments gallery"
              className={`p-3 rounded-full border border-[#C49A45]/50 shadow-sm transition-all ${
                canScrollLeft
                  ? 'bg-[#EFE3CD] hover:bg-[#E8D7B8] text-[#713B36] cursor-pointer'
                  : 'bg-[#EFE3CD]/50 text-[#713B36]/40 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={canScrollRight ? { scale: 1.08, x: 2 } : undefined}
              whileTap={canScrollRight ? { scale: 0.94 } : undefined}
              disabled={!canScrollRight}
              onClick={() => handleScroll('right')}
              aria-label="Scroll right in monuments gallery"
              className={`p-3 rounded-full border border-[#C49A45]/50 shadow-sm transition-all ${
                canScrollRight
                  ? 'bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] cursor-pointer'
                  : 'bg-[#713B36]/40 text-[#F8F3E8]/60 cursor-not-allowed'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </CinematicReveal>
        </div>

        {/* Horizontal Scrolling Gallery with Scroll-Linked 3D Perspective Stage */}
        <ScrollDepthStage className="heritage-perspective" scaleEdges={[0.975, 1, 0.985]}>
          <CinematicReveal variant="iris" duration={0.85}>
            <div
              ref={scrollRef}
              {...trackProps}
              className={`flex gap-6 overflow-x-auto pb-6 pt-3 px-1 heritage-horizontal-track heritage-scrollbar select-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {HERITAGE_MONUMENTS.map((monument, idx) => {
                const isActive = activeIndex === idx;
                const imgRecord = getImageRecord(monument);
                return (
                  <Exhibition3DCard
                    key={monument.id}
                    delay={Math.min(idx * 0.06, 0.3)}
                    hoverY={-10}
                    hoverScale={1.02}
                    className={`heritage-shine w-[330px] sm:w-[395px] shrink-0 rounded-2xl bg-[#EFE3CD]/90 border overflow-hidden flex flex-col group ${
                      isActive
                        ? 'border-[#A95636] shadow-[0_18px_38px_-8px_rgba(113,59,54,0.28)] ring-1 ring-[#C49A45]/60'
                        : 'border-[#C49A45]/40 shadow-[0_6px_20px_-4px_rgba(89,70,56,0.12)] hover:shadow-[0_18px_38px_-8px_rgba(113,59,54,0.24)] hover:border-[#A95636]'
                    }`}
                  >
                    {/* Monument Photograph with Crisp Hover Zoom */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#EFE3CD]">
                      <MonumentImage
                        monument={monument}
                        imageRecord={imgRecord}
                        language={language}
                        priority={idx < 3}
                        className="group-hover:scale-108 transition-transform duration-700 ease-out"
                      />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#292821]/75 via-transparent to-black/15 pointer-events-none" />

                {/* Architectural Style Badge */}
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#F8F3E8]/95 border border-[#C49A45]/60 text-[#713B36] shadow-sm">
                    {language === 'kn' ? monument.styleKn : monument.styleEn}
                  </span>
                </div>

                {/* Dynasty & Century on Bottom of Image */}
                <div className="absolute bottom-3 inset-x-3 text-white">
                  <p className="text-[11px] font-semibold text-[#E8D7B8] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#C49A45]" />
                    <span>{language === 'kn' ? monument.centuryKn : monument.centuryEn}</span>
                  </p>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs text-[#A95636] font-semibold">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{language === 'kn' ? monument.locationKn : monument.locationEn}</span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#292821] group-hover:text-[#713B36] transition-colors leading-snug">
                    {language === 'kn' ? monument.nameKn : monument.nameEn}
                  </h3>

                  <p className="text-xs text-[#594638] font-medium leading-relaxed line-clamp-3">
                    {language === 'kn' ? monument.shortDescKn : monument.shortDescEn}
                  </p>
                </div>

                {/* View Details Button */}
                <div className="pt-2 border-t border-[#C49A45]/25 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#713B36]">
                    {language === 'kn' ? monument.dynastyKn.split(' ')[0] : monument.dynastyEn.split(' ')[0]}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      if (!didDragRef.current) setSelectedMonument(monument);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8F3E8] hover:bg-[#713B36] hover:text-[#F8F3E8] border border-[#C49A45]/60 text-[#713B36] text-xs font-bold transition-all shadow-xs"
                  >
                    <span>{language === 'kn' ? 'ವಿವರಗಳನ್ನು ವೀಕ್ಷಿಸಿ' : 'View Details'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
                </Exhibition3DCard>
                );
              })}
            </div>
          </CinematicReveal>
        </ScrollDepthStage>

        {/* Smooth Horizontal Progress Bar + Indicator Dots */}
        <div className="flex flex-col items-center gap-3 pt-2">
          <div className="w-44 h-1 rounded-full bg-[#C49A45]/25 overflow-hidden">
            <div
              style={{ width: `${Math.max(12, scrollProgress * 100)}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636] transition-[width] duration-150 ease-out"
            />
          </div>
          <div className="flex items-center justify-center gap-2">
            {HERITAGE_MONUMENTS.map((monument, idx) => (
              <button
                key={monument.id}
                type="button"
                onClick={() => scrollToIndex(idx)}
                aria-label={`Focus ${monument.nameEn}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeIndex === idx
                    ? 'w-7 bg-[#A95636]'
                    : 'w-2 bg-[#C49A45]/45 hover:bg-[#C49A45]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Image Credits & Attribution Section */}
        <div className="mt-8 rounded-2xl bg-[#EFE3CD]/70 border border-[#C49A45]/35 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowCredits((prev) => !prev)}
            aria-expanded={showCredits}
            className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-[#EFE3CD] transition-colors"
          >
            <div className="flex items-center gap-2.5 text-xs font-bold text-[#713B36]">
              <Camera className="w-4 h-4 text-[#A95636]" />
              <span>
                {language === 'kn'
                  ? 'ಛಾಯಾಚಿತ್ರ ಮೂಲಗಳು, ಸೌಜನ್ಯ ಮತ್ತು ಕ್ರಿಯೇಟಿವ್ ಕಾಮನ್ಸ್ ಪರವಾನಗಿ (Image Credits)'
                  : 'Photographic Credits, Sources & Creative Commons Attribution'}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#713B36] transition-transform duration-200 ${
                showCredits ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {showCredits && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.32, ease: HERITAGE_EASE }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 pt-2 border-t border-[#C49A45]/25 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {HERITAGE_MONUMENTS.map((monument) => {
                    const record = getImageRecord(monument);
                    return (
                      <div
                        key={monument.id}
                        className="p-3 rounded-xl bg-[#F8F3E8]/90 border border-[#C49A45]/25 text-xs flex flex-col justify-between gap-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-[#292821]">
                            {language === 'kn' ? monument.nameKn : monument.nameEn}
                          </span>
                          <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#EFE3CD] border border-[#C49A45]/40 text-[10px] font-bold text-[#713B36]">
                            {record.license}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#594638] flex flex-wrap items-center justify-between gap-2">
                          <span>
                            {record.sourceName} · {record.photographer}
                          </span>
                          <a
                            href={record.sourcePageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#A95636] hover:underline font-semibold"
                          >
                            <span>{language === 'kn' ? 'ಮೂಲ ಪುಟ' : 'Source Page'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Comprehensive Monument Detail Modal */}
      <AnimatePresence>
        {selectedMonument && (() => {
          const modalImageRecord = getImageRecord(selectedMonument);
          return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ duration: 0.25 }}
              className="relative w-[95vw] max-w-6xl h-[92vh] max-h-[92vh] bg-[#F8F3E8] rounded-2xl border-2 border-[#C49A45] shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Modal Top Navigation Header with Tabs */}
              <div className="px-6 py-4 bg-[#EFE3CD] border-b border-[#C49A45]/40 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded text-xs font-bold bg-[#A95636] text-[#F8F3E8]">
                    {language === 'kn' ? selectedMonument.styleKn : selectedMonument.styleEn}
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#292821]">
                    {language === 'kn' ? selectedMonument.nameKn : selectedMonument.nameEn}
                  </h3>
                </div>

                {/* Tabs Navigation with Shared Spring Indicator */}
                <div className="flex items-center gap-1.5 bg-[#F8F3E8] p-1.5 rounded-xl border border-[#C49A45]/40">
                  {(
                    [
                      { id: 'overview' as const, label: language === 'kn' ? 'ಅವಲೋಕನ (Overview)' : 'Overview' },
                      { id: 'photo' as const, label: language === 'kn' ? 'ಚಿತ್ರ ಗ್ಯಾಲರಿ (Photograph)' : 'Photograph' },
                      { id: 'history' as const, label: language === 'kn' ? 'ಐತಿಹಾಸಿಕ ಮಾಹಿತಿ (History)' : 'Historical Information' },
                    ]
                  ).map((tab) => {
                    const isTabActive = activeModalTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveModalTab(tab.id)}
                        className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                          isTabActive
                            ? 'text-[#F8F3E8]'
                            : 'text-[#594638] hover:bg-[#EFE3CD]'
                        }`}
                      >
                        {isTabActive && (
                          <motion.span
                            layoutId="monument-modal-tab"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#713B36] shadow-xs -z-0"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Close Button */}
                <button
                  type="button"
                  onClick={() => setSelectedMonument(null)}
                  aria-label="Close details modal"
                  className="absolute top-4 right-4 p-2.5 rounded-full bg-[#F8F3E8] hover:bg-[#E8D7B8] text-[#292821] shadow-md transition-colors z-20"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body Container */}
              <div className="flex-1 overflow-y-auto bg-[#F8F3E8] text-[#292821] heritage-scrollbar">
                <AnimatePresence mode="wait">
                {/* TAB 1: OVERVIEW */}
                {activeModalTab === 'overview' && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: HERITAGE_EASE }}
                    className="p-6 sm:p-10 space-y-8 max-w-4xl mx-auto"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                      <motion.div
                        initial={{ opacity: 0.4, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.45, ease: HERITAGE_EASE }}
                        className="relative aspect-[16/11] rounded-2xl overflow-hidden border border-[#C49A45]/40 shadow-md bg-[#EFE3CD]"
                      >
                        <MonumentImage
                          monument={selectedMonument}
                          imageRecord={modalImageRecord}
                          language={language}
                          priority
                        />
                      </motion.div>
                      <div className="space-y-4">
                        <span className="text-xs font-bold text-[#A95636] uppercase tracking-wider block">
                          {language === 'kn' ? selectedMonument.locationKn : selectedMonument.locationEn}
                        </span>
                        <h4 className="font-display text-2xl sm:text-3xl font-bold text-[#292821]">
                          {language === 'kn' ? selectedMonument.nameKn : selectedMonument.nameEn}
                        </h4>
                        <p className="text-[17px] text-[#594638] leading-relaxed font-medium">
                          {language === 'kn' ? selectedMonument.shortDescKn : selectedMonument.shortDescEn}
                        </p>
                        <div className="pt-2 flex flex-wrap gap-3 text-xs font-semibold text-[#713B36]">
                          <span className="px-3 py-1.5 rounded-lg bg-[#EFE3CD] border border-[#C49A45]/30">
                            {language === 'kn' ? selectedMonument.dynastyKn : selectedMonument.dynastyEn}
                          </span>
                          <span className="px-3 py-1.5 rounded-lg bg-[#EFE3CD] border border-[#C49A45]/30">
                            {language === 'kn' ? selectedMonument.centuryKn : selectedMonument.centuryEn}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-[#EFE3CD]/70 border border-[#C49A45]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <h5 className="font-display text-lg font-bold text-[#713B36]">
                          {language === 'kn' ? 'ಮುಂದಿನ ಹಂತವನ್ನು ಆಯ್ಕೆಮಾಡಿ' : 'Choose Your Exploration Path'}
                        </h5>
                        <p className="text-sm text-[#594638]">
                          {language === 'kn' ? 'ನಿಜವಾದ ಛಾಯಾಚಿತ್ರವನ್ನು ವೀಕ್ಷಿಸಿ ಅಥವಾ ಸಮಗ್ರ ಇತಿಹಾಸವನ್ನು ಓದಿ.' : 'View the authentic photograph or read the comprehensive scholarly history.'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveModalTab('photo')}
                          className="px-5 py-2.5 rounded-xl bg-[#EFE3CD] hover:bg-[#E8D7B8] border border-[#C49A45]/60 text-[#713B36] text-xs font-bold transition-all shadow-xs"
                        >
                          {language === 'kn' ? 'ಚಿತ್ರ ವೀಕ್ಷಿಸಿ (Photograph)' : 'View Photograph'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveModalTab('history')}
                          className="heritage-shine px-5 py-2.5 rounded-xl bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold transition-all shadow-md"
                        >
                          {language === 'kn' ? 'ಇತಿಹಾಸ ಓದಿ (Historical Info)' : 'Explore Historical Information'}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* TAB 2: PHOTOGRAPH */}
                {activeModalTab === 'photo' && (
                  <motion.div
                    key="photo"
                    initial={{ opacity: 0, scale: 0.98, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -10 }}
                    transition={{ duration: 0.3, ease: HERITAGE_EASE }}
                    className="p-6 sm:p-10 space-y-6 max-w-5xl mx-auto flex flex-col items-center"
                  >
                    <motion.div
                      initial={{ clipPath: 'inset(8% 4% 8% 4% round 16px)', scale: 0.97 }}
                      animate={{ clipPath: 'inset(0% 0% 0% 0% round 16px)', scale: 1 }}
                      transition={{ duration: 0.55, ease: HERITAGE_EASE }}
                      className="w-full max-w-4xl relative aspect-[16/10] rounded-2xl overflow-hidden border-2 border-[#C49A45]/60 shadow-xl bg-[#EFE3CD]"
                    >
                      <MonumentImage
                        monument={selectedMonument}
                        imageRecord={modalImageRecord}
                        language={language}
                        priority
                      />
                    </motion.div>

                    <div className="w-full max-w-4xl p-5 rounded-2xl bg-[#EFE3CD]/80 border border-[#C49A45]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-[#713B36] uppercase tracking-wider">
                          {language === 'kn' ? 'ಛಾಯಾಚಿತ್ರ ವಿವರ & ಪರವಾನಗಿ' : 'Photograph Source & Attribution'}
                        </span>
                        <p className="text-sm text-[#594638] font-medium">
                          {modalImageRecord.photographer} ({modalImageRecord.sourceName}) · <span className="font-bold text-[#A95636]">{modalImageRecord.license}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {modalImageRecord.sourcePageUrl.startsWith('http') && (
                          <a
                            href={modalImageRecord.sourcePageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8F3E8] hover:bg-[#EFE3CD] border border-[#C49A45]/50 text-[#713B36] text-xs font-bold transition-all"
                          >
                            <span>{language === 'kn' ? 'ಮೂಲ ಪುಟ ವೀಕ್ಷಿಸಿ' : 'View Source Page'}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setActiveModalTab('history')}
                          className="px-5 py-2 rounded-xl bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold transition-all shadow-xs"
                        >
                          {language === 'kn' ? 'ಇತಿಹಾಸಕ್ಕೆ ಹಿಂತಿರುಗಿ' : 'Read History'}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* TAB 3: HISTORICAL INFORMATION (ZERO LARGE PHOTOGRAPH, 9 SECTIONS, 17PX TEXT) */}
                {activeModalTab === 'history' && (
                  <motion.div
                    key="history"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: HERITAGE_EASE }}
                    className="p-6 sm:p-12 space-y-10 max-w-4xl mx-auto"
                  >
                    {/* Header title for history view */}
                    <div className="border-b border-[#C49A45]/30 pb-6">
                      <span className="text-xs font-bold text-[#A95636] uppercase tracking-wider">
                        {language === 'kn' ? selectedMonument.dynastyKn : selectedMonument.dynastyEn} · {language === 'kn' ? selectedMonument.centuryKn : selectedMonument.centuryEn}
                      </span>
                      <h4 className="font-display text-3xl sm:text-4xl font-bold text-[#292821] mt-1">
                        {language === 'kn' ? selectedMonument.nameKn : selectedMonument.nameEn}
                      </h4>
                      <p className="text-sm text-[#713B36] font-medium mt-1">
                        {language === 'kn' ? selectedMonument.locationKn : selectedMonument.locationEn}
                      </p>
                    </div>

                    {/* Section 1: Historical Significance and Origins */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Landmark className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '1. ಐತಿಹಾಸಿಕ ಮಹತ್ವ ಮತ್ತು ಉಗಮ' : '1. Historical Significance and Origins'}</span>
                      </h5>
                      <p className="text-[17px] sm:text-lg text-[#594638] leading-relaxed font-normal">
                        {language === 'kn' ? selectedMonument.fullHistoryKn : selectedMonument.fullHistoryEn}
                      </p>
                    </div>

                    {/* Section 2: Architecture and Construction */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '2. ವಾಸ್ತುಶಿಲ್ಪ ಮತ್ತು ನಿರ್ಮಾಣ' : '2. Architecture and Construction'}</span>
                      </h5>
                      <p className="text-[17px] sm:text-lg text-[#594638] leading-relaxed font-normal">
                        {language === 'kn'
                          ? `ಈ ಸ್ಮಾರಕವು ${selectedMonument.styleKn} ಶೈಲಿಯಲ್ಲಿ ನಿರ್ಮಿಸಲ್ಪಟ್ಟಿದ್ದು, ಸ್ಥಳೀಯ ಕಲ್ಲುಗಳು ಮತ್ತು ಅತ್ಯಾಧುನಿಕ ಶಿಲ್ಪಕಲಾ ವಿಧಾನಗಳನ್ನು ಒಳಗೊಂಡಿದೆ.`
                          : `Designed in the classical ${selectedMonument.styleEn} style, this monument exemplifies advanced structural engineering, rock-cut precision, and harmonious proportions.`}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
                        {(language === 'kn' ? selectedMonument.architecturalHighlightsKn : selectedMonument.architecturalHighlightsEn).map((hl, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 text-sm text-[#594638] font-medium">
                            <span className="block text-[#713B36] font-bold mb-1">Feature 0{idx + 1}</span>
                            <span>{hl}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section 3: Kings and Dynasties */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Landmark className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '3. ರಾಜವಂಶಗಳು ಮತ್ತು ಅರಸರು' : '3. Kings and Dynasties'}</span>
                      </h5>
                      <p className="text-[17px] sm:text-lg text-[#594638] leading-relaxed font-normal">
                        {language === 'kn'
                          ? `ಈ ಐತಿಹಾಸಿಕ ತಾಣವನ್ನು ${selectedMonument.dynastyKn} ಅರಸರು ಹಾಗೂ ಅವರ ಪ್ರಮುಖ ದಂಡನಾಯಕರು ಪೋಷಿಸಿದರು.`
                          : `Patronized and expanded under the royal stewardship of the ${selectedMonument.dynastyEn}, serving as a focal point of imperial sovereignty.`}
                      </p>
                    </div>

                    {/* Section 4: Cultural Significance */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '4. ಸಾಂಸ್ಕೃತಿಕ ಮಹತ್ವ' : '4. Cultural Significance'}</span>
                      </h5>
                      <p className="text-[17px] sm:text-lg text-[#594638] leading-relaxed font-normal">
                        {language === 'kn'
                          ? 'ಕರ್ನಾಟಕದ ಪ್ರಾಚೀನ ಸಾಂಸ್ಕೃತಿಕ, ಧಾರ್ಮಿಕ ಮತ್ತು ಸಾಹಿತ್ಯಿಕ ಚಟುವಟಿಕೆಗಳ ಕೇಂದ್ರವಾಗಿ ಪ್ರಮುಖ ಪಾತ್ರ ವಹಿಸಿದೆ.'
                          : 'Stands as an enduring custodian of Deccan classical arts, spiritual devotion, epigraphic poetry, and traditional Karnataka heritage.'}
                      </p>
                    </div>

                    {/* Section 5: Inscriptions and Archaeological Findings */}
                    <div className="p-6 rounded-2xl bg-[#EFE3CD] border border-[#C49A45]/40 space-y-4">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#713B36] flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#A95636]" />
                        <span>{language === 'kn' ? '5. ಶಾಸನಗಳು ಮತ್ತು ಪುರಾತತ್ವ ಆವಿಷ್ಕಾರಗಳು' : '5. Inscriptions and Archaeological Findings'}</span>
                      </h5>
                      <ul className="space-y-3 text-[17px] text-[#594638]">
                        {(language === 'kn' ? selectedMonument.inscriptionsKn : selectedMonument.inscriptionsEn).map((insc, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <span className="text-[#C49A45] font-bold mt-0.5">✦</span>
                            <span className="leading-relaxed">{insc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Section 6: Historical Timeline */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '6. ಐತಿಹಾಸಿಕ ಕಾಲರೇಖೆ' : '6. Historical Timeline'}</span>
                      </h5>
                      <p className="text-[17px] sm:text-lg text-[#594638] leading-relaxed font-medium bg-[#EFE3CD]/50 p-4 rounded-xl border border-[#C49A45]/25">
                        {language === 'kn' ? selectedMonument.centuryKn : selectedMonument.centuryEn} ({selectedMonument.styleEn})
                      </p>
                    </div>

                    {/* Section 7: Interesting Facts */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '7. ಕುತೂಹಲಕಾರಿ ಸಂಗತಿಗಳು' : '7. Interesting Facts'}</span>
                      </h5>
                      <p className="text-[17px] sm:text-lg text-[#594638] leading-relaxed font-normal">
                        {language === 'kn' ? selectedMonument.shortDescKn : selectedMonument.shortDescEn}
                      </p>
                    </div>

                    {/* Section 8: Location and Tourism Information */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '8. ಸ್ಥಳ ಮತ್ತು ಪ್ರವಾಸೋದ್ಯಮ ಮಾಹಿತಿ' : '8. Location and Tourism Information'}</span>
                      </h5>
                      <p className="text-[17px] sm:text-lg text-[#594638] leading-relaxed font-normal">
                        {language === 'kn'
                          ? `${selectedMonument.locationKn} - ಪ್ರವಾಸಿಗರಿಗೆ ವರ್ಷವಿಡೀ ಭೇಟಿ ನೀಡಲು ಲಭ್ಯವಿರುವ ಐತಿಹಾಸಿಕ ತಾಣ.`
                          : `Located in ${selectedMonument.locationEn}. Well-connected by roadway and rail networks; managed under archaeological preservation guidelines.`}
                      </p>
                    </div>

                    {/* Section 9: Photograph Source and References */}
                    <div className="p-5 rounded-xl bg-[#EFE3CD]/70 border border-[#C49A45]/30 space-y-2 text-sm text-[#594638]">
                      <h5 className="font-bold text-[#713B36] uppercase tracking-wider text-xs">
                        {language === 'kn' ? '9. ಛಾಯಾಚಿತ್ರ ಮೂಲ ಮತ್ತು ಆಕರಗಳು' : '9. Photograph Source and References'}
                      </h5>
                      <p className="font-medium">
                        {modalImageRecord.photographer} ({modalImageRecord.sourceName}) — <span className="text-[#A95636] font-bold">{modalImageRecord.license}</span>
                      </p>
                      {modalImageRecord.sourcePageUrl.startsWith('http') && (
                        <a
                          href={modalImageRecord.sourcePageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#A95636] hover:underline font-bold pt-1"
                        >
                          <span>{language === 'kn' ? 'ವಿಕಿಪೀಡಿಯಾ ಮೂಲ ಪುಟವನ್ನು ವೀಕ್ಷಿಸಿ' : 'View Wikimedia Commons Source'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                  </motion.div>
                )}
                </AnimatePresence>
              </div>

              {/* Modal Footer */}
              <div className="p-4 sm:p-5 border-t border-[#C49A45]/30 bg-[#EFE3CD]/90 flex items-center justify-between shrink-0">
                <span className="text-xs font-semibold text-[#594638]">
                  {language === 'kn' ? 'ಪ್ರಾಚೀನ ಕನ್ನಡ - ಐತಿಹಾಸಿಕ ಪರಂಪರೆ' : 'Prachina Kannada — Heritage Explorer'}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedMonument(null)}
                  className="px-6 py-2.5 rounded-xl bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs sm:text-sm font-bold shadow-md transition-colors"
                >
                  {language === 'kn' ? 'ಮುಚ್ಚಿರಿ (Close)' : 'Close Details'}
                </button>
              </div>
            </motion.div>
          </div>
          );
        })()}
      </AnimatePresence>
    </section>
  );
}
