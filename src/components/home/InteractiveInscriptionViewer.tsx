import { useState, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  BookOpenCheck,
  Box,
  Compass,
  Image as ImageIcon,
  Landmark,
  Move,
  RotateCcw,
  ScanSearch,
  Sparkles,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Language } from '../../types/inscription';
import { InscriptionSlab3D, type StoneSpecimen3DConfig } from '../three/InscriptionSlab3D';
import {
  ArchitecturalLightRays,
  CinematicReveal,
  Exhibition3DCard,
  FloatingHeritageMotif,
  GoldenDustField,
  GoldRuleDraw,
  HERITAGE_EASE,
} from '../motion/HeritageMotion';
import halmidiImg from '../../assets/images/inscription_halmidi_1795080555185.jpg';
import badamiImg from '../../assets/images/inscription_badami_1795080555628.jpg';
import talagundaImg from '../../assets/images/inscription_talagunda_1795080555858.jpg';

interface InscriptionHotspot {
  id: string;
  xPct: number;
  yPct: number;
  ancientChars: string;
  modernKannada: string;
  labelEn: string;
  labelKn: string;
  detailEn: string;
  detailKn: string;
}

interface ViewerSpecimen extends StoneSpecimen3DConfig {
  libraryId: string;
  shortTitleEn: string;
  shortTitleKn: string;
  titleKn: string;
  periodKn: string;
  dynastyEn: string;
  dynastyKn: string;
  scriptEn: string;
  scriptKn: string;
  hotspots: InscriptionHotspot[];
}

