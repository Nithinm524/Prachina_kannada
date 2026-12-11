import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { History, CheckCircle2, Hammer } from 'lucide-react';
import type { Language } from '../../types/inscription';
import { SpeakSnippetButton, SpeechCadenceToggle } from '../common/SpeakSnippetButton';
import {
  ArchitecturalLightRays,
  CinematicReveal,
  CinematicImageFrame,
  FloatingHeritageMotif,
  GoldenDustField,
  GoldRuleDraw,
  ParallaxLayer,
  ScrollDepthStage,
  HERITAGE_EASE,
  BIDIRECTIONAL_VIEWPORT,
} from '../motion/HeritageMotion';
import halmidiStoneImg from '../../assets/images/inscription_halmidi_1795080555185.jpg';
import badamiStoneImg from '../../assets/images/inscription_badami_1795080555628.jpg';
import talagundaStoneImg from '../../assets/images/inscription_talagunda_1795080555858.jpg';
import heroHalmidiImg from '../../assets/images/hero_halmidi_stone_1795080555286.jpg';

export interface TimelineStage {
  id: string;
  stageNameEn: string;
  stageNameKn: string;
  periodEn: string;
  periodKn: string;
  dynastyEn: string;
  dynastyKn: string;
  landmarkEn: string;
  landmarkKn: string;
  image: string;
  imageCaptionEn: string;
  imageCaptionKn: string;
  carvingTechniqueEn: string;
  carvingTechniqueKn: string;
  descriptionEn: string;
  descriptionKn: string;
  keyFeaturesEn: string[];
  keyFeaturesKn: string[];
  literatureExcerpt: {
    workEn: string;
    workKn: string;
    authorEn: string;
    authorKn: string;
    originalText: string;
    modernTranslation: string;
    linguisticNoteEn: string;
    linguisticNoteKn: string;
  };
}

