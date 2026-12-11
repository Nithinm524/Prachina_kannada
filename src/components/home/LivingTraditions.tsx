import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, MapPin, ChevronLeft, ChevronRight, Bookmark, ArrowUpRight, X } from 'lucide-react';
import type { Language } from '../../types/inscription';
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

export interface TraditionItem {
  id: string;
  nameEn: string;
  nameKn: string;
  category: 'performing' | 'festivals' | 'attire' | 'crafts';
  categoryLabelEn: string;
  categoryLabelKn: string;
  regionEn: string;
  regionKn: string;
  image: string;
  descriptionEn: string;
  descriptionKn: string;
  significanceEn: string;
  significanceKn: string;
}

export const LIVING_TRADITIONS: TraditionItem[] = [
  {
    id: 'yakshagana',
    nameEn: 'Yakshagana Classical Theatre',
    nameKn: 'ಯಕ್ಷಗಾನ ರಂಗಕಲೆ',
    category: 'performing',
    categoryLabelEn: 'Performing Art',
    categoryLabelKn: 'ಜಾನಪದ ರಂಗಕಲೆ',
    regionEn: 'Coastal Karnataka (Udupi, Dakshina & Uttara Kannada)',
    regionKn: 'ಕರಾವಳಿ ಕರ್ನಾಟಕ (ಉಡುಪಿ, ದಕ್ಷಿಣ ಹಾಗೂ ಉತ್ತರ ಕನ್ನಡ)',
    image: '/assets/heritage/yakshagana.jpg',
    descriptionEn:
      'A luminous, night-long traditional dance-drama uniting vivid facial artistry, towering golden Muguta crowns, improvised mythological dialogue, and vigorous rhythmic choreography.',
    descriptionKn:
      'ರಾತ್ರಿಯಿಡೀ ನಡೆಯುವ ಭವ್ಯ ರಂಗ ಪ್ರಕಾರ. ಸುಂದರ ಮುಂಡಾಸು-ಕಿರೀಟಗಳು, ಸಾಂಕೇತಿಕ ಬಣ್ಣದ ವೇಷಭೂಷಣ, ಲಯಬದ್ಧ ಕುಣಿತ ಮತ್ತು ರಸಪೂರ್ಣ ಸಂಭಾಷಣೆಗಳ ಅಪೂರ್ವ ಸಂಗಮ.',
    significanceEn:
      'Preserved for over five centuries across the Tenkutittu and Badagutittu coastal schools as Karnataka’s premier living epic theatre.',
    significanceKn:
      'ಐನೂರಕ್ಕೂ ಹೆಚ್ಚು ವರ್ಷಗಳ ಇತಿಹಾಸ ಹೊಂದಿರುವ ಯಕ್ಷಗಾನವು ತೆಂಕುತಿಟ್ಟು ಮತ್ತು ಬಡಗುತಿಟ್ಟು ಸಂಪ್ರದಾಯಗಳಲ್ಲಿ ಜೀವಂತ ಕಲೆಯಾಗಿ ಬೆಳಗುತ್ತಿದೆ.',
  },
  {
    id: 'dollu-kunitha',
    nameEn: 'Dollu Kunitha Folk Drum Dance',
    nameKn: 'ಡೊಳ್ಳು ಕುಣಿತ',
    category: 'performing',
    categoryLabelEn: 'Folk Art',
    categoryLabelKn: 'ಜಾನಪದ ಕಲೆ',
    regionEn: 'Shivamogga, Chitradurga, Tumakuru & Haveri',
    regionKn: 'ಶಿವಮೊಗ್ಗ, ಚಿತ್ರದುರ್ಗ, ತುಮಕೂರು ಮತ್ತು ಹಾವೇರಿ',
    image: '/assets/heritage/dollu_kunitha.jpg',
    descriptionEn:
      'An energetic and acrobatic ceremonial drum dance performed in honour of Lord Beereshwara, blending synchronised circular formations with heroic folk storytelling.',
    descriptionKn:
      'ಬೀರೇಶ್ವರನ ಆರಾಧನೆಯಲ್ಲಿ ಮೂಡಿಬಂದ ಶೌರ್ಯಪೂರ್ಣ ನೃತ್ಯ. ಸೊಂಟಕ್ಕೆ ಕಟ್ಟಿದ ಭಾರವಾದ ಡೊಳ್ಳುಗಳೊಂದಿಗೆ ವೃತ್ತಾಕಾರದ ರೋಮಾಂಚಕ ನೃತ್ಯ ವಿನ್ಯಾಸಗಳು.',
    significanceEn:
      'Embodies rural Karnataka’s communal vitality, heroic folklore, and centuries-old devotional heritage.',
    significanceKn:
      'ಗ್ರಾಮೀಣ ಕರ್ನಾಟಕದ ಸಮುದಾಯ ಬಲ, ಭಕ್ತಿ ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಶಕ್ತಿಯ ವೀರ ನೃತ್ಯ ಸಂಕೇತವಾಗಿದೆ.',
  },
  {
    id: 'veeragase',
    nameEn: 'Veeragase Ritual Warrior Dance',
    nameKn: 'ವೀರಗಾಸೆ ನೃತ್ಯ',
    category: 'performing',
    categoryLabelEn: 'Performing Art',
    categoryLabelKn: 'ಜಾನಪದ ರಂಗಕಲೆ',
    regionEn: 'Chikkamagaluru, Hassan, Mysuru & Shivamogga',
    regionKn: 'ಚಿಕ್ಕಮಗಳೂರು, ಹಾಸನ, ಮೈಸೂರು ಮತ್ತು ಶಿವಮೊಗ್ಗ',
    image: '/assets/videos/veeragase.jpg',
    descriptionEn:
      'A dramatic, high-intensity Veerashaiva ritual dance depicting Veerabhadra’s legendary saga, featuring white dhotis, crimson waist sashes, ceremonial headgear, and swift sword-and-shield footwork.',
    descriptionKn:
      'ವೀರಭದ್ರ ಸ್ವಾಮಿಯ ಕಥನವನ್ನು ಬಿಂಬಿಸುವ ತೀವ್ರ ಶಕ್ತಿಯ ಜಾನಪದ ನೃತ್ಯ. ಬಿಳಿ ಪಂಚೆ, ಕೆಂಪು ಕಸೆಯ ವಸ್ತ್ರ, ಕಿರೀಟ ಮತ್ತು ಶೌರ್ಯಪೂರ್ಣ ಹೆಜ್ಜೆಗಳು ಇದರ ವಿಶೇಷ.',
    significanceEn:
      'A proud hallmark of Karnataka temple festivals and Mysore Dasara processions celebrating valor and spiritual discipline.',
    significanceKn:
      'ಮೈಸೂರು ದಸರಾ ಮೆರವಣಿಗೆ ಮತ್ತು ನಾಡಿನ ಜಾತ್ರೆಗಳಲ್ಲಿ ಶೌರ್ಯ ಹಾಗೂ ಆಧ್ಯಾತ್ಮಿಕ ಶಿಸ್ತನ್ನು ಸಾರುವ ಪ್ರಮುಖ ಜಾನಪದ ಕಲೆ.',
  },
  {
    id: 'kodava-folk',
    nameEn: 'Kodava Folk Heritage & Ceremonial Attire',
    nameKn: 'ಕೊಡವ ಜಾನಪದ ಸಂಸ್ಕೃತಿ ಮತ್ತು ಉಡುಗೆ',
    category: 'attire',
    categoryLabelEn: 'Clothing & Folk Arts',
    categoryLabelKn: 'ಸಾಂಪ್ರದಾಯಿಕ ಉಡುಗೆ ಮತ್ತು ಕಲೆ',
    regionEn: 'Kodagu (Coorg), Western Ghats',
    regionKn: 'ಕೊಡಗು, ಪಶ್ಚಿಮ ಘಟ್ಟಗಳು',
    image: '/assets/videos/kodava_culture.jpg',
    descriptionEn:
      'Distinctive highland heritage featuring the black Kuppia tunic bound with the crimson Chele sash, ceremonial Peechekathi dagger, and graceful harvest dances like Bolakat and Ummattat.',
    descriptionKn:
      'ಕಪ್ಪು ಕುಪ್ಯ, ಕೆಂಪು ಚೇಲೆ, ಪೀಚೆಕತ್ತಿ ಮತ್ತು ಕೊಡವ ಶೈಲಿಯ ವಿಶಿಷ್ಟ ಸೀರೆ ಉಡುವ ಸಂಪ್ರದಾಯದೊಂದಿಗೆ ಬೋಳಕಾಟ್ ಹಾಗೂ ಉಮ್ಮತ್ತಾಟ್ ಜಾನಪದ ನೃತ್ಯಗಳು.',
    significanceEn:
      'Reflects centuries of Coorg’s indigenous mountain customs, ancestral reverence, and warrior-agrarian pride.',
    significanceKn:
      'ಕೊಡಗಿನ ಮಲೆನಾಡಿನ ಪ್ರಾಚೀನ ಪದ್ಧತಿಗಳು, ಪೂರ್ವಜರ ಗೌರವ ಮತ್ತು ಸ್ವತಂತ್ರ ಸಾಂಸ್ಕೃತಿಕ ಅಸ್ಮಿತೆಯ ಪ್ರತೀಕ.',
  },
  {
    id: 'traditional-clothing',
    nameEn: 'Ilkal, Mysore Silk & Rural Attire',
    nameKn: 'ಇಳಕಲ್, ಮೈಸೂರು ರೇಷ್ಮೆ ಮತ್ತು ಗ್ರಾಮೀಣ ಉಡುಗೆ',
    category: 'attire',
    categoryLabelEn: 'Traditional Clothing',
    categoryLabelKn: 'ಸಾಂಪ್ರದಾಯಿಕ ವಸ್ತ್ರ ಪರಂಪರೆ',
    regionEn: 'Bagalkote (Ilkal), Mysuru, Dharwad & Molakalmuru',
    regionKn: 'ಇಳಕಲ್ (ಬಾಗಲಕೋಟೆ), ಮೈಸೂರು, ಧಾರವಾಡ ಮತ್ತು ಮೊಳಕಾಲ್ಮೂರು',
    image: '/assets/videos/karnataka_village_women.jpg',
    descriptionEn:
      'Handwoven heritage textiles distinguished by Ilkal’s signature Tope Teni interlocking weave, kasuti embroidery of North Karnataka, and pure gold-zari Mysore silk.',
    descriptionKn:
      'ಇಳಕಲ್ ಸೀರೆಯ ತೋಪೆ ತೆಣಿ ನೇಯ್ಗೆ, ಉತ್ತರ ಕರ್ನಾಟಕದ ಕಸೂತಿ ಕಲೆ ಮತ್ತು ಶುದ್ಧ ಚಿನ್ನದ ಜರಿ ಹೊಂದಿರುವ ಮೈಸೂರು ರೇಷ್ಮೆ ಸೀರೆಗಳ ಶ್ರೀಮಂತ ಪರಂಪರೆ.',
    significanceEn:
      'Preserves generational handloom mastery and regional attire traditions cherished across festivals, weddings, and daily village life.',
    significanceKn:
      'ತಲೆಮಾರುಗಳಿಂದ ಸಾಗಿಬಂದ ಕೈಮಗ್ಗದ ಕುಶಲತೆ ಮತ್ತು ಪ್ರಾದೇಶಿಕ ವಸ್ತ್ರ ವೈವಿಧ್ಯತೆಯ ಜೀವಂತ ಸಾಕ್ಷಿ.',
  },
  {
    id: 'mysore-dasara',
    nameEn: 'Mysore Royal Dasara (Nada Habba)',
    nameKn: 'ಮೈಸೂರು ದಸರಾ (ನಾಡಹಬ್ಬ)',
    category: 'festivals',
    categoryLabelEn: 'Regional Festival',
    categoryLabelKn: 'ನಾಡಹಬ್ಬ ಮತ್ತು ಉತ್ಸವ',
    regionEn: 'Mysuru, Old Mysuru Region',
    regionKn: 'ಮೈಸೂರು, ಹಳೆ ಮೈಸೂರು ಭಾಗ',
    image: '/assets/heritage/mysore_dasara.jpg',
    descriptionEn:
      'Karnataka’s 400-year-old state festival celebrating Goddess Chamundeshwari, culminating in the majestic Jumboo Savari procession alongside traditional folk troupes.',
    descriptionKn:
      'ಚಾಮುಂಡೇಶ್ವರಿ ದೇವಿಯ ವಿಜಯೋತ್ಸವವನ್ನು ಆಚರಿಸುವ ಕರ್ನಾಟಕದ 400 ವರ್ಷಗಳ ನಾಡಹಬ್ಬ. ಜಂಬೂ ಸವಾರಿ ಮತ್ತು ಜಾನಪದ ಕಲಾ ತಂಡಗಳ ಭವ್ಯ ಮೆರವಣಿಗೆ.',
    significanceEn:
      'Initiated under Vijayanagara rule and nurtured by the Wodeyars since 1610 CE as a grand celebration of Karnataka’s unity.',
    significanceKn:
      'ವಿಜಯನಗರದ ಅರಸರಿಂದ ಆರಂಭವಾಗಿ 1610ರಿಂದ ಒಡೆಯರ್ ವಂಶದಿಂದ ಮುಂದುವರಿದ ಕರ್ನಾಟಕದ ಸಾಂಸ್ಕೃತಿಕ ಐಕ್ಯತೆಯ ಮಹೋತ್ಸವ.',
  },
  {
    id: 'kambala',
    nameEn: 'Kambala Coastal Harvest Festival',
    nameKn: 'ಕರಾವಳಿಯ ಕಂಬಳ ಉತ್ಸವ',
    category: 'festivals',
    categoryLabelEn: 'Regional Festival',
    categoryLabelKn: 'ಪ್ರಾದೇಶಿಕ ಉತ್ಸವ',
    regionEn: 'Dakshina Kannada & Udupi, Tulunadu',
    regionKn: 'ದಕ್ಷಿಣ ಕನ್ನಡ ಮತ್ತು ಉಡುಪಿ (ತುಳುನಾಡು)',
    image: '/assets/heritage/kambala.jpg',
    descriptionEn:
      'An exhilarating annual agrarian festival staged on flooded coastal paddy tracks by farming communities to honour nature and give thanks for abundant harvests.',
    descriptionKn:
      'ಕರಾವಳಿಯ ಕೆಸರು ಗದ್ದೆಗಳಲ್ಲಿ ಕೃಷಿಕ ಸಮುದಾಯಗಳು ಉತ್ತಮ ಬೆಳೆಗಾಗಿ ಪ್ರಕೃತಿಗೆ ಕೃತಜ್ಞತೆ ಸಲ್ಲಿಸಿ ನಡೆಸುವ ಸಾಂಪ್ರದಾಯಿಕ ಕಂಬಳ ಉತ್ಸವ.',
    significanceEn:
      'Sustains centuries-old Tulunadu rural customs, agrarian brotherhood, and ancestral village festivities.',
    significanceKn:
      'ತುಳುನಾಡಿನ ಕೃಷಿ ಸಂಸ್ಕೃತಿ, ಗ್ರಾಮೀಣ ಸೌಹಾರ್ದತೆ ಮತ್ತು ಜಾನಪದ ಹಬ್ಬದ ಪರಂಪರೆಯನ್ನು ಜೀವಂತವಾಗಿಟ್ಟಿದೆ.',
  },
  {
    id: 'handicrafts-stone',
    nameEn: 'Handicrafts, Sculpture & Botanical Pageants',
    nameKn: 'ಕರಕುಶಲ ಕಲೆ, ಶಿಲ್ಪ ಮತ್ತು ಪುಷ್ಪ ಪರಂಪರೆ',
    category: 'crafts',
    categoryLabelEn: 'Handicrafts & Practices',
    categoryLabelKn: 'ಕರಕುಶಲ ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಆಚರಣೆ',
    regionEn: 'Channapatna, Bidar, Mysuru & Bengaluru',
    regionKn: 'ಚನ್ನಪಟ್ಟಣ, ಬೀದರ್, ಮೈಸೂರು ಮತ್ತು ಬೆಂಗಳೂರು',
    image: '/assets/videos/lalbagh_flower_show.jpg',
    descriptionEn:
      'From Bidriware silver-inlay and Channapatna lacquerware woodwork to Mysore sandalwood carving and seasonal botanical heritage shows, Karnataka’s craft guilds thrive today.',
    descriptionKn:
      'ಬೀದರ್‌ನ ಬಿದ್ರಿ ಬೆಳ್ಳಿ ಕೆತ್ತನೆ, ಚನ್ನಪಟ್ಟಣದ ಮರದ ಬೊಂಬೆಗಳು, ಶ್ರೀಗಂಧದ ಕೆತ್ತನೆ ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ಪುಷ್ಪ ಪ್ರದರ್ಶನಗಳವರೆಗೆ ಕರ್ನಾಟಕದ ಕರಕುಶಲ ವೈಭವ.',
    significanceEn:
      'Unites hereditary artisan craftsmanship, natural dye traditions, and living civic celebrations.',
    significanceKn:
      'ಪಾರಂಪರಿಕ ಕುಶಲಕರ್ಮಿಗಳ ಕೌಶಲ ಮತ್ತು ಕರ್ನಾಟಕದ ಸಾಂಸ್ಕೃತಿಕ ಆಚರಣೆಗಳನ್ನು ಮುಂದಿನ ಪೀಳಿಗೆಗೆ ಕೊಂಡೊಯ್ಯುತ್ತದೆ.',
  },
];