const VIEWER_SPECIMENS: ViewerSpecimen[] = [
  {
    id: 'halmidi-viewer',
    libraryId: 'halmidi-shasana',
    shortTitleEn: 'Halmidi Stele · c. 450',
    shortTitleKn: 'ಹಲ್ಮಿಡಿ · ಕ್ರಿ.ಶ. 450',
    titleEn: 'Halmidi Shasana Sandstone Stele',
    titleKn: 'ಹಲ್ಮಿಡಿ ಶಿಲಾಶಾಸನ',
    periodEn: 'c. 450 CE',
    periodKn: 'ಕ್ರಿ.ಶ. ಸುಮಾರು 450',
    dynastyEn: 'Kadamba Dynasty (Kakusthavarma)',
    dynastyKn: 'ಕದಂಬ ವಂಶ (ಕಾಕುಸ್ಥವರ್ಮ)',
    scriptEn: 'Purvada Halegannada · Kadamba Box-Headed',
    scriptKn: 'ಪೂರ್ವದ ಹಳೆಗನ್ನಡ · ಕದಂಬ ಲಿಪಿ',
    photoSrc: halmidiImg,
    paletteKey: 'halmidi',
    kannadaLines: [
      'ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಙ್ಗ',
      'ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್',
      'ತ್ಯಾಗಸಮ್ಪನ್ನನ್ ಕಕುಸ್ಥ',
      'ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ',
      'ಕೊಟ್ಟಾರ್ · ಕದಂಬ ವಂಶ',
    ],
    hotspots: [
      {
        id: 'halmidi-invoc',
        xPct: 36,
        yPct: 30,
        ancientChars: 'ಜಯತಿ ಶ್ರೀ ಪರಿಷ್ವಙ್ಗ ಶಾರ್ಙ್ಗವ್ಯಾನತಿರಚ್ಯುತಃ',
        modernKannada: 'ಶ್ರೀಯನ್ನು ಆಲಿಂಗಿಸಿದ ಅಚ್ಯುತನಿಗೆ (ವಿಷ್ಣುವಿಗೆ) ಜಯವಾಗಲಿ',
        labelEn: 'Lines 1–2 · Opening Invocation',
        labelKn: 'ಸಾಲು 1–2 · ಮಂಗಳಶ್ಲೋಕ',
        detailEn:
          'Engraved in deep square box-headed Kadamba characters opening with Sanskrit benedictions before transitioning into ancient Kannada prose.',
        detailKn:
          'ಸಂಸ್ಕೃತ ಮಂಗಳಶ್ಲೋಕದೊಂದಿಗೆ ಆರಂಭವಾಗಿ ನಂತರ ಪೂರ್ವದ ಹಳೆಗನ್ನಡ ಗದ್ಯಕ್ಕೆ ಹೊರಳುವ ಕದಂಬ ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ಲಿಪಿಯ ಕೆತ್ತನೆ.',
      },
      {
        id: 'halmidi-ruler',
        xPct: 58,
        yPct: 50,
        ancientChars: 'ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್ ತ್ಯಾಗಸಮ್ಪನ್ನನ್ ಕಕುಸ್ಥಭಟ್ಟೋರನ್',
        modernKannada: 'ತ್ಯಾಗಸಂಪನ್ನನಾದ ಕದಂಬ ದೊರೆ ಕಾಕುಸ್ಥಭಟ್ಟೋರನಿಗೆ ನಮಸ್ಕಾರ',
        labelEn: 'Lines 5–7 · Kadamba Sovereign Title',
        labelKn: 'ಸಾಲು 5–7 · ಕದಂಬ ದೊರೆಯ ಬಿರುದು',
        detailEn:
          'Preserves archaic "-an" masculine endings ("ಸಮ್ಪನ್ನನ್", "ಭಟ್ಟೋರನ್") characteristic of 5th-century Pre-Old Kannada morphology.',
        detailKn:
          'ಕ್ರಿ.ಶ. 5ನೇ ಶತಮಾನದ ಪೂರ್ವದ ಹಳೆಗನ್ನಡದ "-ಅನ್" ಪುಲ್ಲಿಂಗ ಪ್ರತ್ಯಯವನ್ನು ("ಸಮ್ಪನ್ನನ್", "ಭಟ್ಟೋರನ್") ಸ್ಪಷ್ಟವಾಗಿ ತೋರಿಸುತ್ತದೆ.',
      },
      {
        id: 'halmidi-grant',
        xPct: 45,
        yPct: 72,
        ancientChars: 'ಪಲ್ಮಡಿಉಂ ಮೂಳಿವಳ್ಳಿಉಂ ಕೊಟ್ಟಾರ್',
        modernKannada: 'ಪಲ್ಮಡಿ (ಹಲ್ಮಿಡಿ) ಮತ್ತು ಮೂಳಿವಳ್ಳಿ ಗ್ರಾಮಗಳನ್ನು ದಾನ ನೀಡಿದರು',
        labelEn: 'Lines 14–16 · Royal Village Grant',
        labelKn: 'ಸಾಲು 14–16 · ಗ್ರಾಮದಾನ ಉಲ್ಲೇಖ',
        detailEn:
          'Demonstrates the classic archaic initial "p-" in "ಪಲ್ಮಡಿ" (later softened to "ಹಲ್ಮಿಡಿ") and the ancient "-ಉಂ" conjunction marker.',
        detailKn:
          '"ಪಲ್ಮಡಿ" ಪದದ ಆದಿ "ಪ" ಕಾರ ಮುಂದೆ "ಹಲ್ಮಿಡಿ" ಆದ ಭಾಷಾ ಪರಿವರ್ತನೆ ಹಾಗೂ "-ಉಂ" ಸಮುಚ್ಚಯ ಪ್ರತ್ಯಯದ ಐತಿಹಾಸಿಕ ಸಾಕ್ಷಿ.',
      },
    ],
  },
  {
    id: 'badami-viewer',
    libraryId: 'kappe-arabhatta',
    shortTitleEn: 'Badami Cliff · c. 700',
    shortTitleKn: 'ಬಾದಾಮಿ · ಕ್ರಿ.ಶ. 700',
    titleEn: 'Badami Sandstone Cliff Inscription',
    titleKn: 'ಬಾದಾಮಿ ಬಂಡೆ ಶಾಸನ (ಕಪ್ಪೆ ಅರಭಟ್ಟ)',
    periodEn: 'c. 700 CE',
    periodKn: 'ಕ್ರಿ.ಶ. ಸುಮಾರು 700',
    dynastyEn: 'Badami Chalukyas',
    dynastyKn: 'ಬಾದಾಮಿ ಚಾಲುಕ್ಯರು',
    scriptEn: 'Halegannada · Early Tripadi Verse',
    scriptKn: 'ಹಳೆಗನ್ನಡ · ಪ್ರಥಮ ತ್ರಿಪದಿ ಕಾವ್ಯ',
    photoSrc: badamiImg,
    paletteKey: 'badami',
    kannadaLines: [
      'ಸಾಧುಗೆ ಸಾಧು ಮಾಧುರ್ಯಂಗೆ',
      'ಮಾಧುರ್ಯಂ ಬಾಧಿಪ್ಪ ಕಲಿಗೆ',
      'ಕಲಿಯುಗ ವಿಪರೀತನ್',
      'ಮಾಧವನೀತನ್ ಪೆಱನಲ್ಲ',
      'ಕಪ್ಪೆ ಅರಭಟ್ಟ · ಬಾದಾಮಿ',
    ],
    hotspots: [
      {
        id: 'badami-sadhu',
        xPct: 40,
        yPct: 36,
        ancientChars: 'ಸಾಧುಗೆ ಸಾಧು ಮಾಧುರ್ಯಂಗೆ ಮಾಧುರ್ಯಂ',
        modernKannada: 'ಸಜ್ಜನರಿಗೆ ಸಜ್ಜನನೂ, ಮೃದು ಸ್ವಭಾವದವರಿಗೆ ಮಾಧುರ್ಯವೂ',
        labelEn: 'Verse Line 1 · Moral Poise',
        labelKn: 'ತ್ರಿಪದಿ 1ನೇ ಸಾಲು · ಸಜ್ಜನಿಕೆ',
        detailEn:
          'Curved Chalukyan chisel strokes carved directly into Badami red sandstone cliffs celebrating warrior Kappe Arabhatta.',
        detailKn:
          'ಬಾದಾಮಿಯ ಕೆಂಪು ಮರಳುಗಲ್ಲಿನಲ್ಲಿ ಚಾಲುಕ್ಯ ಶೈಲಿಯ ದುಂಡನೆಯ ಅಕ್ಷರಗಳಲ್ಲಿ ಕೆತ್ತಲಾದ ಕನ್ನಡದ ಮೊದಲ ತ್ರಿಪದಿ ಪದ್ಯ.',
      },
      {
        id: 'badami-repha',
        xPct: 58,
        yPct: 65,
        ancientChars: 'ಬಾಧಿಪ್ಪ ಕಲಿಗೆ ಕಲಿಯುಗ ವಿಪರೀತನ್ · ಮಾಧವನೀತನ್ ಪೆಱನಲ್ಲ',
        modernKannada: 'ದುಷ್ಟರಿಗೆ ಕಲಿಯುಗದಂತೆ ಕಠಿಣ; ಇವನು ಸಾಕ್ಷಾತ್ ಮಾಧವನೇ ಹೊರತು ಬೇರೆಯವನಲ್ಲ',
        labelEn: 'Lines 2–3 · Archaic Glyph ಱ',
        labelKn: 'ಸಾಲು 2–3 · ಪ್ರಾಚೀನ ಶಕಟರೇಫ (ಱ)',
        detailEn:
          'Preserves the distinct Old Kannada letter ಱ (shakata repha) in "ಪೆಱನಲ್ಲ", showcasing pre-Kavirajamarga native poetic meter.',
        detailKn:
          '"ಪೆಱನಲ್ಲ" ಪದದಲ್ಲಿ ಪ್ರಾಚೀನ ಶಕಟರೇಫ (ಱ) ಅಕ್ಷರದ ಬಳಕೆ ಹಾಗೂ ಕವಿರಾಜಮಾರ್ಗಪೂರ್ವ ದೇಸಿ ಛಂದಸ್ಸಿನ ಸೊಗಸು.',
      },
    ],
  },
  {
    id: 'talagunda-viewer',
    libraryId: 'talagunda-pillar',
    shortTitleEn: 'Talagunda Pillar · c. 460',
    shortTitleKn: 'ತಾಳಗುಂದ · ಕ್ರಿ.ಶ. 460',
    titleEn: 'Talagunda Royal Kadamba Pillar',
    titleKn: 'ತಾಳಗುಂದ ಕದಂಬ ಸ್ತಂಭ ಶಾಸನ',
    periodEn: 'c. 455–470 CE',
    periodKn: 'ಕ್ರಿ.ಶ. 455–470',
    dynastyEn: 'Kadamba Dynasty (Shantivarma)',
    dynastyKn: 'ಕದಂಬ ವಂಶ (ಶಾಂತಿವರ್ಮ)',
    scriptEn: 'Box-Headed Kadamba Pillar Script',
    scriptKn: 'ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ಕದಂಬ ಸ್ತಂಭ ಲಿಪಿ',
    photoSrc: talagundaImg,
    paletteKey: 'talagunda',
    kannadaLines: [
      'ಮಯೂರಶರ್ಮ · ಕದಂಬ ಮೂಲ',
      'ಸ್ಥಾನಕುಂದೂರು ಪ್ರಣವೇಶ್ವರ',
      'ಶಾಂತಿವರ್ಮ ನೃಪತಿ ಶಾಸನ',
      'ಕವಿ ಕುಬ್ಜ ರಚಿತ ಪದ್ಯ',
      'ಪೆಟ್ಟಿಗೆ ತಲೆಯ ಲಿಪಿ',
    ],
    hotspots: [
      {
        id: 'talagunda-mayura',
        xPct: 48,
        yPct: 38,
        ancientChars: 'ಮಯೂರಶರ್ಮ · ಸ್ಥಾನಕುಂದೂರು ಪ್ರಣವೇಶ್ವರ',
        modernKannada: 'ಕದಂಬ ವಂಶದ ಮೂಲಪುರುಷ ಮಯೂರಶರ್ಮ ಮತ್ತು ತಾಳಗುಂದ ಪ್ರಣವೇಶ್ವರ',
        labelEn: 'Upper Column · Kadamba Origin',
        labelKn: 'ಸ್ತಂಭದ ಮೇಲ್ಭಾಗ · ಕದಂಬ ಉಗಮ',
        detailEn:
          'Composed by royal poet Kubja on an octagonal granite pillar chronicling Mayurasharma’s founding of Karnataka’s first native kingdom.',
        detailKn:
          'ಕವಿ ಕುಬ್ಜ ರಚಿಸಿದ ಈ ಶಾಸನವು ಕರ್ನಾಟಕದ ಪ್ರಥಮ ಸ್ವತಂತ್ರ ರಾಜವಂಶವಾದ ಕದಂಬ ಸಾಮ್ರಾಜ್ಯದ ಸ್ಥಾಪನೆಯನ್ನು ದಾಖಲಿಸುತ್ತದೆ.',
      },
      {
        id: 'talagunda-sermon',
        xPct: 52,
        yPct: 68,
        ancientChars: 'ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ಗ್ರಾನೈಟ್ ಕೆತ್ತನೆ (Box-Headed Serif)',
        modernKannada: 'ಕನ್ನಡ-ತೆಲುಗು ಲಿಪಿಗಳ ವಿಕಾಸಕ್ಕೆ ಮೂಲವಾದ ಪ್ರಾಚೀನ ಬ್ರಾಹ್ಮಿ-ಕದಂಬ ಲಿಪಿ',
        labelEn: 'Lower Column · Paleographic Form',
        labelKn: 'ಸ್ತಂಭದ ಕೆಳಭಾಗ · ಲಿಪಿ ರಚನೆ',
        detailEn:
          'Notice the crisp square head-marks ("box-heads") atop vertical strokes, a signature paleographic bridge from Brahmi to early Kannada.',
        detailKn:
          'ಅಕ್ಷರಗಳ ತಲೆಯ ಮೇಲಿರುವ ಚೌಕಾಕಾರದ ಶಿರೋರೇಖೆಗಳು ಬ್ರಾಹ್ಮಿಯಿಂದ ಪ್ರಾಚೀನ ಕನ್ನಡ ಲಿಪಿಗೆ ಆದ ವಿಕಾಸವನ್ನು ತೋರಿಸುತ್ತವೆ.',
      },
    ],
  },
];