export const TIMELINE_STAGES: TimelineStage[] = [
  {
    id: 'purvada-halegannada',
    stageNameEn: 'Pre-Old Kannada (Purvada Halegannada)',
    stageNameKn: 'ಪೂರ್ವದ ಹಳೆಗನ್ನಡ',
    periodEn: 'c. 450 CE – 6th Century CE',
    periodKn: 'ಕ್ರಿ.ಶ. ಸುಮಾರು 450 – 6ನೇ ಶತಮಾನ',
    dynastyEn: 'Kadamba Dynasty of Banavasi',
    dynastyKn: 'ಬನವಾಸಿಯ ಕದಂಬ ರಾಜವಂಶ',
    landmarkEn: 'Halmidi Shasana (c. 450 CE)',
    landmarkKn: 'ಹಲ್ಮಿಡಿ ಶಾಸನ (ಕ್ರಿ.ಶ. 450)',
    image: halmidiStoneImg,
    imageCaptionEn: 'Halmidi Sandstone Stele (Belur/Hassan) — Earliest dated Kannada inscription',
    imageCaptionKn: 'ಹಲ್ಮಿಡಿ ಮರಳುಗಲ್ಲಿನ ಶಿಲಾಶಾಸನ — ಕನ್ನಡದ ಪ್ರಪ್ರಥಮ ದಿನಾಂಕಿತ ಶಾಸನ',
    carvingTechniqueEn:
      'Deep V-groove iron-chisel engraving in reddish sandstone with square box-headed Kadamba glyphs.',
    carvingTechniqueKn:
      'ಕೆಂಪು ಮರಳುಗಲ್ಲಿನಲ್ಲಿ ಕಬ್ಬಿಣದ ಉಳಿಯಿಂದ ಆಳವಾಗಿ ಕೆತ್ತಲಾದ ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ಕದಂಬ ಲಿಪಿಯ ಶಿಲ್ಪ.',
    descriptionEn:
      'The earliest epigraphic dawn of the Kannada language, characterized by archaic Kadamba script derived from Brahmi, preserving initial "p-" sounds and ancient grammatical suffixes like "-um".',
    descriptionKn:
      'ಕನ್ನಡದ ಅತ್ಯಂತ ಪ್ರಾಚೀನ ಲಿಖಿತ ಕಾಲಘಟ್ಟ. ಬ್ರಾಹ್ಮಿಯಿಂದ ವಿಕಾಸಗೊಂಡ ಕದಂಬ ಲಿಪಿ, ಆದಿ "ಪ" ಕಾರ ಬಳಕೆ ಮತ್ತು "-ಉಂ" ಸಮುಚ್ಚಯ ಪ್ರತ್ಯಯಗಳ ಬಳಕೆ ಇಲ್ಲಿ ಎದ್ದು ಕಾಣುತ್ತದೆ.',
    keyFeaturesEn: [
      'Preservation of archaic initial "p-" (e.g., "Palmadi" -> "Halmidi")',
      'Conjunction marker "-um" in place of modern "-u" / "-ಮತ್ತು"',
      'Epigraphic prose commemorating heroic sacrifices and land grants',
    ],
    keyFeaturesKn: [
      'ಆದಿ "ಪ" ಕಾರದ ಬಳಕೆ (ಉದಾ: "ಪಲ್ಮಡಿ" ಮುಂದೆ "ಹಲ್ಮಿಡಿ" ಆಯಿತು)',
      '"-ಉಂ" ಸಮುಚ್ಚಯ ಪ್ರತ್ಯಯದ ಬಳಕೆ ("ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ")',
      'ವೀರ ಮರಣ ಮತ್ತು ಭೂದಾನಗಳನ್ನು ದಾಖಲಿಸಿದ ವೀರಗಲ್ಲು ಶಿಲಾಶಾಸನಗಳು',
    ],
    literatureExcerpt: {
      workEn: 'Halmidi Inscription (Line 14–16)',
      workKn: 'ಹಲ್ಮಿಡಿ ಶಾಸನ (ಸಾಲು 14–16)',
      authorEn: 'Kadamba Royal Scribe',
      authorKn: 'ಕದಂಬ ರಾಜಶಾಸನಕಾರ',
      originalText: 'ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್ ತ್ಯಾಗಸಮ್ಪನ್ನನ್\nಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್',
      modernTranslation:
        'ಶ್ರೀಮಂತನೂ ತ್ಯಾಗಸಂಪನ್ನನೂ ಆದ ಕದಂಬ ದೊರೆಗೆ ನಮಸ್ಕಾರ. ಪಲ್ಮಡಿ (ಹಲ್ಮಿಡಿ) ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ದಾನವಾಗಿ ನೀಡಿದರು.',
      linguisticNoteEn:
        'Notice the honorific verb ending "ಕೊಟ್ಟಾರ್" which later softened to "ಕೊಟ್ಟರು".',
      linguisticNoteKn:
        '"ಕೊಟ್ಟಾರ್" ಎಂಬ ಗೌರವ ಬಹುವಚನ ಕ್ರಿಯಾಪದವು ನಂತರದ ಕಾಲದಲ್ಲಿ "ಕೊಟ್ಟರು" ಎಂದು ಬದಲಾಯಿತು.',
    },
  },
  {
    id: 'halegannada',
    stageNameEn: 'Old Kannada (Halegannada)',
    stageNameKn: 'ಹಳೆಗನ್ನಡ',
    periodEn: '6th Century – 12th Century CE',
    periodKn: 'ಕ್ರಿ.ಶ. 6ನೇ ಶತಮಾನ – 12ನೇ ಶತಮಾನ',
    dynastyEn: 'Badami Chalukya, Rashtrakuta & Western Chalukya',
    dynastyKn: 'ಬಾದಾಮಿ ಚಾಲುಕ್ಯ, ರಾಷ್ಟ್ರಕೂಟ ಮತ್ತು ಕಲ್ಯಾಣ ಚಾಲುಕ್ಯ',
    landmarkEn: 'Kavirajamarga (c. 850 CE) & Badami Inscriptions',
    landmarkKn: 'ಕವಿರಾಜಮಾರ್ಗ (ಕ್ರಿ.ಶ. 850) ಮತ್ತು ಬಾದಾಮಿ ಶಾಸನಗಳು',
    image: badamiStoneImg,
    imageCaptionEn: 'Badami Cliff Inscription — Classical Chalukyan Halegannada engraving',
    imageCaptionKn: 'ಬಾದಾಮಿ ಬಂಡೆ ಶಾಸನ — ಚಾಲುಕ್ಯರ ಕಾಲದ ಶಾಸ್ತ್ರೀಯ ಹಳೆಗನ್ನಡ ಕೆತ್ತನೆ',
    carvingTechniqueEn:
      'Dressed red-sandstone cliff faces incised with curved Chalukyan serif strokes and poetic metric alignments.',
    carvingTechniqueKn:
      'ನಯಗೊಳಿಸಿದ ಕೆಂಪು ಮರಳುಗಲ್ಲಿನ ಬಂಡೆಗಳ ಮೇಲೆ ಚಾಲುಕ್ಯ ಶೈಲಿಯ ದುಂಡನೆಯ ಅಕ್ಷರಗಳ ಛಂದೋಬದ್ಧ ಕೆತ್ತನೆ.',
    descriptionEn:
      'The classical golden era of Kannada poetry and grammar, anchored by King Amoghavarsha Nrupatunga’s Kavirajamarga and the monumental epics of Adikavi Pampa, Ranna, and Ponna.',
    descriptionKn:
      'ಕನ್ನಡ ಕಾವ್ಯ ಮತ್ತು ವ್ಯಾಕರಣದ ಶಾಸ್ತ್ರೀಯ ಸುವರ್ಣಯುಗ. ಅಮೋಘವರ್ಷ ನೃಪತುಂಗನ ಕವಿರಾಜಮಾರ್ಗ ಹಾಗೂ ಆದಿಕವಿ ಪಂಪ, ರನ್ನ, ಪೊನ್ನರ ಮಹಾಕಾವ್ಯಗಳು ಕನ್ನಡದ ಹಿರಿಮೆಯನ್ನು ಜಗತ್ತಿಗೆ ಸಾರಿದ ಕಾಲ.',
    keyFeaturesEn: [
      'Standardization of the celebrated Champu style (prose interspersed with verse)',
      'Use of the archaic letters ಱ (shakata repha) and ೞ (kula / zh sound)',
      'Definition of Karnataka geography: "from the Kaveri to the Godavari"',
    ],
    keyFeaturesKn: [
      'ಚಂಪೂ ಕಾವ್ಯ ಶೈಲಿಯ ಪರಿಪಕ್ವತೆ (ಗದ್ಯ ಮತ್ತು ಪದ್ಯಗಳ ಸಮ್ಮಿಲನ)',
      'ಪ್ರಾಚೀನ ಱ (ಶಕಟರೇಫ) ಮತ್ತು ೞ (ಕುಳ / ಳ-ಕಾರದ ಹಳೆಯ ರೂಪ) ಅಕ್ಷರಗಳ ಬಳಕೆ',
      'ಕರ್ನಾಟಕದ ಗಡಿಯ ವ್ಯಾಖ್ಯಾನ: "ಕಾವೇರಿಯಿಂದಮಾ ಗೋದಾವರಿವರಮಿರ್ಪ ನಾಡದಾ ಕನ್ನಡದೊಳ್"',
    ],
    literatureExcerpt: {
      workEn: 'Kavirajamarga (Stanza 36)',
      workKn: 'ಕವಿರಾಜಮಾರ್ಗ (ಪದ್ಯ 36)',
      authorEn: 'King Amoghavarsha Nrupatunga / Srivijaya (c. 850 CE)',
      authorKn: 'ಅಮೋಘವರ್ಷ ನೃಪತುಂಗ / ಶ್ರೀವಿಜಯ (ಕ್ರಿ.ಶ. 850)',
      originalText: 'ಕಾವೇರಿಯಿಂದಮಾ ಗೋದಾವರಿವರಮಿರ್ಪ\nನಾಡದಾ ಕನ್ನಡದೊಳ್ ಭಾವಿಸಿದ ಜನಪದಂ\nವಸುಧಾವಲಯ ವಿಲೀನ ವಿಶದ ವಿಷಯ ವಿಶೇಷಂ',
      modernTranslation:
        'ಕಾವೇರಿ ನದಿಯಿಂದ ಗೋದಾವರಿ ನದಿಯವರೆಗೂ ವಿಸ್ತರಿಸಿರುವ ನಾಡೇ ಕನ್ನಡ ನಾಡು; ಅಲ್ಲಿನ ಜನರು ಸಹಜವಾಗಿಯೇ ಕಾವ್ಯಧರ್ಮವನ್ನು ಅರಿತ ವಿವೇಕಿಗಳು.',
      linguisticNoteEn:
        'Illustrates the earliest geographical description of Karnataka and its culturally sophisticated society.',
      linguisticNoteKn:
        'ಕನ್ನಡ ನಾಡಿನ ಭೌಗೋಳಿಕ ಗಡಿ ಮತ್ತು ಕನ್ನಡಿಗರ ಕಾವ್ಯ ಪ್ರಜ್ಞೆಯನ್ನು ವರ್ಣಿಸಿದ ಪ್ರಥಮ ಸಾಹಿತ್ಯಿಕ ಸಾಕ್ಷಿ.',
    },
  },
  {
    id: 'nadugannada',
    stageNameEn: 'Middle Kannada (Nadugannada)',
    stageNameKn: 'ನಡುಗನ್ನಡ',
    periodEn: '12th Century – 18th Century CE',
    periodKn: 'ಕ್ರಿ.ಶ. 12ನೇ ಶತಮಾನ – 18ನೇ ಶತಮಾನ',
    dynastyEn: 'Kalachuris, Hoysalas & Vijayanagara Empire',
    dynastyKn: 'ಕಲಚೂರಿ, ಹೊಯ್ಸಳ ಮತ್ತು ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯ',
    landmarkEn: 'Sharana Vachana Movement & Kumaravyasa Bharata',
    landmarkKn: 'ಶರಣರ ವಚನ ಚಳವಳಿ ಮತ್ತು ಕುಮಾರವ್ಯಾಸ ಭಾರತ',
    image: talagundaStoneImg,
    imageCaptionEn: 'Pillared & temple plinth records — Precision granite and soapstone epigraphy',
    imageCaptionKn: 'ಕಂಬ ಮತ್ತು ದೇವಾಲಯ ಪೀಠದ ಶಾಸನಗಳು — ಬಳಪದ ಕಲ್ಲು ಮತ್ತು ಗ್ರಾನೈಟ್ ಕೆತ್ತನೆ',
    carvingTechniqueEn:
      'Fine-tipped engraving on polished chloritic schist (soapstone) plinths, granite pillars, and palm-leaf manuscripts.',
    carvingTechniqueKn:
      'ಹೊಳಪು ಕೊಟ್ಟ ಬಳಪದ ಕಲ್ಲಿನ ಜಗತಿ, ಗ್ರಾನೈಟ್ ಸ್ತಂಭಗಳು ಹಾಗೂ ತಾಡೋಲೆ ಗ್ರಂಥಗಳಲ್ಲಿ ಸೂಕ್ಷ್ಮ ಅಕ್ಷರ ಕೆತ್ತನೆ.',
    descriptionEn:
      'A democratic linguistic revolution led by Basavanna, Allama Prabhu, and Akka Mahadevi, replacing complex Sanskritized Champu with accessible spoken Kannada Vachanas, Shatpadis, and Tripadis.',
    descriptionKn:
      'ಬಸವಣ್ಣ, ಅಲ್ಲಮಪ್ರಭು ಮತ್ತು ಅಕ್ಕಮಹಾದೇವಿಯವರಿಂದ ಆರಂಭವಾದ ಮಹಾನ್ ಭಾಷಾ ಮತ್ತು ಸಾಮಾಜಿಕ ಕ್ರಾಂತಿ. ಜನಸಾಮಾನ್ಯರಿಗೆ ನಿಲುಕದ ಕ್ಲಿಷ್ಟ ಚಂಪೂ ಶೈಲಿಯನ್ನು ಬದಿಗೊತ್ತಿ ಸರಳ ವಚನ ಮತ್ತು ಷಟ್ಪದಿಗಳು ಮೊಳಗಿದ ಯುಗ.',
    keyFeaturesEn: [
      'Shift from initial "p-" to "h-" (e.g., "pālu" -> "hālu", "puli" -> "huli")',
      'Disappearance of archaic letters ಱ and ೞ into regular ರ and ಳ',
      'Rise of native meters: Vachana prose-poetry, Bhamini and Vardhaka Shatpadi',
    ],
    keyFeaturesKn: [
      'ಆದಿ "ಪ" ಕಾರವು "ಹ" ಕಾರವಾಗಿ ಬದಲಾದ ಪ್ರಮುಖ ಕಾಲ ("ಪಾಲು" -> "ಹಾಲು", "ಪುಲಿ" -> "ಹುಲಿ")',
      'ಶಕಟರೇಫ (ಱ) ಮತ್ತು ಕುಳ (ೞ) ಅಕ್ಷರಗಳು ಸಾಮಾನ್ಯ ರ ಮತ್ತು ಳ ದಲ್ಲಿ ವಿಲೀನವಾದವು',
      'ದೇಸಿ ಛಂದಸ್ಸುಗಳ ಉದಯ: ವಚನ ಶೈಲಿ, ಭಾಮಿನಿ ಮತ್ತು ವಾರ್ಧಕ ಷಟ್ಪದಿಗಳ ಆಳ್ವಿಕೆ',
    ],
    literatureExcerpt: {
      workEn: 'Vachana of Basaveshwara',
      workKn: 'ಬಸವಣ್ಣನವರ ವಚನ',
      authorEn: 'Basavanna (12th Century)',
      authorKn: 'ಜಗಜ್ಯೋತಿ ಬಸವಣ್ಣ (12ನೇ ಶತಮಾನ)',
      originalText: 'ಉಳ್ಳವರು ಶಿವಾಲಯ ಮಾಡುವರು ನಾನೇನ ಮಾಡುವೆ ಬಡವನಯ್ಯಾ\nಎನ್ನ ಕಾಲೇ ಕಂಬ, ದೇಹವೇ ದೇಗುಲ, ಶಿರವೇ ಹೊನ್ನ ಕಳಶವಯ್ಯಾ',
      modernTranslation:
        'ಸಂಪತ್ತು ಇರುವವರು ಕಲ್ಲಿನ ಶಿವಾಲಯವನ್ನು ಕಟ್ಟಿಸುತ್ತಾರೆ; ಬಡವನಾದ ನಾನು ಏನು ಮಾಡಲಿ? ನನ್ನ ಕಾಲೇ ಕಂಬಗಳು, ದೇಹವೇ ದೇವಾಲಯ, ಶಿರವೇ ಬಂಗಾರದ ಕಳಶ.',
      linguisticNoteEn:
        'Simple, crystal-clear spiritual vernacular accessible to every listener, discarding archaic courtly vocabulary.',
      linguisticNoteKn:
        'ಯಾವುದೇ ಕ್ಲಿಷ್ಟ ವ್ಯಾಕರಣವಿಲ್ಲದೆ ನೇರವಾಗಿ ಹೃದಯ ಮುಟ್ಟುವ ಸರಳ ಕನ್ನಡದ ಅದ್ಭುತ ವಚನ ರಚನೆ.',
    },
  },
  {
    id: 'hosagannada',
    stageNameEn: 'Modern Kannada (Hosagannada)',
    stageNameKn: 'ಹೊಸಗನ್ನಡ',
    periodEn: '19th Century to Present',
    periodKn: 'ಕ್ರಿ.ಶ. 19ನೇ ಶತಮಾನದಿಂದ ಇಂದಿನವರೆಗೆ',
    dynastyEn: 'Modern Democratic Era & Classical Language Status',
    dynastyKn: 'ಆಧುನಿಕ ಕರ್ನಾಟಕ ಮತ್ತು ಶಾಸ್ತ್ರೀಯ ಭಾಷಾ ಮಾನ್ಯತೆ',
    landmarkEn: 'Modern Press, Navodaya Renaissance & Classical Status (2008)',
    landmarkKn: 'ಮುದ್ರಣ ಕ್ರಾಂತಿ, ನವೋದಯ ಸಾಹಿತ್ಯ ಮತ್ತು ಶಾಸ್ತ್ರೀಯ ಭಾಷಾ ಸ್ಥಾನಮಾನ (2008)',
    image: heroHalmidiImg,
    imageCaptionEn: 'From stone steles to standardized 49-glyph print and digital Kannada archives',
    imageCaptionKn: 'ಶಿಲಾಶಾಸನಗಳಿಂದ 49 ವರ್ಣಮಾಲೆಯ ಮುದ್ರಣ ಮತ್ತು ಡಿಜಿಟಲ್ ಕನ್ನಡ ಸಂರಕ್ಷಣೆಗೆ ಪಯಣ',
    carvingTechniqueEn:
      'Transition from lithographed cast-metal movable typefaces to high-resolution optical archival conservation.',
    carvingTechniqueKn:
      'ಶಿಲಾಮುದ್ರಣ ಮತ್ತು ಲೋಹದ ಅಚ್ಚುಮೊಳೆಗಳಿಂದ ಆಧುನಿಕ ಡಿಜಿಟಲ್ ಯೂನಿಕೋಡ್ ಹಾಗೂ ದೃಶ್ಯ ಸಂರಕ್ಷಣೆಗೆ ವಿಕಾಸ.',
    descriptionEn:
      'Contemporary Kannada enriched by printing technology, global lexicon, eight Jnanpith awards, and official recognition by the Government of India as a Classical Language of India.',
    descriptionKn:
      'ಮುದ್ರಣ ಯಂತ್ರಗಳ ಆಗಮನ, ನವೋದಯ ಸಾಹಿತ್ಯದ ಉಚ್ಛ್ರಾಯ, ಎಂಟು ಜ್ಞಾನಪೀಠ ಪ್ರಶಸ್ತಿಗಳ ಗರಿಮೆ ಮತ್ತು ಭಾರತ ಸರ್ಕಾರದಿಂದ ಅಧಿಕೃತ ಶಾಸ್ತ್ರೀಯ ಭಾಷಾ ಸ್ಥಾನಮಾನ ಪಡೆದ ಆಧುನಿಕ ಕನ್ನಡ.',
    keyFeaturesEn: [
      'Standardized modern orthography with 49 Varnamala characters',
      'Richest modern literary traditions: Navodaya, Pragatisheela, Navya, and Bandaya',
      'Designation as an official Classical Language of India in 2008',
    ],
    keyFeaturesKn: [
      '49 ವರ್ಣಮಾಲೆ ಅಕ್ಷರಗಳೊಂದಿಗೆ ಪ್ರಮಾಣೀಕೃತವಾದ ಆಧುನಿಕ ಲಿಪಿ',
      'ಜ್ಞಾನಪೀಠ ಪುರಸ್ಕೃತ ಸಾಹಿತ್ಯ ಪ್ರಕಾರಗಳು: ನವೋದಯ, ಪ್ರಗತಿಶೀಲ, ನವ್ಯ ಮತ್ತು ಬಂಡಾಯ',
      '2008ರಲ್ಲಿ ಭಾರತ ಸರ್ಕಾರದಿಂದ ಅಧಿಕೃತ ಶಾಸ್ತ್ರೀಯ ಭಾಷೆ (Classical Language) ಎಂದು ಘೋಷಣೆ',
    ],
    literatureExcerpt: {
      workEn: 'Naada Geethe (Jaya Bharata Jananiya Tanujate)',
      workKn: 'ನಾಡಗೀತೆ (ಜಯ ಭಾರತ ಜನನಿಯ ತನುಜಾತೆ)',
      authorEn: 'Rashtrakavi Kuvempu',
      authorKn: 'ರಾಷ್ಟ್ರಕವಿ ಕುವೆಂಪು',
      originalText: 'ಜಯ ಭಾರತ ಜನನಿಯ ತನುಜಾತೆ,\nಜಯ ಹೇ ಕರ್ನಾಟಕ ಮಾತೆ!\nಜಯ ಸುಂದರ ನದಿ ವನಗಳ ನಾಡೇ,\nಜಯ ಹೇ ರಸಋಷಿಗಳ ಬೀಡೇ!',
      modernTranslation:
        'ಭಾರತ ಮಾತೆಯ ಪುತ್ರಿಯಾದ ಕರ್ನಾಟಕ ಮಾತೆಗೆ ಜಯವಾಗಲಿ! ಸುಂದರವಾದ ನದಿ, ಅರಣ್ಯಗಳಿಂದ ಕಂಗೊಳಿಸುವ ರಸಋಷಿಗಳ ತಾಣವಾದ ನಾಡಿಗೆ ಜಯವಾಗಲಿ!',
      linguisticNoteEn:
        'Celebrates the majestic synthesis of classical heritage, nature, and modern universal consciousness.',
      linguisticNoteKn:
        'ಪ್ರಾಚೀನ ಪರಂಪರೆ ಮತ್ತು ಆಧುನಿಕ ವಿಶ್ವಮಾನವ ಸಂದೇಶವನ್ನು ಒಗ್ಗೂಡಿಸಿದ ಕರ್ನಾಟಕದ ಅಧಿಕೃತ ನಾಡಗೀತೆ.',
    },
  },
];