interface LivingTraditionsProps {
  language: Language;
}

export function LivingTraditions({ language }: LivingTraditionsProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedTradition, setSelectedTradition] = useState<TraditionItem | null>(null);

  const categories = [
    { id: 'all', labelEn: 'All Traditions', labelKn: 'ಎಲ್ಲಾ ಪರಂಪರೆಗಳು' },
    { id: 'performing', labelEn: 'Performing & Folk Arts', labelKn: 'ಜಾನಪದ ರಂಗಕಲೆ' },
    { id: 'attire', labelEn: 'Traditional Clothing', labelKn: 'ಸಾಂಪ್ರದಾಯಿಕ ಉಡುಗೆ' },
    { id: 'festivals', labelEn: 'Regional Festivals', labelKn: 'ಪ್ರಾದೇಶಿಕ ಹಬ್ಬಗಳು' },
    { id: 'crafts', labelEn: 'Handicrafts & Practices', labelKn: 'ಕರಕುಶಲ ಕಲೆಗಳು' },
  ];

  const filteredItems =
    activeCategory === 'all'
      ? LIVING_TRADITIONS
      : LIVING_TRADITIONS.filter((item) => item.category === activeCategory);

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
    resetScroll,
    trackProps,
  } = useSmoothHorizontalScroll({
    itemCount: filteredItems.length,
    stepSize: 396,
  });

  const handleCategoryChange = (catId: string) => {
    setActiveCategory(catId);
    resetScroll();
  };

  const handleScroll = (direction: 'left' | 'right') => {
    scrollByDirection(direction, 396);
  };

  return (
    <section
      id="traditions-section"
      className="py-24 bg-gradient-to-b from-[#EFE3CD]/75 via-[#F8F3E8] to-[#EFE3CD]/60 border-b border-[#496B50]/25 relative overflow-hidden"
    >
      {/* Subtle Counter-Directional Parallax Botanical Glows, Sunbeams & Dust Motes */}
      <ArchitecturalLightRays tone="emerald" />
      <GoldenDustField tone="emerald" count={9} />
      <ParallaxLayer
        ariaHidden
        offsetY={-54}
        offsetX={-24}
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full"
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(75,155,145,0.14) 0%, transparent 70%)',
          }}
        />
      </ParallaxLayer>
      <ParallaxLayer
        ariaHidden
        offsetY={54}
        offsetX={24}
        className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full"
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(73,107,80,0.14) 0%, transparent 70%)',
          }}
        />
      </ParallaxLayer>
      <FloatingHeritageMotif
        variant="orb"
        positionClassName="top-12 right-10 hidden md:block opacity-75"
        parallaxOffset={66}
      />
      <FloatingHeritageMotif
        variant="glyph"
        glyphText="ಕಲೆ"
        positionClassName="bottom-14 right-12 hidden lg:block"
        parallaxOffset={52}
        reverse
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header with Category Filters & Horizontal Scroll Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <CinematicReveal variant="rise" className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8F3E8] border border-[#496B50]/35 text-xs font-bold text-[#496B50] uppercase tracking-wider shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#4B9B91]" />
              <span>
                {language === 'kn' ? 'ಜೀವಂತ ಸಂಸ್ಕೃತಿ ಮತ್ತು ಕಲೆ' : 'Living Traditions of Karnataka'}
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#292821]">
              {language === 'kn' ? 'ಕರ್ನಾಟಕದ ಜೀವಂತ ಸಾಂಸ್ಕೃತಿಕ ಪರಂಪರೆ' : 'Living Traditions of Karnataka'}
            </h2>

            <GoldRuleDraw className="h-0.5 w-24 rounded-full bg-gradient-to-r from-[#496B50] to-[#4B9B91]" />

            <p className="text-base text-[#594638] font-medium leading-relaxed">
              {language === 'kn'
                ? 'ಯಕ್ಷಗಾನ, ಡೊಳ್ಳು ಕುಣಿತ, ವೀರಗಾಸೆ, ಸಾಂಪ್ರದಾಯಿಕ ಉಡುಗೆ, ಪ್ರಾದೇಶಿಕ ಉತ್ಸವಗಳು ಮತ್ತು ನೂರಾರು ವರ್ಷಗಳ ಕರಕುಶಲ ಕಲಾ ಪರಂಪರೆಗಳ ಸಚಿತ್ರ ಗ್ಯಾಲರಿ.'
                : 'Experience Karnataka’s living folk theatre, ritual warrior dances, handloom attire, vibrant regional festivals, and hereditary craft practices.'}
            </p>
          </CinematicReveal>

          <CinematicReveal variant="scale-depth" delay={0.08} className="flex items-center gap-3 shrink-0 self-start lg:self-end">
            <span className="text-xs font-bold tabular-nums text-[#496B50] bg-[#F8F3E8] px-2.5 py-1 rounded-lg border border-[#496B50]/30">
              {String(Math.min(activeIndex + 1, filteredItems.length)).padStart(2, '0')} /{' '}
              {String(filteredItems.length).padStart(2, '0')}
            </span>
            <motion.button
              type="button"
              whileHover={canScrollLeft ? { scale: 1.08, x: -2 } : undefined}
              whileTap={canScrollLeft ? { scale: 0.94 } : undefined}
              disabled={!canScrollLeft}
              onClick={() => handleScroll('left')}
              aria-label="Scroll left in living traditions"
              className={`p-3 rounded-full border border-[#496B50]/40 shadow-sm transition-all ${
                canScrollLeft
                  ? 'bg-[#F8F3E8] hover:bg-[#E8D7B8] text-[#496B50] cursor-pointer'
                  : 'bg-[#F8F3E8]/55 text-[#496B50]/40 cursor-not-allowed'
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
              aria-label="Scroll right in living traditions"
              className={`p-3 rounded-full border border-[#4B9B91]/40 shadow-sm transition-all ${
                canScrollRight
                  ? 'bg-[#496B50] hover:bg-[#3A5640] text-[#F8F3E8] cursor-pointer'
                  : 'bg-[#496B50]/45 text-[#F8F3E8]/60 cursor-not-allowed'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </CinematicReveal>
        </div>

        {/* Category Filter Tabs */}
        <CinematicReveal variant="rise" delay={0.06} className="flex flex-wrap items-center gap-2 mb-8">
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'text-[#F8F3E8]'
                    : 'bg-[#F8F3E8] text-[#594638] hover:text-[#292821] hover:bg-[#E8D7B8] border border-[#496B50]/25'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="tradition-category-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-[#496B50] border border-[#4B9B91]/50 shadow-sm -z-0"
                  />
                )}
                <span className="relative z-10">
                  {language === 'kn' ? cat.labelKn : cat.labelEn}
                </span>
              </button>
            );
          })}
        </CinematicReveal>

        {/* Horizontal Animated Traditions Gallery */}
        <ScrollDepthStage className="heritage-perspective" scaleEdges={[0.97, 1, 0.985]}>
          <div
            key={activeCategory}
            ref={scrollRef}
            {...trackProps}
            className={`flex gap-6 overflow-x-auto pb-6 pt-3 px-1 heritage-horizontal-track heritage-scrollbar select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {filteredItems.map((item, idx) => {
              const isActive = activeIndex === idx;
              return (
                <Exhibition3DCard
                  key={item.id}
                  initialAnimateOnMount
                  delay={Math.min(idx * 0.06, 0.3)}
                  hoverY={-10}
                  hoverScale={1.02}
                  onClick={() => {
                    if (!didDragRef.current) setSelectedTradition(item);
                  }}
                  className={`heritage-shine group w-[320px] sm:w-[376px] shrink-0 rounded-2xl bg-[#F8F3E8] border overflow-hidden flex flex-col justify-between cursor-pointer ${
                    isActive
                      ? 'border-[#4B9B91] shadow-[0_18px_36px_-8px_rgba(73,107,80,0.26)] ring-1 ring-[#4B9B91]/50'
                      : 'border-[#496B50]/30 shadow-sm hover:shadow-[0_18px_36px_-8px_rgba(73,107,80,0.22)] hover:border-[#4B9B91]'
                  }`}
                >
                  {/* Large Authentic Photograph Header */}
                  <div className="relative aspect-[16/11] bg-[#292821] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.nameEn}
                      loading="lazy"
                      draggable={false}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#292821]/82 via-transparent to-transparent" />

                    {/* Category Tag */}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase bg-[#496B50]/95 text-[#F8F3E8] border border-[#4B9B91]/50 shadow-xs">
                        {language === 'kn' ? item.categoryLabelKn : item.categoryLabelEn}
                      </span>
                    </div>

                    {/* Place or Region */}
                    <div className="absolute bottom-2.5 inset-x-3 text-white text-[11px] font-semibold flex items-center gap-1 drop-shadow-sm">
                      <MapPin className="w-3.5 h-3.5 text-[#4B9B91] shrink-0" />
                      <span className="truncate">
                        {language === 'kn' ? item.regionKn : item.regionEn}
                      </span>
                    </div>
                  </div>

                  {/* Body Content + Explore Action */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-display text-xl font-bold text-[#292821] group-hover:text-[#496B50] transition-colors leading-tight">
                        {language === 'kn' ? item.nameKn : item.nameEn}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#594638] font-medium leading-relaxed line-clamp-3">
                        {language === 'kn' ? item.descriptionKn : item.descriptionEn}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#496B50]/20 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#496B50] flex items-center gap-1">
                        <Bookmark className="w-3.5 h-3.5 text-[#4B9B91]" />
                        <span>{language === 'kn' ? 'ಸಾಂಸ್ಕೃತಿಕ ಪರಂಪರೆ' : 'Heritage Tradition'}</span>
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTradition(item);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#EFE3CD] group-hover:bg-[#496B50] text-[#496B50] group-hover:text-[#F8F3E8] border border-[#496B50]/35 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <span>{language === 'kn' ? 'ಅನ್ವೇಷಿಸಿ' : 'Explore'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </Exhibition3DCard>
              );
            })}
          </div>
        </ScrollDepthStage>

        {/* Smooth Progress Bar + Indicator Dots */}
        {filteredItems.length > 1 && (
          <div className="flex flex-col items-center gap-3 pt-2">
            <div className="w-40 h-1 rounded-full bg-[#496B50]/20 overflow-hidden">
              <div
                style={{ width: `${Math.max(14, scrollProgress * 100)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#496B50] to-[#4B9B91] transition-[width] duration-150 ease-out"
              />
            </div>
            <div className="flex items-center justify-center gap-2">
              {filteredItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToIndex(idx)}
                  aria-label={`Focus ${item.nameEn}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    activeIndex === idx
                      ? 'w-7 bg-[#496B50]'
                      : 'w-2 bg-[#4B9B91]/40 hover:bg-[#4B9B91]'
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tradition Exploration Modal (Zero Audio Controls) */}
      <AnimatePresence>
        {selectedTradition && (
          <div
            onClick={() => setSelectedTradition(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 14 }}
              transition={{ duration: 0.28, ease: HERITAGE_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl rounded-3xl border-2 border-[#C49A45]/70 bg-[#F8F3E8] text-[#292821] shadow-2xl overflow-hidden"
            >
              <div className="relative aspect-[16/9] bg-[#292821] overflow-hidden">
                <img
                  src={selectedTradition.image}
                  alt={selectedTradition.nameEn}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A130E]/90 via-transparent to-black/20" />
                <button
                  type="button"
                  onClick={() => setSelectedTradition(null)}
                  aria-label="Close tradition details"
                  className="absolute top-4 right-4 p-2.5 rounded-full bg-[#F8F3E8]/90 hover:bg-[#F8F3E8] text-[#292821] shadow-md transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-5 inset-x-6 text-[#FFF9ED]">
                  <span className="inline-block px-2.5 py-1 rounded-md text-[10px] font-bold uppercase bg-[#496B50] border border-[#4B9B91]/50 mb-2">
                    {language === 'kn'
                      ? selectedTradition.categoryLabelKn
                      : selectedTradition.categoryLabelEn}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold">
                    {language === 'kn' ? selectedTradition.nameKn : selectedTradition.nameEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#E5B45B] font-semibold mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>
                      {language === 'kn' ? selectedTradition.regionKn : selectedTradition.regionEn}
                    </span>
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <p className="text-sm sm:text-base text-[#292821] font-medium leading-relaxed">
                  {language === 'kn'
                    ? selectedTradition.descriptionKn
                    : selectedTradition.descriptionEn}
                </p>

                <div className="p-4 rounded-2xl bg-[#EFE3CD]/85 border border-[#496B50]/30 space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#496B50] flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5 text-[#4B9B91]" />
                    <span>
                      {language === 'kn' ? 'ಸಾಂಸ್ಕೃತಿಕ ಮಹತ್ವ' : 'Cultural Significance'}
                    </span>
                  </span>
                  <p className="text-xs sm:text-sm text-[#3A5640] font-medium leading-relaxed">
                    {language === 'kn'
                      ? selectedTradition.significanceKn
                      : selectedTradition.significanceEn}
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedTradition(null)}
                    className="px-5 py-2.5 rounded-xl bg-[#496B50] hover:bg-[#3A5640] text-[#FFF9ED] text-xs font-bold transition-colors cursor-pointer"
                  >
                    {language === 'kn' ? 'ಮುಚ್ಚಿರಿ' : 'Close'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
