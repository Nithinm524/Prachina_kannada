import halmidiImg from '../assets/images/inscription_halmidi_1795080555185.jpg';
import cinematicSteleImg from '../assets/images/hero_cinematic_stele_1796216270363.jpg';

export interface DynastyChronologyEntry {
  id: 'kadamba' | 'chalukya' | 'rashtrakuta' | 'hoysala';
  order: string;
  nameEn: string;
  nameKn: string;
  eraLabelEn: string;
  eraLabelKn: string;
  startYear: number;
  endYear: number;
  capitalEn: string;
  capitalKn: string;
  notableRulersEn: string;
  notableRulersKn: string;
  languagePhaseEn: string;
  languagePhaseKn: string;
  scriptStyleEn: string;
  scriptStyleKn: string;
  carvingMediumEn: string;
  carvingMediumKn: string;
  image: string;
  imageAltEn: string;
  imageAltKn: string;
  hallmarksEn: string[];
  hallmarksKn: string[];
  epigraphicMilestonesEn: string[];
  epigraphicMilestonesKn: string[];
  architecturalLegacyEn: string;
  architecturalLegacyKn: string;
  snippetLabelEn: string;
  snippetLabelKn: string;
  ancientSnippet: string;
  modernSnippet: string;
  phoneticNoteEn: string;
  phoneticNoteKn: string;
  linkedInscriptionIds: string[];
}

