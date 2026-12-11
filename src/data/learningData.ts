import type { HistoricalWord } from '../types/inscription';

export interface EpigraphicExpression {
  phrase: string;
  transliteration: string;
  modernEquivalent: string;
  explanationEn: string;
  explanationKn: string;
}

export interface ScriptStage {
  period: string;
  nameEn: string;
  nameKn: string;
  characteristicsEn: string;
  characteristicsKn: string;
}

export interface QuizQuestion {
  id: string;
  questionEn: string;
  questionKn: string;
  options: string[];
  correctIndex: number;
  explanationEn: string;
  explanationKn: string;
}

export const ANCIENT_VOCABULARY: HistoricalWord[] = [
  {
    ancient: 'ಪಲ್ಮಡಿ',
    modern: 'ಹಲ್ಮಿಡಿ',
    transliteration: 'Palmadi -> Halmidi',
    meaningEn: 'Initial "p" in Old Kannada shifted to "h" in Modern Kannada (around 10th century CE).',
    meaningKn: 'ಹಳೆಗನ್ನಡದ ಆದಿ "ಪ" ಕಾರವು ನಡುಗನ್ನಡ/ಹೊಸಗನ್ನಡದಲ್ಲಿ "ಹ" ಕಾರವಾಗಿ ಬದಲಾಯಿತು.',
    category: 'phonetic',
    exampleAncient: 'ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್',
    exampleModern: 'ಹಲ್ಮಿಡಿ ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ಕೊಟ್ಟರು.',
  },
  {
    ancient: 'ಪೆಱ',
    modern: 'ಬೇರೆ / ಹೊರ',
    transliteration: 'Pera -> Bere',
    meaningEn: 'Other, different, or outside; uses the archaic letter ಱ (shakata repha).',
    meaningKn: 'ಬೇರೆಯದು ಅಥವಾ ಹೊರಗಿನದು; ಇದರಲ್ಲಿ ಪ್ರಾಚೀನ ಶಕಟರೇಫ (ಱ) ಬಳಕೆಯಾಗಿದೆ.',
    category: 'noun',
    exampleAncient: 'ಮಾಧವನೀತನ್ ಪೆಱನಲ್ಲ',
    exampleModern: 'ಈತನು ಮಾಧವನೇ ಹೊರತು ಬೇರೆಯವನಲ್ಲ.',
  },
  {
    ancient: 'ಕೊಟ್ಟಾರ್',
    modern: 'ಕೊಟ್ಟರು',
    transliteration: 'Kottar -> Kottaru',
    meaningEn: 'They gave / granted (honorific plural past tense).',
    meaningKn: 'ನೀಡಿದರು / ದಾನ ಕೊಟ್ಟರು (ಗೌರವಾರ್ಥಕ ಬಹುವಚನ ಭೂತಕಾಲ).',
    category: 'verb',
    exampleAncient: 'ದಾನಮಂ ಕೊಟ್ಟಾರ್',
    exampleModern: 'ದಾನವನ್ನು ನೀಡಿದರು.',
  },
  {
    ancient: 'ಇರ್ದನ್',
    modern: 'ಇದ್ದನು',
    transliteration: 'Irdan -> Iddanu',
    meaningEn: 'He was / resided.',
    meaningKn: 'ಇದ್ದನು / ನೆಲೆಸಿದ್ದನು.',
    category: 'verb',
    exampleAncient: 'ಆ ಊರೊಳ್ ಇರ್ದನ್',
    exampleModern: 'ಆ ಊರಿನಲ್ಲಿ ಇದ್ದನು.',
  },
  {
    ancient: 'ಆಳುತ್ತಿರೆ',
    modern: 'ಆಳ್ವಿಕೆ ನಡೆಸುತ್ತಿರುವಾಗ',
    transliteration: 'Aluttire -> Alvike nadesuttiruvaga',
    meaningEn: 'While ruling (common opening clause in royal grant inscriptions).',
    meaningKn: 'ರಾಜ್ಯಭಾರ ಮಾಡುತ್ತಿರುವಾಗ (ದಾನ ಶಾಸನಗಳ ಸಾಮಾನ್ಯ ಆರಂಭಿಕ ವಾಕ್ಯ).',
    category: 'verb',
  },
  {
    ancient: 'ಕಲ್ನಾಡು / ವೀರಗಲ್ಲು',
    modern: 'ವೀರಗಲ್ಲು',
    transliteration: 'Kalnadu / Viragallu',
    meaningEn: 'Hero stone erected to honor a warrior who fell in battle.',
    meaningKn: 'ಯುದ್ಧದಲ್ಲಿ ವೀರಮರಣ ಹೊಂದಿದ ಯೋಧರ ಸ್ಮರಣಾರ್ಥ ನಿಲ್ಲಿಸುವ ಶಿಲೆ.',
    category: 'noun',
  },
  {
    ancient: 'ಪೊಲಂ',
    modern: 'ಹೊಲ',
    transliteration: 'Polam -> Hola',
    meaningEn: 'Agricultural field or land.',
    meaningKn: 'ಕೃಷಿ ಭೂಮಿ / ಹೊಲ (ಪ -> ಹ ಬದಲಾವಣೆ).',
    category: 'phonetic',
  },
  {
    ancient: 'ಪುಲಿ',
    modern: 'ಹುಲಿ',
    transliteration: 'Puli -> Huli',
    meaningEn: 'Tiger; another classic example of the Old Kannada p -> h transition.',
    meaningKn: 'ಹುಲಿ; ಹಳೆಗನ್ನಡದ ಪ-ಕಾರವು ಹ-ಕಾರವಾದ ಪ್ರಸಿದ್ಧ ಉದಾಹರಣೆ.',
    category: 'phonetic',
  },
  {
    ancient: 'ಮಾಡಿದಂ',
    modern: 'ಮಾಡಿದನು',
    transliteration: 'Madidam -> Madidanu',
    meaningEn: 'He made / built / established (masculine singular past tense ending in -am/-an).',
    meaningKn: 'ನಿರ್ಮಿಸಿದನು / ಮಾಡಿದನು (ಪುಲ್ಲಿಂಗ ಏಕವಚನ ಭೂತಕಾಲ).',
    category: 'verb',
  },
  {
    ancient: 'ಒಡೆಯನ್',
    modern: 'ಒಡೆಯನು',
    transliteration: 'Odeyan -> Odeyanu',
    meaningEn: 'Lord, ruler, or chief.',
    meaningKn: 'ಅಧಿಪತಿ, ನಾಯಕ ಅಥವಾ ದೊರೆ.',
    category: 'noun',
  },
];