// Glyphs Evolution Data for the 4 Stages
export const GLYPH_EVOLUTION = [
  {
    letter: 'Ka',
    letterKn: 'ಕ',
    stages: [
      { era: 'Kadamba (450 CE)', glyph: '✛', note: 'Cross form' },
      { era: 'Chalukya (700 CE)', glyph: 'ꕦ', note: 'Curved base' },
      { era: 'Hoysala (1200 CE)', glyph: 'ೞ', note: 'Looped round' },
      { era: 'Modern (Present)', glyph: 'ಕ', note: 'Standard modern' },
    ],
  },
  {
    letter: 'Ra',
    letterKn: 'ರ',
    stages: [
      { era: 'Kadamba (450 CE)', glyph: '|', note: 'Vertical stroke' },
      { era: 'Chalukya (700 CE)', glyph: '𐨪', note: 'Chevron hook' },
      { era: 'Hoysala (1200 CE)', glyph: 'ర', note: 'Open arc' },
      { era: 'Modern (Present)', glyph: 'ರ', note: 'Closed circle' },
    ],
  },
  {
    letter: 'Ma',
    letterKn: 'ಮ',
    stages: [
      { era: 'Kadamba (450 CE)', glyph: '𑀫', note: 'Horseshoe' },
      { era: 'Chalukya (700 CE)', glyph: '𑌮', note: 'Horned square' },
      { era: 'Hoysala (1200 CE)', glyph: 'ಮ', note: 'Looped knot' },
      { era: 'Modern (Present)', glyph: 'ಮ', note: 'Standard modern' },
    ],
  },
];