export const DYNASTY_TIMELINE_ENTRIES: DynastyChronologyEntry[] = [
  {
    id: 'kadamba',
    order: '01',
    nameEn: 'Kadamba Dynasty',
    nameKn: 'ಕದಂಬ ರಾಜವಂಶ',
    eraLabelEn: 'c. 345 – 540 CE',
    eraLabelKn: 'ಕ್ರಿ.ಶ. 345 – 540',
    startYear: 345,
    endYear: 540,
    capitalEn: 'Banavasi (Vaijayanti) · Uttara Kannada',
    capitalKn: 'ಬನವಾಸಿ (ವೈಜಯಂತಿ) · ಉತ್ತರ ಕನ್ನಡ',
    notableRulersEn: 'Mayurasharma, Kakusthavarma, Shantivarma, Mrigeshavarma',
    notableRulersKn: 'ಮಯೂರಶರ್ಮ, ಕಾಕುಸ್ಥವರ್ಮ, ಶಾಂತಿವರ್ಮ, ಮೃಗೇಶವರ್ಮ',
    languagePhaseEn: 'Purvada Halegannada (Pre-Old Kannada)',
    languagePhaseKn: 'ಪೂರ್ವದ ಹಳೆಗನ್ನಡ',
    scriptStyleEn: 'Box-headed Kadamba–Brahmi Script',
    scriptStyleKn: 'ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ಕದಂಬ–ಬ್ರಾಹ್ಮಿ ಲಿಪಿ',
    carvingMediumEn: 'Red sandstone pillars & temple steles',
    carvingMediumKn: 'ಕೆಂಪು ಮರಳುಗಲ್ಲಿನ ಸ್ತಂಭಗಳು ಮತ್ತು ಶಿಲಾಶಾಸನಗಳು',
    image: halmidiImg,
    imageAltEn: 'Kadamba sandstone epigraphy study representing Halmidi and Talagunda steles',
    imageAltKn: 'ಹಲ್ಮಿಡಿ ಮತ್ತು ತಾಳಗುಂದ ಶಾಸನಗಳನ್ನು ಪ್ರತಿನಿಧಿಸುವ ಕದಂಬ ಮರಳುಗಲ್ಲಿನ ಶಾಸನ ಚಿತ್ರ',
    hallmarksEn: [
      'Oldest surviving stone inscription in Kannada (Halmidi, c. 450 CE)',
      'Square box-headed serifs atop vertical Southern Brahmi stems',
      'Preserves archaic initial "p-" (Palmadi) and "-um" conjunctions',
    ],
    hallmarksKn: [
      'ಕನ್ನಡದ ಅತ್ಯಂತ ಪ್ರಾಚೀನ ಶಿಲಾಶಾಸನದ ಉದಯ (ಹಲ್ಮಿಡಿ, ಕ್ರಿ.ಶ. 450)',
      'ದಕ್ಷಿಣ ಬ್ರಾಹ್ಮಿಯಿಂದ ವಿಕಾಸಗೊಂಡ ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ಲಿಪಿ ಶೈಲಿ',
      'ಆದಿ "ಪ" ಕಾರ ("ಪಲ್ಮಡಿ") ಮತ್ತು "-ಉಂ" ಸಮುಚ್ಚಯ ಪ್ರತ್ಯಯದ ಬಳಕೆ',
    ],
    epigraphicMilestonesEn: [
      'Halmidi Shasana (c. 450 CE) — First Kannada land-grant stele',
      'Talagunda Pillar (c. 455–470 CE) — Dynasty origin by poet Kubja',
    ],
    epigraphicMilestonesKn: [
      'ಹಲ್ಮಿಡಿ ಶಾಸನ (ಕ್ರಿ.ಶ. 450) — ಕನ್ನಡದ ಪ್ರಥಮ ಭೂದಾನ ಶಿಲಾಶಾಸನ',
      'ತಾಳಗುಂದ ಸ್ತಂಭ (ಕ್ರಿ.ಶ. 455–470) — ಕವಿ ಕುಬ್ಜನ ಕದಂಬ ವಂಶ ವೃತ್ತಾಂತ',
    ],
    architecturalLegacyEn:
      'Madhukeshwara Temple at Banavasi, Gudnapur tank & early Karnataka structural shrines.',
    architecturalLegacyKn:
      'ಬನವಾಸಿಯ ಮಧುಕೇಶ್ವರ ದೇವಾಲಯ, ಗುಡ್ನಾಪುರ ತಟಾಕ ಮತ್ತು ಪ್ರಾಚೀನ ದೇಗುಲ ನಿರ್ಮಾಣ.',
    snippetLabelEn: 'Halmidi Shasana · c. 450 CE',
    snippetLabelKn: 'ಹಲ್ಮಿಡಿ ಶಾಸನ · ಕ್ರಿ.ಶ. 450',
    ancientSnippet: 'ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್ ತ್ಯಾಗಸಮ್ಪನ್ನನ್ ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್',
    modernSnippet:
      'ಶ್ರೀಮಂತನೂ ತ್ಯಾಗಸಂಪನ್ನನೂ ಆದ ಕದಂಬ ದೊರೆಗೆ ನಮಸ್ಕಾರ. ಪಲ್ಮಡಿ ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ದಾನವಾಗಿ ನೀಡಿದರು.',
    phoneticNoteEn: 'Notice honorific "-ār" verb ending (ಕೊಟ್ಟಾರ್) and initial "p-" in ಪಲ್ಮಡಿ.',
    phoneticNoteKn: '"ಕೊಟ್ಟಾರ್" ಎಂಬ ಗೌರವ ಬಹುವಚನ ಮತ್ತು "ಪಲ್ಮಡಿ" ಪದದ ಆದಿ "ಪ" ಕಾರ ಗಮನಿಸಿ.',
    linkedInscriptionIds: ['halmidi-shasana', 'talagunda-pillar'],
  },
  {
    id: 'chalukya',
    order: '02',
    nameEn: 'Chalukya Dynasty',
    nameKn: 'ಚಾಲುಕ್ಯ ಸಾಮ್ರಾಜ್ಯ',
    eraLabelEn: 'c. 543 – 757 CE',
    eraLabelKn: 'ಕ್ರಿ.ಶ. 543 – 757',
    startYear: 543,
    endYear: 757,
    capitalEn: 'Vatapi (Badami) & Pattadakal · Bagalkot',
    capitalKn: 'ವಾತಾಪಿ (ಬಾದಾಮಿ) ಮತ್ತು ಪಟ್ಟದಕಲ್ಲು · ಬಾಗಲಕೋಟೆ',
    notableRulersEn: 'Pulakeshin I, Pulakeshin II, Mangalesha, Vikramaditya II',
    notableRulersKn: 'ಪುಲಕೇಶಿ I, ಇಮ್ಮಡಿ ಪುಲಕೇಶಿ, ಮಂಗಳೇಶ, ವಿಕ್ರಮಾದಿತ್ಯ II',
    languagePhaseEn: 'Early Halegannada & Poetic Transition',
    languagePhaseKn: 'ಪ್ರಾಚೀನ ಹಳೆಗನ್ನಡ ಮತ್ತು ಕಾವ್ಯ ವಿಕಾಸ',
    scriptStyleEn: 'Early Chalukya–Kannada Curved Script',
    scriptStyleKn: 'ಚಾಲುಕ್ಯ ಶೈಲಿಯ ದುಂಡನೆಯ ಕನ್ನಡ ಲಿಪಿ',
    carvingMediumEn: 'Red sandstone cliff faces & Dravida–Nagara temple walls',
    carvingMediumKn: 'ಕೆಂಪು ಮರಳುಗಲ್ಲಿನ ಬಂಡೆಗಳು ಮತ್ತು ದೇಗುಲ ಗೋಡೆಗಳು',
    image: '/assets/heritage/badami.jpg',
    imageAltEn: 'Badami sandstone cliffs and rock-cut heritage of the Early Chalukyas',
    imageAltKn: 'ಬಾದಾಮಿ ಚಾಲುಕ್ಯರ ಕೆಂಪು ಮರಳುಗಲ್ಲಿನ ಬಂಡೆಗಳು ಮತ್ತು ಗುಹಾಂತರ ದೇಗುಲ ಪರಂಪರೆ',
    hallmarksEn: [
      'Earliest dated Shaka-era Kannada–Telugu script pillar/cliff (543 CE)',
      'First documented Kannada Tripadi poetic verse (Kappe Arabhatta)',
      'Distinctive curved bowls replacing Kadamba square serifs',
    ],
    hallmarksKn: [
      'ಶಕ ವರ್ಷದ ನಿಖರ ತೇದಿಯುಳ್ಳ ಬಾದಾಮಿ ಬಂಡೆ ಶಾಸನ (ಕ್ರಿ.ಶ. 543)',
      'ಕನ್ನಡದ ಪ್ರಪ್ರಥಮ ತ್ರಿಪದಿ ಪದ್ಯದ ಶಾಸನ (ಕಪ್ಪೆ ಅರಭಟ್ಟ)',
      'ಚೌಕಾಕಾರದ ಬದಲಾಗಿ ದುಂಡನೆಯ ಅಕ್ಷರ ವಿನ್ಯಾಸದ ವಿಕಾಸ',
    ],
    epigraphicMilestonesEn: [
      'Badami Cliff Inscription (543 CE) — Fortification of Vatapi',
      'Kappe Arabhatta (c. 700 CE) — Earliest Kannada Tripadi verse',
    ],
    epigraphicMilestonesKn: [
      'ಬಾದಾಮಿ ಬಂಡೆ ಶಾಸನ (ಕ್ರಿ.ಶ. 543) — ವಾತಾಪಿ ದುರ್ಗ ನಿರ್ಮಾಣ',
      'ಕಪ್ಪೆ ಅರಭಟ್ಟ ಶಾಸನ (ಕ್ರಿ.ಶ. 700) — ಕನ್ನಡದ ಪ್ರಥಮ ತ್ರಿಪದಿ ಕಾವ್ಯ',
    ],
    architecturalLegacyEn:
      'Badami Cave Temples, Aihole architectural cradle, and UNESCO Pattadakal monuments.',
    architecturalLegacyKn:
      'ಬಾದಾಮಿ ಗುಹಾಂತರ ದೇಗುಲಗಳು, ಐಹೊಳೆ ವಾಸ್ತುಶಿಲ್ಪ ಮತ್ತು ಪಟ್ಟದಕಲ್ಲು ವಿಶ್ವ ಪರಂಪರೆಯ ಸ್ಮಾರಕಗಳು.',
    snippetLabelEn: 'Kappe Arabhatta · c. 700 CE',
    snippetLabelKn: 'ಕಪ್ಪೆ ಅರಭಟ್ಟ · ಕ್ರಿ.ಶ. 700',
    ancientSnippet: 'ಸಾಧುಗೆ ಸಾಧು ಮಾಧುರ್ಯಂಗೆ ಮಾಧುರ್ಯಂ ಬಾಧಿಪ್ಪ ಕಲಿಗೆ ಕಲಿಯುಗ ವಿಪರೀತನ್ ಮಾಧವನೀತನ್ ಪೆಱನಲ್ಲ',
    modernSnippet:
      'ಸಜ್ಜನರಿಗೆ ಸಜ್ಜನನಂತೆ, ಮೃದು ಸ್ವಭಾವದವರಿಗೆ ಮಾಧುರ್ಯದಿಂದಲೂ ಇರುವ ಈತನು ದುಷ್ಟರಿಗೆ ಕಲಿಯುಗದ ವಿಪರೀತನಂತೆ ಕಠಿಣ; ಸಾಕ್ಷಾತ್ ಮಾಧವನೇ ಹೊರತು ಬೇರೆಯವನಲ್ಲ.',
    phoneticNoteEn: 'Preserves the rare archaic consonant ಱ (shakata repha) in ಪೆಱನಲ್ಲ.',
    phoneticNoteKn: '"ಪೆಱನಲ್ಲ" ಪದದಲ್ಲಿ ಪ್ರಾಚೀನ ಶಕಟರೇಫ (ಱ) ಅಕ್ಷರದ ಶಾಸ್ತ್ರೀಯ ಬಳಕೆಯಿದೆ.',
    linkedInscriptionIds: ['badami-cliff-543', 'kappe-arabhatta'],
  },
  {
    id: 'rashtrakuta',
    order: '03',
    nameEn: 'Rashtrakuta Empire',
    nameKn: 'ರಾಷ್ಟ್ರಕೂಟ ಸಾಮ್ರಾಜ್ಯ',
    eraLabelEn: 'c. 753 – 982 CE',
    eraLabelKn: 'ಕ್ರಿ.ಶ. 753 – 982',
    startYear: 753,
    endYear: 982,
    capitalEn: 'Manyakheta (Malkhed) · Kalaburagi',
    capitalKn: 'ಮಾನ್ಯಖೇಟ (ಮಳಖೇಡ) · ಕಲಬುರಗಿ',
    notableRulersEn: 'Dantidurga, Govinda III, Amoghavarsha Nrupatunga, Krishna III',
    notableRulersKn: 'ದಂತಿದುರ್ಗ, ಗೋವಿಂದ III, ಅಮೋಘವರ್ಷ ನೃಪತುಂಗ, ಕೃಷ್ಣ III',
    languagePhaseEn: 'Classical Halegannada & Champu Literary Peak',
    languagePhaseKn: 'ಶಾಸ್ತ್ರೀಯ ಹಳೆಗನ್ನಡ ಮತ್ತು ಚಂಪೂ ಸುವರ್ಣಯುಗ',
    scriptStyleEn: 'Mature Rounded Old Kannada (Nrupatunga Era)',
    scriptStyleKn: 'ಪರಿಪಕ್ವ ದುಂಡನೆಯ ಹಳೆಗನ್ನಡ ಲಿಪಿ',
    carvingMediumEn: 'Basalt viragal hero-stones, copper plates & granite pillars',
    carvingMediumKn: 'ಕಪ್ಪು ಶಿಲೆಯ ವೀರಗಲ್ಲುಗಳು, ತಾಮ್ರಪಟಗಳು ಮತ್ತು ಸ್ತಂಭ ಶಾಸನಗಳು',
    image: cinematicSteleImg,
    imageAltEn: 'Classical Kannada stele study evoking 9th–10th century Rashtrakuta stone records',
    imageAltKn: '9–10ನೇ ಶತಮಾನದ ರಾಷ್ಟ್ರಕೂಟ ಶಿಲಾಶಾಸನಗಳನ್ನು ಪ್ರತಿನಿಧಿಸುವ ಶಾಸನ ಶಿಲೆಯ ಚಿತ್ರ',
    hallmarksEn: [
      'Kavirajamarga (c. 850 CE) defines Kannada land & poetics',
      'Atakur Inscription (949 CE) blends royal politics with heartfelt viragal prose',
      'Age of Adikavi Pampa, Ponna, and Shrivijaya’s literary renaissance',
    ],
    hallmarksKn: [
      'ಕವಿರಾಜಮಾರ್ಗ (ಕ್ರಿ.ಶ. 850) — ಕನ್ನಡ ನಾಡು, ನುಡಿ ಮತ್ತು ಕಾವ್ಯ ಮೀಮಾಂಸೆಯ ಪ್ರಥಮ ಗ್ರಂಥ',
      'ಅತಕೂರು ಶಾಸನ (ಕ್ರಿ.ಶ. 949) — ತಕ್ಕೋಳಂ ಯುದ್ಧ ಮತ್ತು ಕಾಲಿ ನಾಯಿಯ ವೀರಗಲ್ಲು ಕಥನ',
      'ಆದಿಕವಿ ಪಂಪ ಮತ್ತು ಪೊನ್ನರಂತಹ ಮಹಾಕವಿಗಳ ಆಶ್ರಯ ಯುಗ',
    ],
    epigraphicMilestonesEn: [
      'Atakur Viragal (949 CE) — Takkolam triumph & hound Kali tribute',
      'Jura & Nilgund Inscriptions — Imperial pan-Indian Kannada epigraphy',
    ],
    epigraphicMilestonesKn: [
      'ಅತಕೂರು ವೀರಗಲ್ಲು (ಕ್ರಿ.ಶ. 949) — ತಕ್ಕೋಳಂ ವಿಜಯ ಮತ್ತು ಕಾಲಿ ಶ್ವಾನ ಸ್ಮರಣೆ',
      'ಜೂರಾ ಮತ್ತು ನೀಲಗುಂದ ಶಾಸನಗಳು — ರಾಷ್ಟ್ರಕೂಟ ಸಾಮ್ರಾಜ್ಯದ ವಿಸ್ತಾರ ದಾಖಲೆ',
    ],
    architecturalLegacyEn:
      'Kailasa Temple at Ellora, Navalinga shrines at Kuknur, and Pattadakal Jain temples.',
    architecturalLegacyKn:
      'ಎಲ್ಲೋರಾದ ಕೈಲಾಸನಾಥ ಏಕಶಿಲಾ ದೇಗುಲ, ಕುಕನೂರಿನ ನವಲಿಂಗ ಮತ್ತು ಪಟ್ಟದಕಲ್ಲಿನ ಜೈನ ಬಸದಿಗಳು.',
    snippetLabelEn: 'Atakur Viragal · c. 949 CE',
    snippetLabelKn: 'ಅತಕೂರು ಶಾಸನ · ಕ್ರಿ.ಶ. 949',
    ancientSnippet: 'ತಕ್ಕೋಳದ ಕಾಳಗದೊಳ್ ರಾಜಾದಿತ್ಯನಂ ಕೊಂದು ಕಾಲಿ ಎಂಬ ನಾಯಿ ಪಂದಿಯಂ ಕೊಂದು ಸತ್ತುದು',
    modernSnippet:
      'ತಕ್ಕೋಳದ ಯುದ್ಧದಲ್ಲಿ ಚೋಳ ರಾಜಾದಿತ್ಯನನ್ನು ಸಂಹರಿಸಿದ ಸಮಯದಲ್ಲಿ, ಕಾಲಿ ಎಂಬ ನಾಯಿಯು ಕಾಡುಹಂದಿಯನ್ನು ಕೊಂದು ತಾನೂ ಪ್ರಾಣತ್ಯಾಗ ಮಾಡಿತು.',
    phoneticNoteEn: 'Demonstrates Halegannada locative "-oḷ" (ಕಾಳಗದೊಳ್) and archaic "pandi" (ಪಂದಿ).',
    phoneticNoteKn: '"ಕಾಳಗದೊಳ್" (-ಒಳ್ ಸಪ್ತಮೀ ವಿಭಕ್ತಿ) ಮತ್ತು "ಪಂದಿಯಂ" (ಹಂದಿಯನ್ನು) ಪದಪ್ರಯೋಗ ಗಮನಿಸಿ.',
    linkedInscriptionIds: ['atakur-inscription'],
  },
  {
    id: 'hoysala',
    order: '04',
    nameEn: 'Hoysala Empire',
    nameKn: 'ಹೊಯ್ಸಳ ಸಾಮ್ರಾಜ್ಯ',
    eraLabelEn: 'c. 1026 – 1343 CE',
    eraLabelKn: 'ಕ್ರಿ.ಶ. 1026 – 1343',
    startYear: 1026,
    endYear: 1343,
    capitalEn: 'Belur (Velapura) & Dorasamudra (Halebidu) · Hassan',
    capitalKn: 'ಬೇಲೂರು (ವೇಲಾಪುರ) ಮತ್ತು ದೋರಸಮುದ್ರ (ಹಳೇಬೀಡು) · ಹಾಸನ',
    notableRulersEn: 'Vishnuvardhana, Veera Ballala II, Someshwara, Veera Ballala III',
    notableRulersKn: 'ವಿಷ್ಣುವರ್ಧನ, ವೀರ ಬಲ್ಲಾಳ II, ಸೋಮೇಶ್ವರ, ವೀರ ಬಲ್ಲಾಳ III',
    languagePhaseEn: 'Late Halegannada to Nadugannada (Middle Kannada)',
    languagePhaseKn: 'ಹಳೆಗನ್ನಡದಿಂದ ನಡುಗನ್ನಡದ ಸಂಕ್ರಮಣ ಯುಗ',
    scriptStyleEn: 'Ornate Chloritic Schist Calligraphic Script',
    scriptStyleKn: 'ಅಲಂಕೃತ ಬಳಪದ ಕಲ್ಲಿನ ಸೂಕ್ಷ್ಮ ಕನ್ನಡ ಲಿಪಿ',
    carvingMediumEn: 'Polished soapstone (chloritic schist) temple slabs & stellate plinths',
    carvingMediumKn: 'ನಯಗೊಳಿಸಿದ ಬಳಪದ ಕಲ್ಲಿನ ಫಲಕಗಳು ಮತ್ತು ನಕ್ಷತ್ರಾಕಾರದ ದೇಗುಲ ಜಗತಿಗಳು',
    image: '/assets/heritage/belur.jpg',
    imageAltEn: 'Chennakeshava Temple at Belur showcasing Hoysala soapstone architecture and epigraphy',
    imageAltKn: 'ಹೊಯ್ಸಳ ಶಿಲ್ಪಕಲೆ ಮತ್ತು ಶಾಸನ ಪರಂಪರೆಯನ್ನು ಸಾರುವ ಬೇಲೂರು ಚೆನ್ನಕೇಶವ ದೇವಾಲಯ',
    hallmarksEn: [
      'Completion of p- → h- shift and merger of archaic ಱ / ೞ into ರ / ಳ',
      'Prolific stone epigraphy recording guild charters, tanks, and sculptors',
      'Era of Harihara, Raghavanka, Janna, and Shatpadi vernacular poetry',
    ],
    hallmarksKn: [
      'ಆದಿ "ಪ" ಕಾರ "ಹ" ಕಾರವಾಗಿ ಪೂರ್ಣ ರೂಪಾಂತರ ಮತ್ತು ನಡುಗನ್ನಡದ ವಿಕಾಸ',
      'ಶಿಲ್ಪಿಗಳು, ದೇಗುಲ ದತ್ತಿಗಳು ಮತ್ತು ಕೆರೆ ನಿರ್ಮಾಣದ ಸಾವಿರಾರು ಶಾಸನಗಳು',
      'ಹರಿಹರ, ರಾಘವಾಂಕ, ಜನ್ನರ ರಗಳೆ ಮತ್ತು ಷಟ್ಪದಿ ಕಾವ್ಯ ಪರಂಪರೆ',
    ],
    epigraphicMilestonesEn: [
      'Belur Consecration Inscription (1117 CE) — Talakad victory & Vijayanarayana',
      'Halebidu & Shravanabelagola Grants — Multilingual Hoysala patronage',
    ],
    epigraphicMilestonesKn: [
      'ಬೇಲೂರು ಪ್ರತಿಷ್ಠಾಪನಾ ಶಾಸನ (ಕ್ರಿ.ಶ. 1117) — ತಲಕಾಡು ವಿಜಯ ದಾಖಲೆ',
      'ಹಳೇಬೀಡು ಮತ್ತು ಶ್ರವಣಬೆಳಗೊಳ ಶಾಸನಗಳು — ಶಿಲ್ಪಿ-ದತ್ತಿ ವಿವರಗಳು',
    ],
    architecturalLegacyEn:
      'UNESCO Sacred Ensembles of the Hoysalas: Belur, Halebidu, and Somanathapura.',
    architecturalLegacyKn:
      'ಯುನೆಸ್ಕೋ ವಿಶ್ವ ಪರಂಪರೆಯ ಬೇಲೂರು, ಹಳೇಬೀಡು ಮತ್ತು ಸೋಮನಾಥಪುರ ಹೊಯ್ಸಳ ದೇಗುಲಗಳು.',
    snippetLabelEn: 'Belur Inscription · 1117 CE',
    snippetLabelKn: 'ಬೇಲೂರು ಶಾಸನ · ಕ್ರಿ.ಶ. 1117',
    ancientSnippet: 'ತಲಕಾಡುಗೊಂಡ ಭುಜಬಳವೀರಗಂಗ ಹೊಯ್ಸಳ ಶ್ರೀವಿಷ್ಣುವರ್ಧನ ದೇವರು ವೇಲಾಪುರದೊಳ್ ಪ್ರತಿಷ್ಠೆಯಂ ಮಾಡಿದರು',
    modernSnippet:
      'ತಲಕಾಡನ್ನು ಗೆದ್ದ ಭುಜಬಲ ವೀರಗಂಗ ಹೊಯ್ಸಳ ಶ್ರೀ ವಿಷ್ಣುವರ್ಧನ ದೇವರು ಬೇಲೂರಿನಲ್ಲಿ ಶ್ರೀ ವಿಜಯನಾರಾಯಣ ದೇವರ ಪ್ರತಿಷ್ಠಾಪನೆ ಮಾಡಿದರು.',
    phoneticNoteEn: 'Blends classical "-oḷ" / "-am" endings with Middle Kannada verb "ಮಾಡಿದರು" (-aru).',
    phoneticNoteKn: '"ವೇಲಾಪುರದೊಳ್" ಹಳೆಗನ್ನಡ ರೂಪದ ಜೊತೆಗೆ "ಮಾಡಿದರು" ಎಂಬ ಆಧುನಿಕ ಕ್ರಿಯಾರೂಪದ ಸಂಗಮ ಇಲ್ಲಿದೆ.',
    linkedInscriptionIds: ['belur-hoysala-1117'],
  },
];