export const EPIGRAPHIC_EXPRESSIONS: EpigraphicExpression[] = [
  {
    phrase: 'ಸ್ವಸ್ತಿ ಶ್ರೀ',
    transliteration: 'Swasti Sri',
    modernEquivalent: 'ಶುಭವಾಗಲಿ',
    explanationEn: 'Traditional auspicious invocation opening royal and temple inscriptions across Karnataka.',
    explanationKn: 'ಕರ್ನಾಟಕದ ರಾಜಶಾಸನ ಮತ್ತು ದೇವಾಲಯ ಶಾಸನಗಳ ಆರಂಭದಲ್ಲಿ ಬಳಸುವ ಮಂಗಳಕರ ಉದ್ಘೋಷ.',
  },
  {
    phrase: 'ಆಚಂದ್ರಾರ್ಕ ತಾರಂಬರಂ',
    transliteration: 'Achandrarka Tarambaram',
    modernEquivalent: 'ಚಂದ್ರ, ಸೂರ್ಯ ಮತ್ತು ನಕ್ಷತ್ರಗಳು ಇರುವವರೆಗೂ',
    explanationEn: 'A legal formula meaning a grant or endowment shall endure in perpetuity.',
    explanationKn: 'ದಾನ ಅಥವಾ ದತ್ತಿಯು ಶಾಶ್ವತವಾಗಿ ಮುಂದುವರಿಯಲಿ ಎಂದು ಸೂಚಿಸುವ ಶಾಸನದ ಕಾನೂನುಬದ್ಧ ವಾಕ್ಯ.',
  },
  {
    phrase: 'ಮಂಗಳ ಮಹಾ ಶ್ರೀ',
    transliteration: 'Mangala Maha Sri',
    modernEquivalent: 'ಮಹಾ ಮಂಗಳವಾಗಲಿ (ಶಾಸನದ ಮುಕ್ತಾಯ)',
    explanationEn: 'Concluding benediction carved at the end of many Kannada inscriptions.',
    explanationKn: 'ಹಲವು ಕನ್ನಡ ಶಾಸನಗಳ ಕೊನೆಯಲ್ಲಿ ಕೆತ್ತಲಾಗುವ ಮಂಗಳಕರ ಮುಕ್ತಾಯದ ಸಾಲು.',
  },
  {
    phrase: 'ಇದನಳಿದವಂಗೆ',
    transliteration: 'Idanalidavange',
    modernEquivalent: 'ಇದನ್ನು ನಾಶಪಡಿಸಿದವನಿಗೆ / ಉಲ್ಲಂಘಿಸಿದವನಿಗೆ',
    explanationEn: 'Introduces the imprecatory clause warning against destroying the inscription or revoking the grant.',
    explanationKn: 'ಶಾಸನವನ್ನು ನಾಶಪಡಿಸುವ ಅಥವಾ ದಾನವನ್ನು ತಪ್ಪಿಸುವವರಿಗೆ ಎಚ್ಚರಿಕೆ ನೀಡುವ ಶಾಪಾಶಯ ಭಾಗದ ಆರಂಭ.',
  },
];