interface AncientKannadaJourneyProps {
  language: Language;
}

export function AncientKannadaJourney({ language }: AncientKannadaJourneyProps) {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [selectedGlyphIdx, setSelectedGlyphIdx] = useState(0);

  const currentStage = TIMELINE_STAGES[activeStageIdx];
  const currentGlyph = GLYPH_EVOLUTION[selectedGlyphIdx];

  return (
    <section
      id="timeline-section"
      className="py-20 bg-[#F8F3E8] border-b border-[#C49A45]/30 relative overflow-hidden"
    >
      <ParallaxLayer
        ariaHidden
        offsetY={48}
        className="absolute inset-0 heritage-atmosphere pointer-events-none opacity-55"
      />
      <ArchitecturalLightRays tone="gold" />
      <GoldenDustField tone="gold" count={9} />
      <FloatingHeritageMotif
        variant="mandala"
        positionClassName="top-12 right-8 hidden md:block opacity-60"
        parallaxOffset={62}
      />
      <FloatingHeritageMotif
        variant="glyph"
        glyphText="ೞ"
        positionClassName="bottom-20 left-8 hidden lg:block"
        parallaxOffset={46}
        reverse
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <CinematicReveal variant="curtain" className="text-center max-w-3xl mx-auto space-y-4 mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EFE3CD] border border-[#C49A45]/40 text-xs font-bold text-[#713B36] uppercase tracking-wider">
            <History className="w-3.5 h-3.5 text-[#C49A45]" />
            <span>
              {language === 'kn' ? 'ಲಿಪಿ ಮತ್ತು ಭಾಷಾ ವಿಕಾಸ' : 'Journey Through Ancient Kannada'}
            </span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#292821]">
            {language === 'kn' ? 'ಪ್ರಾಚೀನ ಕನ್ನಡದ ವಿಕಾಸ ಯಾತ್ರೆ' : 'Journey Through Ancient Kannada'}
          </h2>

          <div className="flex justify-center">
            <GoldRuleDraw className="h-0.5 w-24 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />
          </div>

          <p className="text-base text-[#594638] font-medium leading-relaxed">
            {language === 'kn'
              ? 'ಕ್ರಿ.ಶ. 5ನೇ ಶತಮಾನದ ಹಲ್ಮಿಡಿ ಶಾಸನದಿಂದ ಹಿಡಿದು ಇಂದಿನ ಶಾಸ್ತ್ರೀಯ ಭಾಷೆಯವರೆಗೆ ಕನ್ನಡ ಲಿಪಿ, ವ್ಯಾಕರಣ ಮತ್ತು ಸಾಹಿತ್ಯದ 1600 ವರ್ಷಗಳ ಕಾಲಾನುಕ್ರಮ ಬೆಳವಣಿಗೆ.'
              : 'Explore the 16-century evolution of Kannada script, phonetics, and immortal literary movements from the 5th-century Kadamba steles to modern classical glory.'}
          </p>
        </CinematicReveal>

        {/* Interactive Timeline Stepper with Connected Progress Rail */}
        <div className="relative mb-10">
          <div aria-hidden="true" className="hidden md:block absolute top-1/2 left-[10%] right-[10%] -translate-y-1/2 z-0">
            <GoldRuleDraw className="w-full h-[2px] rounded-full bg-gradient-to-r from-[#C49A45]/30 via-[#C49A45] to-[#A95636]/40" />
          </div>
          <div className="heritage-perspective grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10">
            {TIMELINE_STAGES.map((stage, idx) => {
              const isActive = activeStageIdx === idx;
              return (
                <motion.button
                  key={stage.id}
                  type="button"
                  initial={{ opacity: 0, y: 28, scale: 0.94, rotateX: 6 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                  viewport={BIDIRECTIONAL_VIEWPORT}
                  transition={{ duration: 0.54, delay: idx * 0.09, ease: HERITAGE_EASE }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.985 }}
                  style={{ transformPerspective: 1100 }}
                  onClick={() => setActiveStageIdx(idx)}
                  className={`heritage-shine heritage-3d-card p-4 rounded-xl text-left border flex flex-col justify-between space-y-2 ${
                    isActive
                      ? 'bg-[#713B36] text-[#F8F3E8] border-[#A95636] shadow-md'
                      : 'bg-[#EFE3CD]/90 hover:bg-[#EFE3CD] border-[#C49A45]/35 text-[#292821] hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        isActive ? 'bg-[#C49A45] text-[#292821]' : 'bg-[#E8D7B8] text-[#713B36]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        isActive ? 'text-[#E8D7B8]' : 'text-[#A95636]'
                      }`}
                    >
                      {language === 'kn' ? stage.periodKn.split('–')[0] : stage.periodEn.split('–')[0]}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold leading-tight">
                      {language === 'kn' ? stage.stageNameKn : stage.stageNameEn}
                    </h3>
                    <p
                      className={`text-[11px] mt-1 line-clamp-1 ${
                        isActive ? 'text-[#E8D7B8]' : 'text-[#594638]'
                      }`}
                    >
                      {language === 'kn' ? stage.landmarkKn : stage.landmarkEn}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Selected Stage Detail Showcase */}
        <ScrollDepthStage scaleEdges={[0.98, 1, 0.99]} yEdges={[16, 0, -10]}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStage.id}
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.985 }}
              transition={{ duration: 0.36, ease: HERITAGE_EASE }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-14"
            >
              {/* Left: Authentic Inscription Photo, Stone-Carving Technique & Linguistic Features */}
              <div className="lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-[#EFE3CD]/90 border border-[#C49A45]/40 space-y-5 shadow-sm">
              {/* Authentic Epigraphic Specimen Photograph */}
              <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-[#C49A45]/50 bg-[#292821] shadow-xs group">
                <CinematicImageFrame className="w-full h-full" parallaxOffset={16}>
                  <img
                    src={currentStage.image}
                    alt={currentStage.imageCaptionEn}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700"
                  />
                </CinematicImageFrame>
                <div className="absolute inset-0 bg-gradient-to-t from-[#292821]/85 via-[#292821]/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-3 inset-x-4 text-[#F8F3E8]">
                  <p className="text-[11px] font-bold text-[#E8D7B8] uppercase tracking-wider">
                    {language === 'kn' ? currentStage.landmarkKn : currentStage.landmarkEn}
                  </p>
                  <p className="text-xs font-medium text-[#F8F3E8]/95 mt-0.5 line-clamp-1">
                    {language === 'kn' ? currentStage.imageCaptionKn : currentStage.imageCaptionEn}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#A95636]">
                  {language === 'kn' ? currentStage.dynastyKn : currentStage.dynastyEn}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#292821]">
                  {language === 'kn' ? currentStage.stageNameKn : currentStage.stageNameEn}
                </h3>
                <p className="text-xs font-bold text-[#713B36] tabular-nums">
                  {language === 'kn' ? currentStage.periodKn : currentStage.periodEn} ·{' '}
                  {language === 'kn' ? currentStage.landmarkKn : currentStage.landmarkEn}
                </p>
              </div>

              <p className="text-sm text-[#594638] leading-relaxed font-medium">
                {language === 'kn' ? currentStage.descriptionKn : currentStage.descriptionEn}
              </p>

              {/* Stone-Carving & Epigraphic Technique Callout */}
              <div className="p-3.5 rounded-xl bg-[#F8F3E8] border border-[#C49A45]/40 flex items-start gap-3">
                <Hammer className="w-4 h-4 text-[#A95636] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#713B36] block">
                    {language === 'kn' ? 'ಶಿಲಾ ಕೆತ್ತನೆ ಮತ್ತು ಲೇಖನ ತಂತ್ರ' : 'Stone-Carving & Epigraphic Medium'}
                  </span>
                  <p className="text-xs text-[#594638] font-medium leading-relaxed">
                    {language === 'kn'
                      ? currentStage.carvingTechniqueKn
                      : currentStage.carvingTechniqueEn}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#713B36]">
                  {language === 'kn' ? 'ಭಾಷಾ ಮತ್ತು ಲಿಪಿ ವೈಶಿಷ್ಟ್ಯಗಳು' : 'Key Linguistic & Epigraphic Traits'}
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-[#594638]">
                  {(language === 'kn'
                    ? currentStage.keyFeaturesKn
                    : currentStage.keyFeaturesEn
                  ).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#C49A45] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right: Literature Specimen & Modern Translation */}
            <div className="lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-[#F8F3E8] border-2 border-[#C49A45]/60 space-y-5 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C49A45]/25 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#A95636]">
                    {language === 'kn' ? 'ಯುಗದ ಸಾಹಿತ್ಯಿಕ ನಿದರ್ಶನ' : 'Literary Specimen of the Era'}
                  </span>
                  <h4 className="font-display text-lg font-bold text-[#292821]">
                    {language === 'kn'
                      ? currentStage.literatureExcerpt.workKn
                      : currentStage.literatureExcerpt.workEn}
                  </h4>
                  <p className="text-xs text-[#594638] font-medium">
                    {language === 'kn'
                      ? currentStage.literatureExcerpt.authorKn
                      : currentStage.literatureExcerpt.authorEn}
                  </p>
                </div>

                <SpeechCadenceToggle language={language} />
              </div>

              {/* Original Text Box */}
              <div className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#713B36]">
                    {language === 'kn' ? 'ಮೂಲ ಪಠ್ಯ / ಶಾಸನ' : 'Original Text / Inscription Verse'}
                  </span>
                  <SpeakSnippetButton
                    snippetId={`journey-${currentStage.id}-orig`}
                    text={currentStage.literatureExcerpt.originalText}
                    language={language}
                    labelEn="Listen Ancient"
                    labelKn="ಮೂಲ ಕೇಳಿ"
                    tone="terracotta"
                  />
                </div>
                <p className="font-kannada text-base sm:text-lg text-[#292821] whitespace-pre-wrap leading-relaxed font-semibold">
                  {currentStage.literatureExcerpt.originalText}
                </p>
              </div>

              {/* Modern Kannada Translation Box */}
              <div className="p-4 rounded-xl bg-[#F8F3E8] border border-[#713B36]/30 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#A95636]">
                    {language === 'kn' ? 'ಆಧುನಿಕ ಕನ್ನಡ ಭಾವಾರ್ಥ' : 'Modern Kannada Translation'}
                  </span>
                  <SpeakSnippetButton
                    snippetId={`journey-${currentStage.id}-mod`}
                    text={currentStage.literatureExcerpt.modernTranslation}
                    language={language}
                    labelEn="Listen Modern"
                    labelKn="ಆಧುನಿಕ ಕೇಳಿ"
                    tone="olive"
                  />
                </div>
                <p className="font-kannada-sans text-sm sm:text-base text-[#594638] leading-relaxed font-medium">
                  {currentStage.literatureExcerpt.modernTranslation}
                </p>
              </div>

              {/* Linguistic Commentary */}
              <div className="p-3 rounded-lg bg-[#EFE3CD]/30 text-xs text-[#713B36] font-semibold border-l-3 border-[#C49A45]">
                <span className="font-bold">✦ </span>
                {language === 'kn'
                  ? currentStage.literatureExcerpt.linguisticNoteKn
                  : currentStage.literatureExcerpt.linguisticNoteEn}
              </div>
            </div>
            </motion.div>
          </AnimatePresence>
        </ScrollDepthStage>

        {/* Script Evolution Comparison Tool (Alphabet Glyphs) */}
        <CinematicReveal
          variant="rise"
          className="p-6 sm:p-8 rounded-2xl bg-[#EFE3CD] border border-[#C49A45]/40 shadow-sm space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#A95636]">
                {language === 'kn' ? 'ಅಕ್ಷರ ವಿಕಾಸ ಉಪಕರಣ' : 'Kannada Script Paleographic Evolution'}
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#292821]">
                {language === 'kn'
                  ? 'ಕನ್ನಡ ಅಕ್ಷರಗಳು ಕಾಲಕ್ರಮೇಣ ಹೇಗೆ ಬದಲಾದವು?'
                  : 'How Did Kannada Glyphs Transform Over 1600 Years?'}
              </h3>
            </div>

            {/* Select Letter Tabs with Shared Spring Pill */}
            <div className="flex items-center gap-2">
              {GLYPH_EVOLUTION.map((item, idx) => {
                const isSelected = selectedGlyphIdx === idx;
                return (
                  <button
                    key={item.letter}
                    type="button"
                    onClick={() => setSelectedGlyphIdx(idx)}
                    className={`relative px-3.5 py-1.5 rounded-lg text-sm font-bold font-kannada transition-colors ${
                      isSelected
                        ? 'text-[#F8F3E8]'
                        : 'bg-[#F8F3E8] text-[#594638] hover:bg-[#E8D7B8] border border-[#C49A45]/40'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="glyph-letter-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-[#713B36] shadow-xs -z-0"
                      />
                    )}
                    <span className="relative z-10">
                      ಅಕ್ಷರ ‘{item.letterKn}’ ({item.letter})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Glyph Stages Row */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentGlyph.letter}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: HERITAGE_EASE }}
              className="heritage-perspective grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              {currentGlyph.stages.map((stg, idx) => (
                <motion.div
                  key={`${currentGlyph.letter}-${idx}`}
                  initial={{ opacity: 0, y: 20, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.42, delay: idx * 0.08, ease: HERITAGE_EASE }}
                  whileHover={{ y: -7, scale: 1.03 }}
                  className="heritage-shine heritage-3d-card p-5 rounded-xl bg-[#F8F3E8] border border-[#C49A45]/35 flex flex-col items-center justify-center text-center space-y-2 hover:border-[#A95636] hover:shadow-lg"
                >
                  <span className="text-[11px] font-bold text-[#713B36] uppercase tracking-wider">
                    {stg.era}
                  </span>

                  <div className="w-16 h-16 rounded-xl bg-[#EFE3CD] flex items-center justify-center text-3xl font-display font-bold text-[#292821] shadow-inner">
                    {stg.glyph}
                  </div>

                  <span className="text-xs text-[#594638] font-semibold">{stg.note}</span>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </CinematicReveal>
      </div>
    </section>
  );
}