interface InteractiveInscriptionViewerProps {
  language: Language;
  onStartUpload: () => void;
  onExploreHalmidi: () => void;
  onOpenLearning: () => void;
  onOpenLibrary: () => void;
  onSelectInscription: (id: string) => void;
}

export function InteractiveInscriptionViewer({
  language,
  onStartUpload,
  onExploreHalmidi,
  onOpenLearning,
  onOpenLibrary,
  onSelectInscription,
}: InteractiveInscriptionViewerProps) {
  const [specimenIdx, setSpecimenIdx] = useState(0);
  const [viewerMode, setViewerMode] = useState<'3d' | '2d'>('3d');
  const [rakingLight, setRakingLight] = useState(true);
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [resetSignal, setResetSignal] = useState(0);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(
    VIEWER_SPECIMENS[0].hotspots[0].id
  );
  const [isPanning, setIsPanning] = useState(false);
  const panOriginRef = useRef({ startX: 0, startY: 0, baseX: 0, baseY: 0 });

  const specimen = VIEWER_SPECIMENS[specimenIdx];
  const activeHotspot =
    specimen.hotspots.find((h) => h.id === selectedHotspotId) || specimen.hotspots[0];

  const handleSelectSpecimen = (idx: number) => {
    setSpecimenIdx(idx);
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
    setSelectedHotspotId(VIEWER_SPECIMENS[idx].hotspots[0].id);
  };

  const handleSelectHotspotById = (hotspotId: string) => {
    const hs = specimen.hotspots.find((h) => h.id === hotspotId);
    if (!hs) return;
    setSelectedHotspotId(hs.id);
    const targetZoom = viewerMode === '3d' ? 1.45 : 1.75;
    setZoom(targetZoom);
    const offsetX = (50 - hs.xPct) * 3.2;
    const offsetY = (50 - hs.yPct) * 2.4;
    setPan({
      x: Math.max(-160, Math.min(160, offsetX)),
      y: Math.max(-130, Math.min(130, offsetY)),
    });
  };

  const handleResetView = () => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
    setResetSignal((s) => s + 1);
  };

  const handlePointerDown2D = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsPanning(true);
    panOriginRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      baseX: pan.x,
      baseY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove2D = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    const dx = e.clientX - panOriginRef.current.startX;
    const dy = e.clientY - panOriginRef.current.startY;
    const maxPan = (zoom - 1) * 220 + 60;
    setPan({
      x: Math.max(-maxPan, Math.min(maxPan, panOriginRef.current.baseX + dx)),
      y: Math.max(-maxPan, Math.min(maxPan, panOriginRef.current.baseY + dy)),
    });
  };

  const handlePointerUp2D = () => {
    setIsPanning(false);
  };

  const routeActions = [
    {
      id: 'explore-inscriptions',
      Icon: Landmark,
      titleEn: 'Explore Ancient Inscriptions',
      titleKn: 'ಪ್ರಾಚೀನ ಶಾಸನಗಳನ್ನು ಅನ್ವೇಷಿಸಿ',
      descEn: 'Browse documented Kadamba, Chalukya, Rashtrakuta & Hoysala stone archives.',
      descKn: 'ಕದಂಬ, ಚಾಲುಕ್ಯ, ರಾಷ್ಟ್ರಕೂಟ ಮತ್ತು ಹೊಯ್ಸಳ ಶಾಸನ ಸಂಗ್ರಹವನ್ನು ವೀಕ್ಷಿಸಿ.',
      onClick: onOpenLibrary,
    },
    {
      id: 'discover-halmidi',
      Icon: Compass,
      titleEn: 'Discover Halmidi Shasana',
      titleKn: 'ಹಲ್ಮಿಡಿ ಶಾಸನವನ್ನು ಅರಿಯಿರಿ',
      descEn: 'Open the full 450 CE Halmidi record, line-by-line text & glossary.',
      descKn: 'ಕ್ರಿ.ಶ. 450ರ ಹಲ್ಮಿಡಿ ಶಾಸನದ ಸಂಪೂರ್ಣ ಪಾಠ ಮತ್ತು ವಿವರಗಳನ್ನು ತೆರೆಯಿರಿ.',
      onClick: onExploreHalmidi,
    },
    {
      id: 'understand-old-kannada',
      Icon: BookOpenCheck,
      titleEn: 'Understand Old Kannada',
      titleKn: 'ಹಳೆಗನ್ನಡವನ್ನು ಕಲಿಯಿರಿ',
      descEn: 'Study Halegannada vocabulary, phonetic shifts, flashcards & quizzes.',
      descKn: 'ಹಳೆಗನ್ನಡ ಪದಕೋಶ, ಧ್ವನಿ ಬದಲಾವಣೆ, ಫ್ಲ್ಯಾಶ್‌ಕಾರ್ಡ್ ಮತ್ತು ರಸಪ್ರಶ್ನೆ.',
      onClick: onOpenLearning,
    },
    {
      id: 'read-interpret',
      Icon: ScanSearch,
      titleEn: 'Read and Interpret Inscriptions',
      titleKn: 'ಶಾಸನ ಓದಿ ಮತ್ತು ಅನುವಾದಿಸಿ',
      descEn: 'Upload a stone photograph for OpenCV enhancement & modern Kannada reading.',
      descKn: 'ಶಾಸನದ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಆಧುನಿಕ ಕನ್ನಡಕ್ಕೆ ಅನುವಾದಿಸಿ.',
      onClick: onStartUpload,
    },
  ];

  return (
    <section
      id="inscriptions-section"
      className="py-24 bg-[#F8F3E8] border-b border-[#C49A45]/35 relative overflow-hidden"
    >
      <ArchitecturalLightRays tone="gold" />
      <GoldenDustField tone="gold" count={10} />
      <FloatingHeritageMotif
        variant="mandala"
        positionClassName="top-12 -right-12 hidden md:block opacity-55"
        parallaxOffset={66}
      />
      <FloatingHeritageMotif
        variant="glyph"
        glyphText="ಱ"
        positionClassName="bottom-16 left-8 hidden lg:block"
        parallaxOffset={48}
        reverse
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        {/* Editorial Section Heading */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <CinematicReveal variant="slide-left" className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#A95636] uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5 text-[#C49A45]" />
              <span>
                {language === 'kn'
                  ? '3D ಪ್ರಾಚೀನ ಕನ್ನಡ ಶಿಲಾಶಾಸನ ಪರಿಶೀಲಕ'
                  : 'Interactive 3D Inscription Experience'}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#292821] leading-tight">
              {language === 'kn'
                ? 'ಕಲ್ಲುಗಳಲ್ಲಿ ಜೀವಂತವಾಗಿರುವ ಕನ್ನಡದ ಆದಿ ಅಕ್ಷರಗಳು'
                : 'Sixteen Centuries of Kannada Carved in Living Stone'}
            </h2>
            <GoldRuleDraw className="h-0.5 w-24 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />
          </CinematicReveal>

          <CinematicReveal variant="slide-right" delay={0.08} className="lg:col-span-5">
            <p
              className={`text-base text-[#594638] font-medium leading-relaxed ${
                language === 'kn' ? 'font-kannada-sans' : ''
              }`}
            >
              {language === 'kn'
                ? 'ಶಿಲಾಶಾಸನವನ್ನು 3D ನಲ್ಲಿ ತಿರುಗಿಸಿ, ರೇಕಿಂಗ್ ಬೆಳಕಿನಲ್ಲಿ ಕೆತ್ತನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಜೂಮ್ ಮಾಡಿ ಮತ್ತು ಅಕ್ಷರಗಳ ವಿವರಗಳನ್ನು ಓದಿ.'
                : 'Orbit the carved 3D stone slab, sweep museum raking light over incised glyphs, zoom close, or switch to original stone photography.'}
            </p>
          </CinematicReveal>
        </div>

        {/* Interactive 3D & 2D Stone Inspector */}
        <CinematicReveal
          variant="scale-depth"
          className="rounded-[28px] border-2 border-[#C49A45]/55 bg-[#EFE3CD]/75 p-4 sm:p-6 lg:p-8 shadow-[0_24px_50px_-14px_rgba(89,70,56,0.22)] space-y-6"
        >
          {/* Specimen Switcher & Single-Row Controls Bar */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 border-b border-[#C49A45]/30 pb-5">
            <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
              {VIEWER_SPECIMENS.map((item, idx) => {
                const isSelected = specimenIdx === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSpecimen(idx)}
                    className={`relative px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'text-[#FFF9ED]'
                        : 'bg-[#F8F3E8] text-[#594638] hover:bg-[#E8D7B8] border border-[#C49A45]/40'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="inscription-viewer-specimen"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-[#713B36] shadow-xs -z-0"
                      />
                    )}
                    <span className="relative z-10">
                      {language === 'kn' ? item.shortTitleKn : item.shortTitleEn}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 3D/2D Mode Toggle, Raking Light & Zoom Toolbar */}
            <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 self-start xl:self-auto shrink-0">
              {/* Mode Toggle */}
              <div className="inline-flex p-1 rounded-xl bg-[#F8F3E8] border border-[#C49A45]/45 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewerMode('3d')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    viewerMode === '3d'
                      ? 'bg-[#713B36] text-[#FFF9ED]'
                      : 'text-[#594638] hover:text-[#292821]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>{language === 'kn' ? '3D ಶಿಲೆ' : '3D Slab'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewerMode('2d')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    viewerMode === '2d'
                      ? 'bg-[#713B36] text-[#FFF9ED]'
                      : 'text-[#594638] hover:text-[#292821]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>{language === 'kn' ? 'ಮೂಲ ಚಿತ್ರ' : '2D Photo'}</span>
                </button>
              </div>

              {viewerMode === '3d' && (
                <button
                  type="button"
                  onClick={() => setRakingLight((r) => !r)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    rakingLight
                      ? 'bg-[#C49A45] border-[#A95636]/50 text-[#1D150F]'
                      : 'bg-[#F8F3E8] border-[#C49A45]/45 text-[#713B36] hover:bg-[#E8D7B8]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>{language === 'kn' ? 'ರೇಕಿಂಗ್ ಬೆಳಕು' : 'Raking Light'}</span>
                </button>
              )}

              <span className="text-[11px] font-bold tabular-nums text-[#713B36] bg-[#F8F3E8] px-2.5 py-1.5 rounded-lg border border-[#C49A45]/35 shrink-0">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(2))))}
                aria-label="Zoom out inscription"
                className="p-2 rounded-lg bg-[#F8F3E8] hover:bg-[#E8D7B8] border border-[#C49A45]/45 text-[#713B36] transition-colors shrink-0 cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.3).toFixed(2))))}
                aria-label="Zoom in inscription"
                className="p-2 rounded-lg bg-[#F8F3E8] hover:bg-[#E8D7B8] border border-[#C49A45]/45 text-[#713B36] transition-colors shrink-0 cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset inscription view"
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#F8F3E8] hover:bg-[#E8D7B8] border border-[#C49A45]/45 text-[#713B36] text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === 'kn' ? 'ಮರುಹೊಂದಿಸಿ' : 'Reset'}</span>
              </button>
            </div>
          </div>

          {/* Split Stage: Interactive 3D/2D Stone Stage + Annotation Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 flex flex-col space-y-3">
              <div className="relative h-[380px] sm:h-[460px] rounded-2xl overflow-hidden border-2 border-[#C49A45]/60 bg-[#1C140F] shadow-inner">
                {viewerMode === '3d' ? (
                  <InscriptionSlab3D
                    specimen={specimen}
                    zoom={zoom}
                    rakingLight={rakingLight}
                    activeHotspotId={activeHotspot.id}
                    resetSignal={resetSignal}
                    onSelectHotspot={handleSelectHotspotById}
                    onZoomChange={setZoom}
                    onWebGLUnavailable={() => setViewerMode('2d')}
                  />
                ) : (
                  <div
                    onPointerDown={handlePointerDown2D}
                    onPointerMove={handlePointerMove2D}
                    onPointerUp={handlePointerUp2D}
                    onPointerCancel={handlePointerUp2D}
                    className={`relative w-full h-full touch-none select-none ${
                      isPanning ? 'cursor-grabbing' : 'cursor-grab'
                    }`}
                  >
                    <motion.div
                      animate={{ scale: zoom, x: pan.x, y: pan.y }}
                      transition={
                        isPanning
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 220, damping: 28 }
                      }
                      className="relative w-full h-full origin-center"
                    >
                      <img
                        src={specimen.photoSrc}
                        alt={specimen.titleEn}
                        draggable={false}
                        className="w-full h-full object-cover object-center contrast-[1.06]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#1A130E]/65 via-transparent to-black/20 pointer-events-none"
                      />
                      {specimen.hotspots.map((hotspot, hIdx) => {
                        const isActive = activeHotspot.id === hotspot.id;
                        return (
                          <button
                            key={hotspot.id}
                            type="button"
                            onClick={() => handleSelectHotspotById(hotspot.id)}
                            style={{ left: `${hotspot.xPct}%`, top: `${hotspot.yPct}%` }}
                            aria-label={hotspot.labelEn}
                            className="absolute -translate-x-1/2 -translate-y-1/2 group z-20 cursor-pointer focus:outline-none"
                          >
                            <span
                              className={`flex items-center justify-center w-8 h-8 rounded-full border-2 font-bold text-xs shadow-lg transition-all ${
                                isActive
                                  ? 'bg-[#E5B45B] border-[#FFF9ED] text-[#231B15] scale-115 ring-4 ring-[#E5B45B]/40'
                                  : 'bg-[#231B15]/88 border-[#E5B45B] text-[#E5B45B] hover:scale-110'
                              }`}
                            >
                              {hIdx + 1}
                            </span>
                          </button>
                        );
                      })}
                    </motion.div>
                  </div>
                )}

                {/* Bottom Overlay Hint (zero backdrop-blur over WebGL) */}
                <div className="pointer-events-none absolute bottom-3 inset-x-3 z-20 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#FFF9ED]">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#140E0A]/86 border border-[#E5B45B]/45">
                    <Move className="w-3.5 h-3.5 text-[#E5B45B]" />
                    <span>
                      {viewerMode === '3d'
                        ? language === 'kn'
                          ? '3D ಶಿಲೆಯನ್ನು ತಿರುಗಿಸಿ · ಅಂಕೆಗಳನ್ನು ಒತ್ತಿರಿ'
                          : 'Drag to orbit 3D slab · Wheel to zoom · Tap markers'
                        : language === 'kn'
                        ? 'ಚಿತ್ರವನ್ನು ಎಳೆಯಿರಿ ಅಥವಾ ಅಂಕೆಗಳನ್ನು ಒತ್ತಿರಿ'
                        : 'Drag to pan photo · Tap numbered markers'}
                    </span>
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#140E0A]/86 border border-[#C49A45]/45 text-[#E5B45B]">
                    {language === 'kn' ? specimen.periodKn : specimen.periodEn}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Readable Epigraphic Inspection Panel */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-[#F8F3E8] border border-[#C49A45]/50 p-5 sm:p-6 shadow-sm space-y-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C49A45]/25 pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#A95636]">
                      {language === 'kn' ? specimen.dynastyKn : specimen.dynastyEn}
                    </span>
                    <h3 className="font-display text-xl font-bold text-[#292821]">
                      {language === 'kn' ? specimen.titleKn : specimen.titleEn}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#EFE3CD] border border-[#C49A45]/40 text-[11px] font-bold text-[#713B36]">
                    {language === 'kn' ? specimen.scriptKn : specimen.scriptEn}
                  </span>
                </div>

                {/* Hotspot Selector Buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {specimen.hotspots.map((hotspot, hIdx) => {
                    const isSelected = activeHotspot.id === hotspot.id;
                    return (
                      <button
                        key={hotspot.id}
                        type="button"
                        onClick={() => handleSelectHotspotById(hotspot.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#713B36] text-[#FFF9ED] shadow-xs'
                            : 'bg-[#EFE3CD] text-[#594638] hover:bg-[#E8D7B8] border border-[#C49A45]/30'
                        }`}
                      >
                        0{hIdx + 1}. {language === 'kn' ? hotspot.labelKn : hotspot.labelEn}
                      </button>
                    );
                  })}
                </div>

                {/* Active Hotspot Close-up Reading */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeHotspot.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: HERITAGE_EASE }}
                    className="space-y-4 pt-1"
                  >
                    <div className="p-4 rounded-xl bg-[#EFE3CD]/75 border border-[#C49A45]/40 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#A95636]">
                        {language === 'kn'
                          ? 'ಕೆತ್ತಲಾದ ಪ್ರಾಚೀನ ಕನ್ನಡ ಅಕ್ಷರಗಳು'
                          : 'Engraved Ancient Kannada'}
                      </span>
                      <p className="font-kannada text-lg sm:text-xl font-bold text-[#292821] leading-relaxed">
                        {activeHotspot.ancientChars}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F8F3E8] border border-[#713B36]/25 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#713B36]">
                        {language === 'kn'
                          ? 'ಆಧುನಿಕ ಕನ್ನಡ ಅರ್ಥ'
                          : 'Modern Kannada Reading'}
                      </span>
                      <p className="font-kannada-sans text-sm sm:text-base font-semibold text-[#292821] leading-relaxed">
                        {activeHotspot.modernKannada}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#594638] font-medium leading-relaxed">
                      {language === 'kn' ? activeHotspot.detailKn : activeHotspot.detailEn}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="pt-3 border-t border-[#C49A45]/25 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectInscription(specimen.libraryId)}
                  className="heritage-shine flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#713B36] hover:bg-[#5E2F2B] text-[#FFF9ED] text-xs font-bold shadow-sm transition-colors cursor-pointer"
                >
                  <span>
                    {language === 'kn'
                      ? 'ಪೂರ್ಣ ದಾಖಲೆ ತೆರೆಯಿರಿ'
                      : 'Open Full Record'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onStartUpload}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-[#C49A45]/60 bg-[#EFE3CD] hover:bg-[#E8D7B8] text-[#713B36] text-xs font-bold transition-colors cursor-pointer"
                >
                  <ScanSearch className="w-3.5 h-3.5" />
                  <span>{language === 'kn' ? 'ಸ್ಟುಡಿಯೋ ಓದುಗ' : 'Reader Studio'}</span>
                </button>
              </div>
            </div>
          </div>
        </CinematicReveal>

        {/* 4 Core Connected Epigraphy Actions */}
        <div className="heritage-perspective grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {routeActions.map(({ id, Icon, titleEn, titleKn, descEn, descKn, onClick }, idx) => (
            <Exhibition3DCard
              key={id}
              delay={idx * 0.08}
              hoverY={-8}
              hoverScale={1.02}
              onClick={onClick}
              className="heritage-shine p-6 rounded-2xl border border-[#C49A45]/45 bg-[#EFE3CD]/70 hover:bg-[#EFE3CD] hover:border-[#A95636] shadow-xs hover:shadow-[0_18px_32px_-10px_rgba(113,59,54,0.22)] flex flex-col justify-between space-y-4 cursor-pointer"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#F8F3E8] border border-[#C49A45]/45 flex items-center justify-center text-[#713B36] shadow-2xs">
                  <Icon className="w-5 h-5 text-[#A95636]" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#292821]">
                  {language === 'kn' ? titleKn : titleEn}
                </h3>
                <p className="text-xs text-[#594638] font-medium leading-relaxed">
                  {language === 'kn' ? descKn : descEn}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#713B36]">
                <span>{language === 'kn' ? 'ತೆರೆಯಿರಿ' : 'Open'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Exhibition3DCard>
          ))}
        </div>
      </div>
    </section>
  );
}