export const SCRIPT_EVOLUTION: ScriptStage[] = [
  {
    period: 'c. 3rd Century BCE – 3rd Century CE',
    nameEn: 'Southern Brahmi',
    nameKn: 'ದಕ್ಷಿಣ ಬ್ರಾಹ್ಮಿ ಲಿಪಿ',
    characteristicsEn: 'Angular, geometric letterforms found in Ashokan edicts at Maski, Brahmagiri, and Sannati.',
    characteristicsKn: 'ಮಸ್ಕಿ, ಬ್ರಹ್ಮಗಿರಿ ಮತ್ತು ಸನ್ನತಿಯ ಅಶೋಕನ ಶಾಸನಗಳಲ್ಲಿ ಕಾಣಸಿಗುವ ಕೋನೀಯ ಆಕಾರದ ಮೂಲ ಲಿಪಿ.',
  },
  {
    period: 'c. 4th – 6th Century CE',
    nameEn: 'Kadamba & Early Chalukya Script',
    nameKn: 'ಕದಂಬ ಮತ್ತು ಆದಿ ಚಾಲುಕ್ಯ ಲಿಪಿ',
    characteristicsEn: 'Box-headed serifs and increasingly rounded curves; seen in the Halmidi Shasana (c. 450 CE).',
    characteristicsKn: 'ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ರೇಖೆಗಳು ಮತ್ತು ದುಂಡಾಗುತ್ತಿರುವ ಅಕ್ಷರಗಳು; ಹಲ್ಮಿಡಿ ಶಾಸನದಲ್ಲಿ ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣಿಸುತ್ತದೆ.',
  },
  {
    period: 'c. 7th – 10th Century CE',
    nameEn: 'Halegannada (Old Kannada)',
    nameKn: 'ಹಳೆಗನ್ನಡ ಲಿಪಿ',
    characteristicsEn: 'Distinctively rounded forms adapted for writing on palm leaves; includes archaic ಱ (shakata repha) and ೞ (kula).',
    characteristicsKn: 'ತಾಳೆಗರಿಗಳ ಮೇಲೆ ಬರೆಯಲು ಅನುಕೂಲವಾಗುವಂತೆ ದುಂಡಾದ ಅಕ್ಷರಗಳು; ಱ ಮತ್ತು ೞ ಅಕ್ಷರಗಳ ವ್ಯಾಪಕ ಬಳಕೆ.',
  },
  {
    period: 'c. 11th – 18th Century CE',
    nameEn: 'Nadugannada to Modern Kannada',
    nameKn: 'ನಡುಗನ್ನಡದಿಂದ ಆಧುನಿಕ ಕನ್ನಡ',
    characteristicsEn: 'Gradual standardization under Hoysala, Vijayanagara, and Mysore patronage into modern Kannada Unicode forms.',
    characteristicsKn: 'ಹೊಯ್ಸಳ, ವಿಜಯನಗರ ಮತ್ತು ಮೈಸೂರು ಆಳ್ವಿಕೆಯಲ್ಲಿ ಕ್ರಮೇಣ ಇಂದಿನ ಆಧುನಿಕ ಕನ್ನಡ ಲಿಪಿಯ ರೂಪ ಪಡೆಯಿತು.',
  },
];

