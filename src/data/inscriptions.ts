import type { Inscription } from '../types/inscription';
import heroStoneAsset from '../assets/images/hero_halmidi_stone_1795080555286.jpg';
import heroCinematicAsset from '../assets/images/hero_cinematic_stele_1796216270363.jpg';
import halmidiAsset from '../assets/images/inscription_halmidi_1795080555185.jpg';
import badamiAsset from '../assets/images/inscription_badami_1795080555628.jpg';
import talagundaAsset from '../assets/images/inscription_talagunda_1795080555858.jpg';

export const HERO_STONE_IMAGE = heroStoneAsset;
export const HERO_CINEMATIC_IMAGE = heroCinematicAsset;

export const HISTORICAL_INSCRIPTIONS: Inscription[] = [
  {
    id: 'halmidi-shasana',
    titleEn: 'Halmidi Shasana',
    titleKn: 'ಹಲ್ಮಿಡಿ ಶಾಸನ',
    periodEn: 'c. 450 CE',
    periodKn: 'ಕ್ರಿ.ಶ. ಸುಮಾರು 450',
    periodBucket: '5th-century',
    dynastyEn: 'Kadamba Dynasty (King Kakusthavarma)',
    dynastyKn: 'ಕದಂಬ ವಂಶ (ಕಾಕುಸ್ಥವರ್ಮ)',
    locationEn: 'Halmidi village, Belur Taluk, Hassan District, Karnataka',
    locationKn: 'ಹಲ್ಮಿಡಿ ಗ್ರಾಮ, ಬೇಲೂರು ತಾಲ್ಲೂಕು, ಹಾಸನ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    district: 'Hassan',
    scriptType: 'Kadamba / Purvada Halegannada (ಪೂರ್ವದ ಹಳೆಗನ್ನಡ)',
    imagePath: halmidiAsset,
    galleryImages: [
      {
        src: halmidiAsset,
        captionEn: 'Illustrative archival study of 5th-century Kadamba-Kannada sandstone epigraphy.',
        captionKn: 'ಕ್ರಿ.ಶ. 5ನೇ ಶತಮಾನದ ಕದಂಬ-ಕನ್ನಡ ಶಿಲಾಶಾಸನದ ಸಾಂಕೇತಿಕ ದಾಖಲೆ ಚಿತ್ರ.',
        isIllustrative: true,
      },
      {
        src: heroStoneAsset,
        captionEn: 'Illustrative museum stele lighting study inspired by the Halmidi pillar.',
        captionKn: 'ಹಲ್ಮಿಡಿ ಶಿಲಾಸ್ತಂಭದಿಂದ ಪ್ರೇರಿತವಾದ ಸಾಂಕೇತಿಕ ವಸ್ತುಸಂಗ್ರಹಾಲಯದ ಚಿತ್ರ.',
        isIllustrative: true,
      },
    ],
    imageCaptionEn: 'Illustrative archival study of 5th-century Kadamba-Kannada sandstone epigraphy.',
    imageCaptionKn: 'ಕ್ರಿ.ಶ. 5ನೇ ಶತಮಾನದ ಕದಂಬ-ಕನ್ನಡ ಶಿಲಾಶಾಸನದ ಸಾಂಕೇತಿಕ ದಾಖಲೆ ಚಿತ್ರ.',
    summaryEn:
      'Widely recognized as the oldest known stone inscription written in the Kannada language, recording a royal grant of the villages Palmadi and Mulivalli to Vija Arasa for valor in battle.',
    summaryKn:
      'ಕನ್ನಡ ಭಾಷೆಯಲ್ಲಿ ಲಭ್ಯವಾಗಿರುವ ಅತ್ಯಂತ ಪ್ರಾಚೀನ ಶಿಲಾಶಾಸನವೆಂದು ಪ್ರಸಿದ್ಧವಾಗಿದೆ. ಯುದ್ಧದಲ್ಲಿ ಶೌರ್ಯ ತೋರಿದ ವಿಜ ಅರಸನಿಗೆ ಪಲ್ಮಡಿ ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ದಾನ ನೀಡಿದ ವಿವರವನ್ನು ಇದು ಒಳಗೊಂಡಿದೆ.',
    historicalBackgroundEn:
      'Discovered in 1936 by Dr. M. H. Krishna, Director of Archaeology in the Mysore State, the Halmidi inscription is carved on a sandstone pillar in 16 lines. Written in early Kadamba script using Purvada Halegannada (Pre-Old Kannada) with Sanskrit invocatory verses at the opening, it documents a land grant issued during the reign of Kadamba ruler Kakusthavarma.',
    historicalBackgroundKn:
      '1936ರಲ್ಲಿ ಮೈಸೂರು ಪ್ರಾಚ್ಯವಸ್ತು ಇಲಾಖೆಯ ನಿರ್ದೇಶಕರಾಗಿದ್ದ ಡಾ. ಎಂ. ಎಚ್. ಕೃಷ್ಣ ಅವರಿಂದ ಪತ್ತೆಯಾದ ಹಲ್ಮಿಡಿ ಶಾಸನವು ಮರಳುಗಲ್ಲಿನ ಕಂಬದ ಮೇಲೆ 16 ಸಾಲುಗಳಲ್ಲಿ ಕೆತ್ತಲ್ಪಟ್ಟಿದೆ. ಆರಂಭದಲ್ಲಿ ಸಂಸ್ಕೃತ ಮಂಗಳಶ್ಲೋಕವಿದ್ದು, ನಂತರ ಪೂರ್ವದ ಹಳೆಗನ್ನಡದಲ್ಲಿ ಕದಂಬ ದೊರೆ ಕಾಕುಸ್ಥವರ್ಮನ ಕಾಲದ ದಾನದ ವಿವರಗಳನ್ನು ದಾಖಲಿಸುತ್ತದೆ.',
    verifiedOriginalText: `ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಙ್ಗ ಶಾರ್ಙ್ಗವ್ಯಾನತಿರಚ್ಯುತಃ |
ದಾನವಕ್ಷೋಭಿಣೋ ಯಸ್ಯ ಭುಜೌ ಭುಜಗಶಾಯಿನಃ ||
ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್ ತ್ಯಾಗಸಮ್ಪನ್ನನ್
ಕಲಭೋಱನಾ ಅರಿ ಕಕುಸ್ಥಭಟ್ಟೋರನ್
...
ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್`,
    verifiedModernKannada: `ಶ್ರೀಯನ್ನು ಆಲಿಂಗಿಸಿರುವ, ಶಾರ್ಙ್ಗ ಧನುಸ್ಸನ್ನು ಹಿಡಿದಿರುವ, ಶೇಷಶಾಯಿಯಾದ ಅಚ್ಯುತನಿಗೆ (ವಿಷ್ಣುವಿಗೆ) ಜಯವಾಗಲಿ.
ಶ್ರೀಮಂತನೂ, ತ್ಯಾಗಸಂಪನ್ನನೂ, ಕಲಭೋಱರ ಶತ್ರುವೂ ಆದ ಕದಂಬ ದೊರೆ ಕಾಕುಸ್ಥಭಟ್ಟೋರನ ಆಳ್ವಿಕೆಯಲ್ಲಿ...
ಯುದ್ಧದಲ್ಲಿ ಶೌರ್ಯ ತೋರಿದ ವಿಜ ಅರಸನಿಗೆ ಪಲ್ಮಡಿ (ಹಲ್ಮಿಡಿ) ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ದಾನವಾಗಿ ನೀಡಿದರು.`,
    scholarlyNoteEn:
      'Verified opening and concluding excerpts based on the Mysore Archaeological Report (1936) and Epigraphia Carnatica. Photographs shown are illustrative heritage studies.',
    scholarlyNoteKn:
      'ಮೈಸೂರು ಪ್ರಾಚ್ಯವಸ್ತು ವರದಿ (1936) ಮತ್ತು ಎಪಿಗ್ರಾಫಿಯಾ ಕರ್ನಾಟಿಕಾ ಆಧಾರಿತ ದೃಢೀಕೃತ ಭಾಗಗಳು. ತೋರಿಸಿರುವ ಚಿತ್ರಗಳು ಸಾಂಕೇತಿಕ ಅಧ್ಯಯನ ಚಿತ್ರಗಳಾಗಿವೆ.',
    sources: [
      'Annual Report of the Mysore Archaeological Department (1936), Dr. M. H. Krishna',
      'Epigraphia Carnatica, Revised Series, Vol. IX (Hassan District)',
    ],
    keyTerms: [
      {
        ancient: 'ಕೊಟ್ಟಾರ್',
        modern: 'ಕೊಟ್ಟರು',
        meaningEn: 'Gave / granted (honorific plural)',
        meaningKn: 'ನೀಡಿದರು / ದಾನ ಮಾಡಿದರು (ಗೌರವ ಬಹುವಚನ)',
      },
      {
        ancient: 'ಪಲ್ಮಡಿ',
        modern: 'ಹಲ್ಮಿಡಿ',
        meaningEn: 'Ancient name of Halmidi village (p -> h sound shift)',
        meaningKn: 'ಹಲ್ಮಿಡಿ ಗ್ರಾಮದ ಪ್ರಾಚೀನ ಹೆಸರು (ಪ-ಕಾರ ಹ-ಕಾರವಾಗಿ ಬದಲಾಗಿದೆ)',
      },
      {
        ancient: 'ಭಟ್ಟೋರನ್',
        modern: 'ಭಟ್ಟಾರಕ / ದೊರೆ',
        meaningEn: 'Venerable lord or sovereign',
        meaningKn: 'ಪೂಜ್ಯ ದೊರೆ / ಅರಸ',
      },
    ],
  },
  {
    id: 'kappe-arabhatta',
    titleEn: 'Kappe Arabhatta Inscription',
    titleKn: 'ಕಪ್ಪೆ ಅರಭಟ್ಟನ ಶಾಸನ',
    periodEn: 'c. 700 CE',
    periodKn: 'ಕ್ರಿ.ಶ. ಸುಮಾರು 700',
    periodBucket: '7th-8th-century',
    dynastyEn: 'Badami Chalukya Era',
    dynastyKn: 'ಬಾದಾಮಿ ಚಾಲುಕ್ಯರ ಕಾಲ',
    locationEn: 'Badami, Bagalkot District, Karnataka',
    locationKn: 'ಬಾದಾಮಿ, ಬಾಗಲಕೋಟೆ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    district: 'Bagalkot',
    scriptType: 'Halegannada (ಹಳೆಗನ್ನಡ) — Tripadi Meter',
    imagePath: badamiAsset,
    galleryImages: [
      {
        src: badamiAsset,
        captionEn: 'Illustrative archival view of sandstone cliff epigraphy in the Badami region.',
        captionKn: 'ಬಾದಾಮಿ ಪ್ರದೇಶದ ಕೆಂಪು ಮರಳುಗಲ್ಲಿನ ಬಂಡೆ ಶಾಸನದ ಸಾಂಕೇತಿಕ ಚಿತ್ರ.',
        isIllustrative: true,
      },
    ],
    imageCaptionEn: 'Illustrative archival view of sandstone cliff epigraphy in the Badami region.',
    imageCaptionKn: 'ಬಾದಾಮಿ ಪ್ರದೇಶದ ಕೆಂಪು ಮರಳುಗಲ್ಲಿನ ಬಂಡೆ ಶಾಸನದ ಸಾಂಕೇತಿಕ ಚಿತ್ರ.',
    summaryEn:
      'Contains the earliest known poetic composition in the Kannada Tripadi (three-line) meter, praising the noble character and fearless justice of the warrior Kappe Arabhatta.',
    summaryKn:
      'ಕನ್ನಡದ ಅತ್ಯಂತ ಪ್ರಾಚೀನ ತ್ರಿಪದಿ ಛಂದಸ್ಸಿನ ಪದ್ಯವನ್ನು ಒಳಗೊಂಡಿರುವ ಶಾಸನ. ಕಪ್ಪೆ ಅರಭಟ್ಟ ಎಂಬ ವೀರನ ಸಜ್ಜನಿಕೆ ಮತ್ತು ದುಷ್ಟರನ್ನು ದಂಡಿಸುವ ಶೌರ್ಯವನ್ನು ಇದು ವರ್ಣಿಸುತ್ತದೆ.',
    historicalBackgroundEn:
      'Engraved on a cliff near Badami, this celebrated inscription bridges epigraphy and Kannada literary history. Its famous Tripadi stanza illustrates the early maturity of indigenous Kannada poetic meter long before the Kavirajamarga.',
    historicalBackgroundKn:
      'ಬಾದಾಮಿಯ ಬಂಡೆಯ ಮೇಲೆ ಕೆತ್ತಲಾದ ಈ ಶಾಸನವು ಕನ್ನಡ ಶಾಸನ ಸಾಹಿತ್ಯ ಮತ್ತು ಕಾವ್ಯ ಪರಂಪರೆಯ ಮಹತ್ವದ ಕೊಂಡಿಯಾಗಿದೆ. ಕವಿರಾಜಮಾರ್ಗಕ್ಕೂ ಮೊದಲೇ ಕನ್ನಡದ ದೇಸಿ ತ್ರಿಪದಿ ಛಂದಸ್ಸು ಎಷ್ಟು ಸಮೃದ್ಧವಾಗಿತ್ತು ಎಂಬುದಕ್ಕೆ ಇದು ಸಾಕ್ಷಿಯಾಗಿದೆ.',
    verifiedOriginalText: `ಸಾಧುಗೆ ಸಾಧು ಮಾಧುರ್ಯಂಗೆ ಮಾಧುರ್ಯಂ
ಬಾಧಿಪ್ಪ ಕಲಿಗೆ ಕಲಿಯುಗ ವಿಪರೀತನ್
ಮಾಧವನೀತನ್ ಪೆಱನಲ್ಲ`,
    verifiedModernKannada: `ಸಜ್ಜನರಿಗೆ ಸಜ್ಜನನಾಗಿಯೂ, ಮೃದು ಸ್ವಭಾವದವರಿಗೆ ಮಾಧುರ್ಯದಿಂದಲೂ ನಡೆದುಕೊಳ್ಳುವವನು;
ತೊಂದರೆ ಕೊಡುವ ದುಷ್ಟರಿಗೆ ಕಲಿಯುಗದ ವಿಪರೀತನಂತೆ (ಕಠಿಣ ಶಿಕ್ಷಕನಂತೆ) ಇರುವವನು;
ಈತನು ಸಾಕ್ಷಾತ್ ಮಾಧವನೇ (ವಿಷ್ಣುವೇ) ಹೊರತು ಬೇರೆಯವನಲ್ಲ.`,
    scholarlyNoteEn:
      'This Tripadi stanza is one of the most widely verified and taught verses in Kannada epigraphy.',
    scholarlyNoteKn:
      'ಕನ್ನಡ ಶಾಸನಶಾಸ್ತ್ರ ಮತ್ತು ಸಾಹಿತ್ಯ ಚರಿತ್ರೆಯಲ್ಲಿ ಅತ್ಯಂತ ಪ್ರಸಿದ್ಧ ಹಾಗೂ ದೃಢೀಕೃತವಾದ ತ್ರಿಪದಿ ಪದ್ಯವಿದು.',
    sources: [
      'Indian Antiquary, Vol. X (1881), J. F. Fleet',
      'Karnataka Shasana Sahitya, Kannada Sahitya Parishat',
    ],
    keyTerms: [
      {
        ancient: 'ಬಾಧಿಪ್ಪ',
        modern: 'ತೊಂದರೆ ಕೊಡುವ',
        meaningEn: 'One who troubles or torments',
        meaningKn: 'ತೊಂದರೆ ನೀಡುವ / ಪೀಡಿಸುವ',
      },
      {
        ancient: 'ಪೆಱನಲ್ಲ',
        modern: 'ಬೇರೆಯವನಲ್ಲ',
        meaningEn: 'Is none other (than)',
        meaningKn: 'ಬೇರೆಯವನಲ್ಲ (ಱ - ಶಕಟರೇಫ ಬಳಕೆ)',
      },
    ],
  },
  {
    id: 'badami-cliff-543',
    titleEn: 'Badami Cliff Inscription of Pulakeshin I',
    titleKn: 'ಪುಲಕೇಶಿ I ರ ಬಾದಾಮಿ ಬಂಡೆ ಶಾಸನ',
    periodEn: '543 CE (Shaka 465)',
    periodKn: 'ಕ್ರಿ.ಶ. 543 (ಶಕ 465)',
    periodBucket: '6th-century',
    dynastyEn: 'Early Chalukyas of Vatapi',
    dynastyKn: 'ವಾತಾಪಿ (ಬಾದಾಮಿ) ಚಾಲುಕ್ಯರು',
    locationEn: 'Badami Fort Hill, Bagalkot District, Karnataka',
    locationKn: 'ಬಾದಾಮಿ ಕೋಟೆ ಬೆಟ್ಟ, ಬಾಗಲಕೋಟೆ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    district: 'Bagalkot',
    scriptType: 'Early Chalukya-Kannada Script (Sanskrit text)',
    imagePath: badamiAsset,
    galleryImages: [
      {
        src: badamiAsset,
        captionEn: 'Illustrative study of Badami sandstone cliff carving.',
        captionKn: 'ಬಾದಾಮಿ ಮರಳುಗಲ್ಲಿನ ಶಾಸನದ ಸಾಂಕೇತಿಕ ಅಧ್ಯಯನ ಚಿತ್ರ.',
        isIllustrative: true,
      },
    ],
    imageCaptionEn: 'Illustrative study of Badami sandstone cliff carving.',
    imageCaptionKn: 'ಬಾದಾಮಿ ಮರಳುಗಲ್ಲಿನ ಶಾಸನದ ಸಾಂಕೇತಿಕ ಅಧ್ಯಯನ ಚಿತ್ರ.',
    summaryEn:
      'The earliest dated inscription of the Badami Chalukyas, recording the fortification of Vatapi (Badami) by Pulakeshin I in Shaka 465 (543 CE).',
    summaryKn:
      'ಬಾದಾಮಿ ಚಾಲುಕ್ಯರ ಅತ್ಯಂತ ಪ್ರಾಚೀನ ತೇದಿಯುಳ್ಳ ಶಾಸನ. ಶಕ 465 (ಕ್ರಿ.ಶ. 543) ರಲ್ಲಿ ಒಂದನೇ ಪುಲಕೇಶಿಯು ವಾತಾಪಿ (ಬಾದಾಮಿ) ದುರ್ಗವನ್ನು ನಿರ್ಮಿಸಿದ ದಾಖಲೆಯನ್ನು ಒಳಗೊಂಡಿದೆ.',
    historicalBackgroundEn:
      'Although composed in Sanskrit, this inscription is written in the early Kannada-Telugu (Chalukyan) script and is crucial for dating the paleographic evolution of Kannada letters in the 6th century CE.',
    historicalBackgroundKn:
      'ಈ ಶಾಸನದ ಭಾಷೆ ಸಂಸ್ಕೃತವಾಗಿದ್ದರೂ, ಇದನ್ನು ಕ್ರಿ.ಶ. 6ನೇ ಶತಮಾನದ ಪ್ರಾಚೀನ ಕನ್ನಡ ಲಿಪಿಯಲ್ಲಿ ಕೆತ್ತಲಾಗಿದೆ. ಕನ್ನಡ ಲಿಪಿಯ ಕಾಲಾನುಕ್ರಮ ಬೆಳವಣಿಗೆಯನ್ನು ಗುರುತಿಸಲು ಇದು ಅತ್ಯಂತ ಮಹತ್ವದ ಆಧಾರವಾಗಿದೆ.',
    scholarlyNoteEn:
      'Full critical Sanskrit text and paleographic plates are published in Epigraphia Indica, Vol. XXVII.',
    scholarlyNoteKn:
      'ಈ ಶಾಸನದ ಸಂಪೂರ್ಣ ಪಾಠ ಮತ್ತು ಲಿಪಿ ವಿಶ್ಲೇಷಣೆಯು ಎಪಿಗ್ರಾಫಿಯಾ ಇಂಡಿಕಾ (ಸಂಪುಟ 27) ದಲ್ಲಿ ಪ್ರಕಟವಾಗಿದೆ.',
    sources: ['Epigraphia Indica, Vol. XXVII, pp. 4–9 (R. S. Panchamukhi)'],
    keyTerms: [
      {
        ancient: 'ವಾತಾಪಿ',
        modern: 'ಬಾದಾಮಿ',
        meaningEn: 'Ancient capital of the Early Chalukyas',
        meaningKn: 'ಬಾದಾಮಿ ಚಾಲುಕ್ಯರ ಪ್ರಾಚೀನ ರಾಜಧಾನಿ',
      },
      {
        ancient: 'ಶಕ ವರ್ಷ',
        modern: 'ಶಾಲಿವಾಹನ ಶಕ',
        meaningEn: 'Shaka era calendar used in South Indian epigraphy',
        meaningKn: 'ದಕ್ಷಿಣ ಭಾರತದ ಶಾಸನಗಳಲ್ಲಿ ಬಳಸಲಾದ ಕಾಲಗಣನೆ',
      },
    ],
  },
  {
    id: 'talagunda-pillar',
    titleEn: 'Talagunda Pillar Inscription',
    titleKn: 'ತಾಳಗುಂದ ಸ್ತಂಭ ಶಾಸನ',
    periodEn: 'c. 455–470 CE',
    periodKn: 'ಕ್ರಿ.ಶ. ಸುಮಾರು 455–470',
    periodBucket: '5th-century',
    dynastyEn: 'Kadamba Dynasty (Shantivarma)',
    dynastyKn: 'ಕದಂಬ ವಂಶ (ಶಾಂತಿವರ್ಮ)',
    locationEn: 'Talagunda, Shikaripura Taluk, Shivamogga District, Karnataka',
    locationKn: 'ತಾಳಗುಂದ, ಶಿಕಾರಿಪುರ ತಾಲ್ಲೂಕು, ಶಿವಮೊಗ್ಗ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    district: 'Shivamogga',
    scriptType: 'Box-headed Kadamba Script',
    imagePath: talagundaAsset,
    galleryImages: [
      {
        src: talagundaAsset,
        captionEn: 'Illustrative archival view of a Kadamba-era granite temple pillar inscription.',
        captionKn: 'ಕದಂಬರ ಕಾಲದ ದೇವಾಲಯದ ಸ್ತಂಭ ಶಾಸನದ ಸಾಂಕೇತಿಕ ಚಿತ್ರ.',
        isIllustrative: true,
      },
    ],
    imageCaptionEn: 'Illustrative archival view of a Kadamba-era granite temple pillar inscription.',
    imageCaptionKn: 'ಕದಂಬರ ಕಾಲದ ದೇವಾಲಯದ ಸ್ತಂಭ ಶಾಸನದ ಸಾಂಕೇತಿಕ ಚಿತ್ರ.',
    summaryEn:
      'Composed by poet Kubja in Sanskrit using the box-headed Kadamba script, chronicling the origin of the Kadamba dynasty and founder Mayurasharma.',
    summaryKn:
      'ಕವಿ ಕುಬ್ಜನಿಂದ ರಚಿತವಾದ ಈ ಶಾಸನವು ಕದಂಬ ವಂಶದ ಮೂಲಪುರುಷ ಮಯೂರಶರ್ಮನ ಇತಿಹಾಸ ಮತ್ತು ಪ್ರಣವೇಶ್ವರ ದೇವಾಲಯದ ತಟಾಕ ನಿರ್ಮಾಣವನ್ನು ದಾಖಲಿಸುತ್ತದೆ.',
    historicalBackgroundEn:
      'Standing before the Pranaveshwara temple at Talagunda, this pillar inscription is a foundational historical source for early Karnataka history. Its box-headed Kadamba script is closely related to the script seen in early Kannada inscriptions of the same century.',
    historicalBackgroundKn:
      'ತಾಳಗುಂದದ ಪ್ರಣವೇಶ್ವರ ದೇವಾಲಯದ ಮುಂದೆ ನಿಂತಿರುವ ಈ ಕಂಬದ ಶಾಸನವು ಪ್ರಾಚೀನ ಕರ್ನಾಟಕದ ಇತಿಹಾಸಕ್ಕೆ ಅಮೂಲ್ಯ ಆಧಾರವಾಗಿದೆ. ಇದರ ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ಕದಂಬ ಲಿಪಿಯು ಅದೇ ಶತಮಾನದ ಪ್ರಾಚೀನ ಕನ್ನಡ ಲಿಪಿಯೊಂದಿಗೆ ನಿಕಟ ಸಂಬಂಧ ಹೊಂದಿದೆ.',
    scholarlyNoteEn:
      'Published in Epigraphia Carnatica (Vol. VII) and Epigraphia Indica (Vol. VIII).',
    scholarlyNoteKn:
      'ಎಪಿಗ್ರಾಫಿಯಾ ಕರ್ನಾಟಿಕಾ (ಸಂಪುಟ 7) ಮತ್ತು ಎಪಿಗ್ರಾಫಿಯಾ ಇಂಡಿಕಾ (ಸಂಪುಟ 8) ದಲ್ಲಿ ಸಂಪೂರ್ಣ ಪಾಠ ಲಭ್ಯವಿದೆ.',
    sources: [
      'Epigraphia Carnatica, Vol. VII (Shimoga District)',
      'Epigraphia Indica, Vol. VIII, pp. 24–36 (F. Kielhorn)',
    ],
    keyTerms: [
      {
        ancient: 'ಸ್ತಂಭ ಶಾಸನ',
        modern: 'ಕಂಬದ ಶಾಸನ',
        meaningEn: 'Pillar inscription',
        meaningKn: 'ಕಲ್ಲಿನ ಕಂಬದ ಮೇಲೆ ಕೆತ್ತಿದ ಶಾಸನ',
      },
      {
        ancient: 'ಕದಂಬ ಲಿಪಿ',
        modern: 'ಪ್ರಾಚೀನ ಕನ್ನಡ ಲಿಪಿಯ ಮೂಲ',
        meaningEn: 'Early script precursor to Kannada and Telugu scripts',
        meaningKn: 'ಕನ್ನಡ ಮತ್ತು ತೆಲುಗು ಲಿಪಿಗಳ ಬೆಳವಣಿಗೆಗೆ ಮೂಲವಾದ ಪ್ರಾಚೀನ ಲಿಪಿ',
      },
    ],
  },
  {
    id: 'atakur-inscription',
    titleEn: 'Atakur Hero-Stone Inscription',
    titleKn: 'ಅತಕೂರು ವೀರಗಲ್ಲು ಶಾಸನ',
    periodEn: 'c. 949–950 CE',
    periodKn: 'ಕ್ರಿ.ಶ. 949–950',
    periodBucket: '9th-10th-century',
    dynastyEn: 'Rashtrakuta Empire (Krishna III & Ganga Butuga II)',
    dynastyKn: 'ರಾಷ್ಟ್ರಕೂಟ ಸಾಮ್ರಾಜ್ಯ (ಮೂರನೇ ಕೃಷ್ಣ ಮತ್ತು ಗಂಗ ಬೂತುಗ II)',
    locationEn: 'Atakur, Maddur Taluk, Mandya District, Karnataka',
    locationKn: 'ಅತಕೂರು, ಮದ್ದೂರು ತಾಲ್ಲೂಕು, ಮಂಡ್ಯ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    district: 'Mandya',
    scriptType: 'Classical Old Kannada (Halegannada · ಹಳೆಗನ್ನಡ)',
    imagePath: heroCinematicAsset,
    galleryImages: [
      {
        src: heroCinematicAsset,
        captionEn: 'Illustrative museum study of a 10th-century Kannada viragal (hero-stone) stele.',
        captionKn: 'ಕ್ರಿ.ಶ. 10ನೇ ಶತಮಾನದ ಕನ್ನಡ ವೀರಗಲ್ಲು ಶಾಸನದ ಸಾಂಕೇತಿಕ ವಸ್ತುಸಂಗ್ರಹಾಲಯದ ಚಿತ್ರ.',
        isIllustrative: true,
      },
    ],
    imageCaptionEn: 'Illustrative museum study of a 10th-century Kannada viragal (hero-stone) stele.',
    imageCaptionKn: 'ಕ್ರಿ.ಶ. 10ನೇ ಶತಮಾನದ ಕನ್ನಡ ವೀರಗಲ್ಲು ಶಾಸನದ ಸಾಂಕೇತಿಕ ವಸ್ತುಸಂಗ್ರಹಾಲಯದ ಚಿತ್ರ.',
    summaryEn:
      'A celebrated Rashtrakuta-Ganga Old Kannada inscription commemorating the Battle of Takkolam (949 CE) and honoring the faithful hunting hound Kali that slew a wild boar.',
    summaryKn:
      'ಕ್ರಿ.ಶ. 949ರ ತಕ್ಕೋಳಂ ಯುದ್ಧದ ವಿಜಯ ಮತ್ತು ಕಾಡುಹಂದಿಯೊಂದಿಗೆ ಹೋರಾಡಿ ಪ್ರಾಣತ್ಯಾಗ ಮಾಡಿದ "ಕಾಲಿ" ಎಂಬ ಸ್ವಾಮಿನಿಷ್ಠ ನಾಯಿಯ ಶೌರ್ಯವನ್ನು ದಾಖಲಿಸುವ ಪ್ರಸಿದ್ಧ ರಾಷ್ಟ್ರಕೂಟ ಶಾಸನ.',
    historicalBackgroundEn:
      'Discovered at Atakur in Mandya District and later preserved in the Government Museum, Bengaluru, this inscription records how Western Ganga ruler Butuga II assisted Rashtrakuta emperor Krishna III in defeating Chola prince Rajaditya at Takkolam, and uniquely memorializes the brave dog Kali with a land grant for worship.',
    historicalBackgroundKn:
      'ಮಂಡ್ಯ ಜಿಲ್ಲೆಯ ಅತಕೂರಿನಲ್ಲಿ ಪತ್ತೆಯಾಗಿ ಬೆಂಗಳೂರಿನ ಸರ್ಕಾರಿ ವಸ್ತುಸಂಗ್ರಹಾಲಯದಲ್ಲಿ ಸಂರಕ್ಷಿಸಲ್ಪಟ್ಟಿರುವ ಈ ಶಾಸನವು ತಕ್ಕೋಳಂ ಯುದ್ಧದಲ್ಲಿ ರಾಷ್ಟ್ರಕೂಟ ಚಕ್ರವರ್ತಿ ಮೂರನೇ ಕೃಷ್ಣನಿಗೆ ಗಂಗ ಬೂತುಗನು ನೀಡಿದ ನೆರವನ್ನು ಹಾಗೂ ಕಾಡುಹಂದಿಯನ್ನು ಕೊಂದು ಮಡಿದ ಕಾಲಿ ಎಂಬ ಶ್ವಾನದ ಸ್ಮರಣಾರ್ಥ ನೀಡಿದ ದತ್ತಿಯನ್ನು ವರ್ಣಿಸುತ್ತದೆ.',
    verifiedOriginalText: `ಸ್ವಸ್ತಿ ಶ್ರೀಮತ್ಕನ್ನರದೇವಂ ಪೃಥುವೀವಲ್ಲಭ ಮಹಾರಾಜಾಧಿರಾಜ ಪರಮೇಶ್ವರ
ತಕ್ಕೋಳದ ಕಾಳಗದೊಳ್ ರಾಜಾದಿತ್ಯನಂ ಕೊಂದು
ಕಾಲಿ ಎಂಬ ನಾಯಿ ಪಂದಿಯಂ ಕೊಂದು ಸತ್ತುದು`,
    verifiedModernKannada: `ಶ್ರೀಮಂತನಾದ ಪೃಥ್ವೀವಲ್ಲಭ ಮಹಾರಾಜಾಧಿರಾಜ ಪರಮೇಶ್ವರ ಕನ್ನರದೇವನ (ಮೂರನೇ ಕೃಷ್ಣನ) ಕಾಲದಲ್ಲಿ,
ತಕ್ಕೋಳದ ಯುದ್ಧದಲ್ಲಿ ಚೋಳ ರಾಜಾದಿತ್ಯನನ್ನು ಸಂಹರಿಸಲಾಯಿತು.
ಕಾಲಿ ಎಂಬ ವೀರ ನಾಯಿಯು ಕಾಡುಹಂದಿಯೊಂದಿಗೆ ಕಾದಾಡಿ ಅದನ್ನು ಕೊಂದು ತಾನೂ ಪ್ರಾಣತ್ಯಾಗ ಮಾಡಿತು.`,
    scholarlyNoteEn:
      'Critical text and English translation published by J. F. Fleet in Epigraphia Indica, Vol. VI, pp. 50–57.',
    scholarlyNoteKn:
      'ಜೆ. ಎಫ್. ಫ್ಲೀಟ್ ಸಂಪಾದಿತ ಎಪಿಗ್ರಾಫಿಯಾ ಇಂಡಿಕಾ (ಸಂಪುಟ 6, ಪುಟ 50–57) ದಲ್ಲಿ ದೃಢೀಕೃತ ಪಾಠ ಪ್ರಕಟವಾಗಿದೆ.',
    sources: [
      'Epigraphia Indica, Vol. VI (1900–01), pp. 50–57 (J. F. Fleet)',
      'Epigraphia Carnatica, Vol. III (Mandya District)',
    ],
    keyTerms: [
      {
        ancient: 'ಕಾಳಗದೊಳ್',
        modern: 'ಯುದ್ಧದಲ್ಲಿ',
        meaningEn: 'In the battle (Halegannada locative "-oḷ")',
        meaningKn: 'ಯುದ್ಧದಲ್ಲಿ / ರಣರಂಗದಲ್ಲಿ ("-ಒಳ್" ಸಪ್ತಮೀ ವಿಭಕ್ತಿ)',
      },
      {
        ancient: 'ಪಂದಿಯಂ',
        modern: 'ಹಂದಿಯನ್ನು',
        meaningEn: 'The wild boar (showing archaic initial p- before shifting to h-)',
        meaningKn: 'ಕಾಡುಹಂದಿಯನ್ನು ("ಪಂದಿ" ಮುಂದೆ "ಹಂದಿ" ಆಯಿತು)',
      },
      {
        ancient: 'ಕನ್ನರದೇವಂ',
        modern: 'ಕೃಷ್ಣದೇವ (ಮೂರನೇ ಕೃಷ್ಣ)',
        meaningEn: 'Rashtrakuta Emperor Krishna III',
        meaningKn: 'ರಾಷ್ಟ್ರಕೂಟ ಚಕ್ರವರ್ತಿ ಮೂರನೇ ಕೃಷ್ಣ',
      },
    ],
  },
  {
    id: 'belur-hoysala-1117',
    titleEn: 'Belur Chennakeshava Consecration Inscription',
    titleKn: 'ಬೇಲೂರು ಚೆನ್ನಕೇಶವ ಪ್ರತಿಷ್ಠಾಪನಾ ಶಾಸನ',
    periodEn: '1117 CE (Shaka 1039)',
    periodKn: 'ಕ್ರಿ.ಶ. 1117 (ಶಕ 1039)',
    periodBucket: '11th-12th-century',
    dynastyEn: 'Hoysala Empire (King Vishnuvardhana)',
    dynastyKn: 'ಹೊಯ್ಸಳ ಸಾಮ್ರಾಜ್ಯ (ವಿಷ್ಣುವರ್ಧನ)',
    locationEn: 'Chennakeshava Temple, Belur, Hassan District, Karnataka',
    locationKn: 'ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ, ಬೇಲೂರು, ಹಾಸನ ಜಿಲ್ಲೆ, ಕರ್ನಾಟಕ',
    district: 'Hassan',
    scriptType: 'Hoysala Ornate Kannada Script (Late Halegannada / Nadugannada)',
    imagePath: '/assets/heritage/belur.jpg',
    galleryImages: [
      {
        src: '/assets/heritage/belur.jpg',
        captionEn: 'Chennakeshava Temple at Belur (ancient Velapura), consecrated by Hoysala Vishnuvardhana in 1117 CE.',
        captionKn: 'ಕ್ರಿ.ಶ. 1117ರಲ್ಲಿ ಹೊಯ್ಸಳ ವಿಷ್ಣುವರ್ಧನನಿಂದ ಪ್ರತಿಷ್ಠಾಪಿಸಲ್ಪಟ್ಟ ಬೇಲೂರಿನ (ವೇಲಾಪುರ) ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ.',
        isIllustrative: false,
      },
    ],
    imageCaptionEn: 'Chennakeshava Temple at Belur (ancient Velapura), consecrated in 1117 CE.',
    imageCaptionKn: 'ಕ್ರಿ.ಶ. 1117ರಲ್ಲಿ ಪ್ರತಿಷ್ಠಾಪಿಸಲ್ಪಟ್ಟ ಬೇಲೂರಿನ (ವೇಲಾಪುರ) ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ.',
    summaryEn:
      'Documents Hoysala King Vishnuvardhana’s historic conquest of Talakad and his royal consecration of Lord Vijayanarayana (Chennakeshava) at Velapura (Belur) in 1117 CE.',
    summaryKn:
      'ಹೊಯ್ಸಳ ದೊರೆ ವಿಷ್ಣುವರ್ಧನನು ತಲಕಾಡನ್ನು ಗೆದ್ದು "ತಲಕಾಡುಗೊಂಡ" ಬಿರುದು ಧರಿಸಿ, ಕ್ರಿ.ಶ. 1117ರಲ್ಲಿ ವೇಲಾಪುರದಲ್ಲಿ (ಬೇಲೂರು) ಶ್ರೀ ವಿಜಯನಾರಾಯಣ (ಚೆನ್ನಕೇಶವ) ದೇಗುಲವನ್ನು ಪ್ರತಿಷ್ಠಾಪಿಸಿದ ಐತಿಹಾಸಿಕ ದಾಖಲೆ.',
    historicalBackgroundEn:
      'Engraved on polished chloritic schist stone slabs within the Chennakeshava temple complex, this Hoysala inscription reflects the transition from Classical Old Kannada to Middle Kannada (Nadugannada) alongside exuberant temple patronage and sculpted stone artistry.',
    historicalBackgroundKn:
      'ಬೇಲೂರು ದೇಗುಲದ ಹೊಳಪಿನ ಬಳಪದ ಕಲ್ಲಿನ ಮೇಲೆ ಅತ್ಯಂತ ಸುಂದರ ಲಿಪಿಯಲ್ಲಿ ಕೆತ್ತಲಾದ ಈ ಶಾಸನವು ಹಳೆಗನ್ನಡದಿಂದ ನಡುಗನ್ನಡದತ್ತ ಸಾಗುತ್ತಿದ್ದ ಭಾಷಾ ರೂಪಾಂತರ ಮತ್ತು ಹೊಯ್ಸಳ ಶಿಲ್ಪಕಲಾ ವೈಭವವನ್ನು ಸಾರುತ್ತದೆ.',
    verifiedOriginalText: `ಸ್ವಸ್ತಿ ಸಮಧಿಗತಪಂಚಮಹಾಶಬ್ದ ಮಹಾಮಂಡಳೇಶ್ವರಂ ದ್ವಾರಾವತೀಪುರವರಾಧೀಶ್ವರಂ
ತಲಕಾಡುಗೊಂಡ ಭುಜಬಳವೀರಗಂಗ ಹೊಯ್ಸಳ ಶ್ರೀವಿಷ್ಣುವರ್ಧನ ದೇವರು
ವೇಲಾಪುರದೊಳ್ ಶ್ರೀವಿಜಯನಾರಾಯಣ ದೇವರ ಪ್ರತಿಷ್ಠೆಯಂ ಮಾಡಿದರು`,
    verifiedModernKannada: `ಪಂಚಮಹಾಶಬ್ದಗಳ ಗೌರವ ಪಡೆದ ಮಹಾಮಂಡಳೇಶ್ವರನೂ, ದ್ವಾರಾವತೀಪುರದ ಅಧಿಪತಿಯೂ,
ತಲಕಾಡನ್ನು ಜಯಿಸಿದ ಭುಜಬಲ ವೀರಗಂಗನೂ ಆದ ಶ್ರೀ ವಿಷ್ಣುವರ್ಧನ ಹೊಯ್ಸಳ ದೇವರು,
ವೇಲಾಪುರದಲ್ಲಿ (ಬೇಲೂರಿನಲ್ಲಿ) ಶ್ರೀ ವಿಜಯನಾರಾಯಣ (ಚೆನ್ನಕೇಶವ) ದೇವರ ಪ್ರತಿಷ್ಠಾಪನೆಯನ್ನು ನೆರವೇರಿಸಿದರು.`,
    scholarlyNoteEn:
      'Recorded in Epigraphia Carnatica, Vol. V (Belur Taluk inscriptions) by B. Lewis Rice.',
    scholarlyNoteKn:
      'ಬಿ. ಲೂಯಿಸ್ ರೈಸ್ ಸಂಪಾದಿತ ಎಪಿಗ್ರಾಫಿಯಾ ಕರ್ನಾಟಿಕಾ (ಸಂಪುಟ 5, ಬೇಲೂರು ತಾಲ್ಲೂಕು) ದಲ್ಲಿ ಪ್ರಕಟವಾಗಿದೆ.',
    sources: [
      'Epigraphia Carnatica, Vol. V (Hassan District, Belur), B. Lewis Rice',
      'Archaeological Survey of India — Belur Temple Epigraphic Records',
    ],
    keyTerms: [
      {
        ancient: 'ವೇಲಾಪುರದೊಳ್',
        modern: 'ಬೇಲೂರಿನಲ್ಲಿ',
        meaningEn: 'At Velapura (classical Sanskritic/epigraphic name for Belur)',
        meaningKn: 'ವೇಲಾಪುರದಲ್ಲಿ (ಬೇಲೂರಿನ ಪ್ರಾಚೀನ ಹೆಸರು)',
      },
      {
        ancient: 'ತಲಕಾಡುಗೊಂಡ',
        modern: 'ತಲಕಾಡನ್ನು ಗೆದ್ದವನು',
        meaningEn: 'Conqueror of Talakad (royal victory title of Vishnuvardhana)',
        meaningKn: 'ತಲಕಾಡನ್ನು ಜಯಿಸಿದ ವೀರ (ವಿಷ್ಣುವರ್ಧನನ ಬಿರುದು)',
      },
      {
        ancient: 'ಪ್ರತಿಷ್ಠೆಯಂ',
        modern: 'ಪ್ರತಿಷ್ಠಾಪನೆಯನ್ನು',
        meaningEn: 'Sacred consecration of the deity',
        meaningKn: 'ದೇವಾಲಯ ಮತ್ತು ಮೂರ್ತಿಯ ಪ್ರತಿಷ್ಠಾಪನೆಯನ್ನು',
      },
    ],
  },
];