export const LEARNING_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    questionEn: 'What is the modern Kannada equivalent of the Old Kannada word "ಪಲ್ಮಡಿ" (Palmadi)?',
    questionKn: 'ಹಳೆಗನ್ನಡದ "ಪಲ್ಮಡಿ" ಪದದ ಆಧುನಿಕ ಕನ್ನಡ ರೂಪ ಯಾವುದು?',
    options: ['ಹಲ್ಮಿಡಿ (Halmidi)', 'ಪಳನಿ (Palani)', 'ಬದಾಮಿ (Badami)', 'ತಾಳಗುಂದ (Talagunda)'],
    correctIndex: 0,
    explanationEn: 'Initial "p" (ಪ) in Old Kannada regularly shifted to "h" (ಹ) in Medieval and Modern Kannada.',
    explanationKn: 'ಹಳೆಗನ್ನಡದ ಆದಿ "ಪ" ಕಾರವು ಕ್ರಮೇಣ "ಹ" ಕಾರವಾಗಿ ಬದಲಾಗಿ ಪಲ್ಮಡಿ → ಹಲ್ಮಿಡಿ ಆಯಿತು.',
  },
  {
    id: 'q2',
    questionEn: 'Which historical inscription contains the earliest known Kannada Tripadi (three-line) poetic stanza?',
    questionKn: 'ಕನ್ನಡದ ಅತ್ಯಂತ ಪ್ರಾಚೀನ ತ್ರಿಪದಿ ಛಂದಸ್ಸಿನ ಪದ್ಯವನ್ನು ಒಳಗೊಂಡಿರುವ ಶಾಸನ ಯಾವುದು?',
    options: [
      'Talagunda Pillar Inscription',
      'Kappe Arabhatta Inscription',
      'Badami Cliff Inscription (543 CE)',
      'Maski Edict',
    ],
    correctIndex: 1,
    explanationEn: 'The Kappe Arabhatta inscription (c. 700 CE) at Badami features the famous Tripadi verse "ಸಾಧುಗೆ ಸಾಧು ಮಾಧುರ್ಯಂಗೆ ಮಾಧುರ್ಯಂ...".',
    explanationKn: 'ಕ್ರಿ.ಶ. ಸುಮಾರು 700ರ ಕಪ್ಪೆ ಅರಭಟ್ಟನ ಶಾಸನವು "ಸಾಧುಗೆ ಸಾಧು..." ಎಂಬ ಪ್ರಸಿದ್ಧ ತ್ರಿಪದಿ ಪದ್ಯವನ್ನು ಹೊಂದಿದೆ.',
  },
  {
    id: 'q3',
    questionEn: 'What does the epigraphic phrase "ಆಚಂದ್ರಾರ್ಕ ತಾರಂಬರಂ" (Achandrarka Tarambaram) signify?',
    questionKn: '"ಆಚಂದ್ರಾರ್ಕ ತಾರಂಬರಂ" ಎಂಬ ಶಾಸನ ಪದಪ್ರಯೋಗದ ಅರ್ಥವೇನು?',
    options: [
      'During the rainy season',
      'As long as the moon, sun, and stars endure (in perpetuity)',
      'In memory of a fallen hero',
      'Written on a copper plate',
    ],
    correctIndex: 1,
    explanationEn: 'It is a traditional legal formula signifying that a royal grant or endowment is permanent.',
    explanationKn: 'ದಾನ ಅಥವಾ ದತ್ತಿಯು ಚಂದ್ರ, ಸೂರ್ಯ ಮತ್ತು ನಕ್ಷತ್ರಗಳು ಇರುವವರೆಗೂ ಶಾಶ್ವತವಾಗಿರಲಿ ಎಂಬ ಅರ್ಥ ನೀಡುತ್ತದೆ.',
  },
  {
    id: 'q4',
    questionEn: 'What does the Old Kannada verb "ಕೊಟ್ಟಾರ್" (Kottar) mean in modern Kannada?',
    questionKn: 'ಹಳೆಗನ್ನಡದ "ಕೊಟ್ಟಾರ್" ಕ್ರಿಯಾಪದದ ಆಧುನಿಕ ಕನ್ನಡ ಅರ್ಥವೇನು?',
    options: ['ಬರೆದರು (Wrote)', 'ಕೊಟ್ಟರು (Gave / Granted)', 'ನೋಡಿದರು (Saw)', 'ಹೋದರು (Went)'],
    correctIndex: 1,
    explanationEn: '"ಕೊಟ್ಟಾರ್" is the honorific plural past tense form of "ಕೊಡು" (to give), corresponding to modern "ಕೊಟ್ಟರು".',
    explanationKn: '"ಕೊಟ್ಟಾರ್" ಎಂಬುದು ಗೌರವಾರ್ಥಕ ಬಹುವಚನ ಭೂತಕಾಲವಾಗಿದ್ದು, ಆಧುನಿಕ ಕನ್ನಡದಲ್ಲಿ "ಕೊಟ್ಟರು" ಎಂದಾಗುತ್ತದೆ.',
  },
];
