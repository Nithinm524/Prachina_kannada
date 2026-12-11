import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin,
  Landmark,
  Search,
  X,
  Sparkles,
  Utensils,
  Calendar,
  BookOpen,
  Compass,
  ChevronLeft,
  ChevronRight,
  Camera,
  ExternalLink,
  ShieldCheck,
  Images,
  Trees,
  Users,
  Award,
  Plane,
  Train,
  Info,
  ArrowRight,
} from 'lucide-react';
import type { Language } from '../../types/inscription';
import { KARNATAKA_DISTRICTS, type DistrictInfo } from '../../data/districtsData';
import {
  DISTRICT_IMAGES_BY_ID,
  type DistrictImageBundle,
  type DistrictImageEntry,
} from '../../data/districtImages';
import { getDistrictDetailedProfile } from '../../data/districtDetailedProfiles';
import { useSmoothHorizontalScroll } from '../../hooks/useSmoothHorizontalScroll';
import { KarnatakaInteractiveMap } from './KarnatakaInteractiveMap';
import {
  CinematicReveal,
  Exhibition3DCard,
  FloatingHeritageMotif,
  GoldenDustField,
  GoldRuleDraw,
  ParallaxLayer,
  HERITAGE_EASE,
} from '../motion/HeritageMotion';

interface KarnatakaDistrictsProps {
  language: Language;
}

interface DistrictPhotoProps {
  src: string;
  remoteFallbackUrl?: string;
  alt: string;
  districtLabel: string;
  attractionLabel?: string;
  priority?: boolean;
  className?: string;
}

const LOCAL_CACHED_DISTRICT_FILES = new Set([
  '/assets/districts/raichur/attr-4.jpg',
  '/assets/districts/uttara-kannada/attr-2.jpg',
  '/assets/districts/hassan/cover.jpg',
  '/assets/districts/hassan/attr-2.jpg',
  '/assets/districts/hassan/attr-3.jpg',
  '/assets/districts/belagavi/attr-3.jpg',
  '/assets/districts/belagavi/attr-4.jpg',
  '/assets/districts/kalaburagi/attr-3.jpg',
  '/assets/districts/yadgir/attr-3.jpg',
  '/assets/districts/yadgir/attr-1.jpg',
  '/assets/districts/yadgir/attr-4.jpg',
  '/assets/districts/dakshina-kannada/attr-4.jpg',
  '/assets/districts/tumakuru/attr-1.jpg',
  '/assets/districts/davanagere/attr-4.jpg',
  '/assets/districts/bengaluru-urban/cover.jpg',
]);

function resolveDistrictInitialSrc(localSrc: string, remoteFallbackUrl?: string): string {
  if (localSrc && LOCAL_CACHED_DISTRICT_FILES.has(localSrc)) {
    return localSrc;
  }
  return remoteFallbackUrl || localSrc;
}

function DistrictPhoto({
  src,
  remoteFallbackUrl,
  alt,
  districtLabel,
  attractionLabel,
  priority = false,
  className = '',
}: DistrictPhotoProps) {
  const [currentSrc, setCurrentSrc] = useState(() =>
    resolveDistrictInitialSrc(src, remoteFallbackUrl)
  );
  const [triedRemote, setTriedRemote] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setCurrentSrc(resolveDistrictInitialSrc(src, remoteFallbackUrl));
    setTriedRemote(false);
    setIsLoaded(false);
    setHasError(false);
  }, [src, remoteFallbackUrl]);

  const handleError = () => {
    if (!triedRemote && remoteFallbackUrl && currentSrc !== remoteFallbackUrl) {
      setTriedRemote(true);
      setCurrentSrc(remoteFallbackUrl);
      return;
    }
    setHasError(true);
    setIsLoaded(true);
  };

  if (hasError || !currentSrc) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#EFE3CD] via-[#E8D7B8] to-[#DFC8A0] flex flex-col items-center justify-center p-4 text-center">
        <Landmark className="w-7 h-7 text-[#713B36] mb-1.5 opacity-80" />
        <p className="font-display text-sm font-bold text-[#292821] line-clamp-1">{districtLabel}</p>
        {attractionLabel && (
          <p className="text-[11px] text-[#713B36] font-medium mt-0.5 line-clamp-1">{attractionLabel}</p>
        )}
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
        src={currentSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        onLoad={() => setIsLoaded(true)}
        onError={handleError}
        className={`w-full h-full object-cover ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } transition-all duration-700 ease-out ${className}`}
      />
    </>
  );
}

export function KarnatakaDistricts({ language }: KarnatakaDistrictsProps) {
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hoveredDistrictId, setHoveredDistrictId] = useState<string | null>('tumakuru');
  const [activeDistrict, setActiveDistrict] = useState<DistrictInfo | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<'overview' | 'photo' | 'info'>('overview');
  const [districtBundles, setDistrictBundles] =
    useState<Record<string, DistrictImageBundle>>(DISTRICT_IMAGES_BY_ID);
  const [selectedPhoto, setSelectedPhoto] = useState<DistrictImageEntry | null>(null);

  const activeBundle = activeDistrict ? districtBundles[activeDistrict.id] : undefined;
  const activeGalleryPhotos: DistrictImageEntry[] = activeBundle?.allPhotos ?? [];
  const activeCover = activeBundle?.cover ?? null;
  const activeProfile = activeDistrict
    ? getDistrictDetailedProfile(activeDistrict.id, activeDistrict)
    : null;

  const {
    scrollRef: galleryScrollRef,
    scrollProgress: galleryScrollProgress,
    canScrollLeft: canScrollGalleryLeft,
    canScrollRight: canScrollGalleryRight,
    isDragging: isDraggingGallery,
    didDragRef: didDragGalleryRef,
    scrollByDirection: scrollGalleryByDirection,
    scrollToIndex: scrollGalleryToIndex,
    resetScroll: resetGalleryScroll,
    trackProps: galleryTrackProps,
  } = useSmoothHorizontalScroll({
    itemCount: activeGalleryPhotos.length,
    stepSize: 320,
  });

  useEffect(() => {
    let active = true;
    fetch('/api/v1/districts/images')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload?.byDistrictId) return;
        setDistrictBundles((prev) => ({ ...prev, ...payload.byDistrictId }));
      })
      .catch(() => {
        // Keep compiled DISTRICT_IMAGES_BY_ID dataset
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeDistrict) {
      setSelectedPhoto(null);
      setActiveModalTab('overview');
      resetGalleryScroll();
      return;
    }
    setActiveModalTab('overview');
    const bundle = districtBundles[activeDistrict.id];
    const firstPhoto = bundle?.allPhotos?.[0] ?? bundle?.cover ?? null;
    setSelectedPhoto(firstPhoto);
    resetGalleryScroll();
  }, [activeDistrict, districtBundles, resetGalleryScroll]);

  const regions = [
    { id: 'all', nameEn: 'All 31 Districts', nameKn: 'ಎಲ್ಲಾ 31 ಜಿಲ್ಲೆಗಳು' },
    { id: 'central', nameEn: 'Central', nameKn: 'ಮಧ್ಯ ಕರ್ನಾಟಕ' },
    { id: 'old-mysuru', nameEn: 'Old Mysuru', nameKn: 'ಹಳೆ ಮೈಸೂರು' },
    { id: 'coastal', nameEn: 'Coastal', nameKn: 'ಕರಾವಳಿ' },
    { id: 'malenadu', nameEn: 'Malenadu', nameKn: 'ಮಲೆನಾಡು' },
    { id: 'kittur', nameEn: 'Kittur', nameKn: 'ಕಿತ್ತೂರು ಕರ್ನಾಟಕ' },
    { id: 'kalyana', nameEn: 'Kalyana Karnataka', nameKn: 'ಕಲ್ಯಾಣ ಕರ್ನಾಟಕ' },
  ];

  const filteredDistricts = KARNATAKA_DISTRICTS.filter((dist) => {
    const matchesRegion = selectedRegion === 'all' || dist.region === selectedRegion;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      dist.nameEn.toLowerCase().includes(q) ||
      dist.nameKn.includes(q) ||
      dist.taglineEn.toLowerCase().includes(q) ||
      dist.attractionsEn.some((a) => a.toLowerCase().includes(q));
    return matchesRegion && matchesSearch;
  });

  const scrollGallery = (direction: 'left' | 'right') => {
    scrollGalleryByDirection(direction, 320);
  };

  const handleSelectPhotoByIndex = (idx: number) => {
    if (didDragGalleryRef.current) return;
    if (idx < 0 || idx >= activeGalleryPhotos.length) return;
    setSelectedPhoto(activeGalleryPhotos[idx]);
    scrollGalleryToIndex(idx);
  };

  const previewDistrict =
    KARNATAKA_DISTRICTS.find((d) => d.id === hoveredDistrictId) ||
    filteredDistricts[0] ||
    KARNATAKA_DISTRICTS[0];
  const previewBundle = districtBundles[previewDistrict.id];
  const previewCover = previewBundle?.cover;
  const previewProfile = getDistrictDetailedProfile(previewDistrict.id, previewDistrict);

  return (
    <section
      id="districts-section"
      className="py-24 bg-[#F8F3E8] border-b border-[#C49A45]/35 relative overflow-hidden"
    >
      {/* Background Decorative Motif with Depth Parallax & Floating Gold Motes */}
      <ParallaxLayer
        ariaHidden
        offsetY={56}
        className="absolute inset-0 heritage-atmosphere pointer-events-none opacity-60"
      />
      <GoldenDustField tone="gold" count={8} />
      <FloatingHeritageMotif
        variant="mandala"
        positionClassName="top-12 -left-12 hidden md:block opacity-65"
        parallaxOffset={72}
        reverse
      />
      <FloatingHeritageMotif
        variant="glyph"
        glyphText="ನಾಡು"
        positionClassName="top-24 right-8 hidden lg:block"
        parallaxOffset={54}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Header */}
        <CinematicReveal variant="scale-depth" className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EFE3CD] border border-[#C49A45]/40 text-xs font-bold text-[#713B36] uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5 text-[#C49A45]" />
            <span>
              {language === 'kn' ? 'ಕರ್ನಾಟಕದ 31 ಜಿಲ್ಲೆಗಳ ಪರಿಶೋಧನೆ' : 'Explore All 31 Districts of Karnataka'}
            </span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#292821]">
            {language === 'kn' ? 'ಕರ್ನಾಟಕದ ಸಮಗ್ರ ಜಿಲ್ಲಾ ದರ್ಶನ' : 'Complete Karnataka District Explorer'}
          </h2>

          <div className="flex justify-center">
            <GoldRuleDraw className="h-0.5 w-28 rounded-full bg-gradient-to-r from-[#C49A45] via-[#A95636] to-[#C49A45]" />
          </div>

          <p className="text-base text-[#594638] font-medium leading-relaxed">
            {language === 'kn'
              ? 'ತುಮಕೂರು, ಬೆಂಗಳೂರು, ಮೈಸೂರು, ಹಂಪಿ, ಕರಾವಳಿ ಮತ್ತು ಕಲ್ಯಾಣ ಕರ್ನಾಟಕ ಸೇರಿದಂತೆ ರಾಜ್ಯದ ಎಲ್ಲಾ 31 ಜಿಲ್ಲೆಗಳ ಇತಿಹಾಸ, ದೇವಾಲಯಗಳು, ಸ್ಮಾರಕಗಳು ಹಾಗೂ ಸಾಂಸ್ಕೃತಿಕ ವೈಭವ.'
              : 'Discover authentic historical heritage, ancient rock-cut temples, royal monuments, traditional cuisines, and local folklore across all 31 districts of Karnataka.'}
          </p>
        </CinematicReveal>

        {/* Central Visual: Interactive 31-District Karnataka Map + Live District Spotlight Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <CinematicReveal variant="slide-left" className="lg:col-span-7">
            <KarnatakaInteractiveMap
              language={language}
              districts={KARNATAKA_DISTRICTS}
              selectedRegion={selectedRegion}
              hoveredDistrictId={hoveredDistrictId}
              focusedDistrictId={activeDistrict?.id || previewDistrict.id}
              onHoverDistrict={(id) => {
                if (id) setHoveredDistrictId(id);
              }}
              onSelectDistrict={(dist) => {
                setHoveredDistrictId(dist.id);
                setActiveDistrict(dist);
              }}
              onResetRegion={() => setSelectedRegion('all')}
            />
          </CinematicReveal>

          <CinematicReveal variant="slide-right" delay={0.08} className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={previewDistrict.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: HERITAGE_EASE }}
                className="rounded-3xl border-2 border-[#C49A45]/55 bg-[#EFE3CD]/85 overflow-hidden shadow-[0_22px_45px_-14px_rgba(89,70,56,0.22)] flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-[#E8D7B8] overflow-hidden">
                  <DistrictPhoto
                    src={previewCover?.localImagePath || previewDistrict.image}
                    remoteFallbackUrl={previewCover?.remoteImageUrl}
                    alt={`${previewDistrict.nameEn} — ${previewCover?.attractionName || previewDistrict.taglineEn}`}
                    districtLabel={language === 'kn' ? previewDistrict.nameKn : previewDistrict.nameEn}
                    attractionLabel={previewCover?.attractionName}
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#292821]/88 via-[#292821]/20 to-transparent pointer-events-none" />
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase bg-[#F8F3E8]/95 text-[#713B36] border border-[#C49A45]/50">
                      {language === 'kn' ? previewDistrict.regionNameKn : previewDistrict.regionNameEn}
                    </span>
                  </div>
                  <div className="absolute bottom-3.5 inset-x-4 text-[#FFF9ED]">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl sm:text-3xl font-bold drop-shadow-sm">
                        {language === 'kn' ? previewDistrict.nameKn : previewDistrict.nameEn}
                      </h3>
                      <span className="font-kannada text-base font-semibold text-[#E5B45B]">
                        {previewDistrict.nameKn}
                      </span>
                    </div>
                    {previewCover?.attractionName && (
                      <p className="text-[11px] text-[#E8D7B8] font-medium truncate mt-0.5 flex items-center gap-1.5">
                        <Camera className="w-3.5 h-3.5 text-[#E5B45B] shrink-0" />
                        <span className="truncate">{previewCover.attractionName}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-[#A95636]">
                      {language === 'kn' ? previewDistrict.taglineKn : previewDistrict.taglineEn}
                    </p>
                    <p className="text-xs sm:text-sm text-[#594638] font-medium leading-relaxed line-clamp-3">
                      {language === 'kn' ? previewProfile.overviewKn : previewProfile.overviewEn}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#713B36]">
                      {language === 'kn' ? 'ಪ್ರಮುಖ ಆಕರ್ಷಣೆಗಳು' : 'Notable Landmarks'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(language === 'kn'
                        ? previewDistrict.attractionsKn
                        : previewDistrict.attractionsEn
                      )
                        .slice(0, 3)
                        .map((site) => (
                          <span
                            key={site}
                            className="px-2.5 py-1 rounded-lg bg-[#F8F3E8] border border-[#C49A45]/35 text-[11px] font-semibold text-[#594638]"
                          >
                            {site}
                          </span>
                        ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#C49A45]/25 flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#713B36] flex items-center gap-1.5">
                      <Images className="w-3.5 h-3.5 text-[#C49A45]" />
                      <span>
                        {previewBundle?.totalPhotos || 1}{' '}
                        {language === 'kn' ? 'ಛಾಯಾಚಿತ್ರಗಳು' : 'Verified Photos'}
                      </span>
                    </span>

                    <button
                      type="button"
                      onClick={() => setActiveDistrict(previewDistrict)}
                      className="heritage-shine inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#713B36] hover:bg-[#5E2F2B] text-[#FFF9ED] text-xs font-bold shadow-sm transition-colors cursor-pointer"
                    >
                      <span>{language === 'kn' ? 'ಜಿಲ್ಲೆ ಅನ್ವೇಷಿಸಿ' : 'Explore District'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </CinematicReveal>
        </div>

        {/* Search & Region Filter Bar */}
        <CinematicReveal
          variant="rise"
          delay={0.08}
          className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-[#EFE3CD]/80 border border-[#C49A45]/40 shadow-sm backdrop-blur-sm"
        >
          {/* Region Tabs with Shared Spring Pill */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            {regions.map((reg) => {
              const isSelected = selectedRegion === reg.id;
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setSelectedRegion(reg.id)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'text-[#F8F3E8]'
                      : 'bg-[#F8F3E8] text-[#594638] hover:text-[#292821] hover:bg-[#E8D7B8] border border-[#C49A45]/30'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="district-region-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-[#713B36] shadow-xs -z-0"
                    />
                  )}
                  <span className="relative z-10">
                    {language === 'kn' ? reg.nameKn : reg.nameEn}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A95636]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'kn' ? 'ಜಿಲ್ಲೆ ಅಥವಾ ಪ್ರವಾಸಿ ತಾಣ ಹುಡುಕಿ...' : 'Search district or attraction...'}
              className="heritage-input-focus w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F3E8] border border-[#C49A45]/40 text-xs font-semibold text-[#292821] placeholder-[#594638]/60 focus:outline-none focus:border-[#A95636]"
            />
          </div>
        </CinematicReveal>

        {/* Districts Grid */}
        <div
          key={selectedRegion}
          className="heritage-perspective grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredDistricts.map((district, idx) => {
            const bundle = districtBundles[district.id];
            const cover = bundle?.cover;
            const coverSrc = cover?.localImagePath || district.image;
            const photoCount = bundle?.totalPhotos || 1;

            return (
              <Exhibition3DCard
                key={district.id}
                delay={(idx % 3) * 0.08}
                hoverY={-9}
                hoverScale={1.018}
                onClick={() => setActiveDistrict(district)}
                className={`heritage-shine group rounded-2xl bg-[#EFE3CD]/90 border overflow-hidden shadow-sm hover:shadow-[0_18px_36px_-8px_rgba(113,59,54,0.22)] flex flex-col justify-between cursor-pointer ${
                  district.isTumakuru
                    ? 'border-2 border-[#A95636] ring-2 ring-[#C49A45]/40 bg-gradient-to-b from-[#F8F3E8] to-[#EFE3CD]'
                    : 'border-[#C49A45]/40 hover:border-[#A95636]'
                }`}
              >
                  {/* District Photo Header */}
                  <div className="relative aspect-[16/10] bg-[#E8D7B8] overflow-hidden">
                    <DistrictPhoto
                      src={coverSrc}
                      remoteFallbackUrl={cover?.remoteImageUrl}
                      alt={`${district.nameEn} — ${cover?.attractionName || district.taglineEn}`}
                      districtLabel={language === 'kn' ? district.nameKn : district.nameEn}
                      attractionLabel={cover?.attractionName}
                      priority={idx < 6}
                      className="group-hover:scale-106 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#292821]/85 via-[#292821]/15 to-transparent pointer-events-none" />

                    {/* Special Tumakuru Focus Badge */}
                    {district.isTumakuru && (
                      <div className="absolute top-3 right-3">
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase bg-[#A95636] text-[#F8F3E8] border border-[#C49A45]/60 shadow-md flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-[#C49A45]" />
                          <span>{language === 'kn' ? 'ವಿಶೇಷ ಕೇಂದ್ರ' : 'Featured District'}</span>
                        </span>
                      </div>
                    )}

                    {/* Region Badge */}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase bg-[#F8F3E8]/95 text-[#713B36] border border-[#C49A45]/50 shadow-xs">
                        {language === 'kn' ? district.regionNameKn : district.regionNameEn}
                      </span>
                    </div>

                    {/* Name Overlay on Image */}
                    <div className="absolute bottom-3 inset-x-4 text-white">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F8F3E8] drop-shadow-sm">
                          {language === 'kn' ? district.nameKn : district.nameEn}
                        </h3>
                        <span className="font-kannada text-lg font-semibold text-[#E8D7B8] shrink-0">
                          {district.nameKn}
                        </span>
                      </div>
                      {cover && (
                        <p className="text-[11px] text-[#E8D7B8]/90 font-medium truncate mt-0.5 flex items-center gap-1">
                          <Camera className="w-3 h-3 text-[#E5B45B] shrink-0" />
                          <span className="truncate">{cover.attractionName}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-[#A95636]">
                        {language === 'kn' ? district.taglineKn : district.taglineEn}
                      </p>
                      <p className="text-xs text-[#594638] font-medium leading-relaxed line-clamp-2">
                        {language === 'kn' ? district.historyKn : district.historyEn}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#C49A45]/25 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-[11px] font-semibold text-[#713B36]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#A95636]" />
                          <span>{district.attractionsEn.length} Attractions</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#594638]">
                          <Images className="w-3.5 h-3.5 text-[#C49A45]" />
                          <span>{photoCount} Photos</span>
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#713B36] group-hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold transition-all shadow-xs shrink-0">
                        <span>{language === 'kn' ? 'ವಿವರ ಅನ್ವೇಷಿಸಿ' : 'Explore District'}</span>
                      </span>
                    </div>
                  </div>
                </Exhibition3DCard>
              );
            })}
        </div>
      </div>

      {/* District Detail Modal */}
      <AnimatePresence>
        {activeDistrict && activeProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ duration: 0.25 }}
              className="relative w-[95vw] max-w-5xl h-[92vh] max-h-[92vh] bg-[#F8F3E8] rounded-2xl sm:rounded-3xl border-2 border-[#C49A45] shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Modal Top Navigation Header with Tabs */}
              <div className="px-5 sm:px-8 py-3.5 sm:py-4 bg-[#EFE3CD] border-b border-[#C49A45]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 relative">
                {/* District Identity */}
                <div className="flex items-center gap-2.5 sm:gap-3 pr-10 sm:pr-0">
                  <span className="px-2.5 py-1 rounded text-xs font-bold bg-[#A95636] text-[#F8F3E8]">
                    {language === 'kn' ? activeDistrict.regionNameKn : activeDistrict.regionNameEn}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#292821]">
                      {language === 'kn' ? activeDistrict.nameKn : activeDistrict.nameEn}
                    </h3>
                    <span className="text-xs sm:text-sm font-semibold text-[#713B36]">
                      ({language === 'kn' ? `ಕೇಂದ್ರ: ${activeProfile.headquartersKn}` : `HQ: ${activeProfile.headquartersEn}`})
                    </span>
                  </div>
                </div>

                {/* Compact Navigation Tabs with Shared Spring Pill */}
                <div className="flex items-center gap-1.5 bg-[#F8F3E8] p-1.5 rounded-xl border border-[#C49A45]/40 shrink-0">
                  {(
                    [
                      {
                        id: 'overview' as const,
                        label: language === 'kn' ? 'ಅವಲೋಕನ (Overview)' : 'Overview',
                      },
                      {
                        id: 'photo' as const,
                        label: language === 'kn' ? 'ಛಾಯಾಚಿತ್ರ (Photograph)' : 'Photograph',
                      },
                      {
                        id: 'info' as const,
                        label: language === 'kn' ? 'ಸಮಗ್ರ ಮಾಹಿತಿ (District Info)' : 'District Information',
                      },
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
                            layoutId="district-modal-tab"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#713B36] shadow-xs -z-0"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Top-Right Close Button */}
                <button
                  type="button"
                  onClick={() => setActiveDistrict(null)}
                  aria-label="Close district modal"
                  className="absolute top-3.5 right-4 p-2 rounded-full bg-[#F8F3E8] hover:bg-[#E8D7B8] text-[#292821] shadow-sm transition-colors z-20"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body Container with Smooth Single Vertical Scrollbar */}
              <div className="flex-1 overflow-y-auto bg-[#F8F3E8] text-[#292821] heritage-scrollbar">
                <AnimatePresence mode="wait">
                {/* VIEW 1: DISTRICT OVERVIEW */}
                {activeModalTab === 'overview' && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: HERITAGE_EASE }}
                    className="p-6 sm:p-10 space-y-8 max-w-4xl mx-auto"
                  >
                    {/* Top District Card: Photograph + District Meta */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-[#EFE3CD]/60 p-6 sm:p-8 rounded-2xl border border-[#C49A45]/40 shadow-xs">
                      {/* District Photograph */}
                      <div className="relative aspect-[16/11] rounded-2xl overflow-hidden border border-[#C49A45]/50 shadow-md bg-[#E8D7B8]">
                        <DistrictPhoto
                          src={activeCover?.localImagePath || activeDistrict.image}
                          remoteFallbackUrl={activeCover?.remoteImageUrl}
                          alt={`${activeDistrict.nameEn} — ${activeCover?.attractionName || activeDistrict.taglineEn}`}
                          districtLabel={language === 'kn' ? activeDistrict.nameKn : activeDistrict.nameEn}
                          attractionLabel={activeCover?.attractionName}
                          priority
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#292821]/75 via-transparent to-transparent pointer-events-none" />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F8F3E8]/95 text-[#713B36] border border-[#C49A45]/50">
                            {language === 'kn' ? 'ಪ್ರಧಾನ ಛಾಯಾಚಿತ್ರ' : 'District Cover Photo'}
                          </span>
                        </div>
                        {activeCover?.attractionName && (
                          <div className="absolute bottom-3 inset-x-3 text-white">
                            <p className="text-xs font-semibold text-[#E8D7B8] flex items-center gap-1.5 truncate">
                              <Camera className="w-3.5 h-3.5 text-[#C49A45] shrink-0" />
                              <span className="truncate">{activeCover.attractionName}</span>
                            </p>
                          </div>
                        )}
                      </div>

                      {/* District Overview Metadata */}
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#A95636]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" />
                              <span>{language === 'kn' ? `ಕೇಂದ್ರ: ${activeProfile.headquartersKn}` : `Headquarters: ${activeProfile.headquartersEn}`}</span>
                            </span>
                            <span>·</span>
                            <span>{language === 'kn' ? activeDistrict.regionNameKn : activeDistrict.regionNameEn}</span>
                          </div>
                          <h4 className="font-display text-2xl sm:text-3xl font-bold text-[#292821] flex items-baseline gap-2">
                            <span>{language === 'kn' ? activeDistrict.nameKn : activeDistrict.nameEn}</span>
                            <span className="text-lg font-normal text-[#713B36]">({activeDistrict.nameKn})</span>
                          </h4>
                          <p className="text-xs font-bold text-[#A95636]">
                            {language === 'kn' ? activeDistrict.taglineKn : activeDistrict.taglineEn}
                          </p>
                        </div>

                        <p className="text-[17px] text-[#594638] leading-relaxed font-normal">
                          {language === 'kn' ? activeProfile.overviewKn : activeProfile.overviewEn}
                        </p>

                        <div className="pt-2 flex flex-wrap gap-2 text-xs font-semibold text-[#713B36]">
                          <span className="px-3 py-1 rounded-lg bg-[#F8F3E8] border border-[#C49A45]/40 flex items-center gap-1.5">
                            <Landmark className="w-3.5 h-3.5 text-[#A95636]" />
                            <span>{activeDistrict.attractionsEn.length} {language === 'kn' ? 'ಪ್ರಮುಖ ತಾಣಗಳು' : 'Attractions'}</span>
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-[#F8F3E8] border border-[#C49A45]/40 flex items-center gap-1.5">
                            <Images className="w-3.5 h-3.5 text-[#C49A45]" />
                            <span>{activeGalleryPhotos.length || 1} {language === 'kn' ? 'ಛಾಯಾಚಿತ್ರಗಳು' : 'Verified Photos'}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Two Clear Options Navigation Banner */}
                    <div className="p-6 rounded-2xl bg-[#EFE3CD]/90 border border-[#C49A45]/50 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-xs">
                      <div>
                        <h5 className="font-display text-lg font-bold text-[#713B36]">
                          {language === 'kn' ? 'ಮುಂದಿನ ಅನ್ವೇಷಣಾ ಹಂತವನ್ನು ಆರಿಸಿ' : 'Choose Your Exploration Path'}
                        </h5>
                        <p className="text-xs sm:text-sm text-[#594638] mt-0.5">
                          {language === 'kn'
                            ? 'ಜಿಲ್ಲೆಯ ಪೂರ್ಣ ಛಾಯಾಚಿತ್ರ ವೀಕ್ಷಿಸಿ ಅಥವಾ 12 ವಿಭಾಗಗಳ ಸಮಗ್ರ ಪಠ್ಯ ಮಾಹಿತಿಯನ್ನು ಓದಿ.'
                            : 'View the full-size photograph or read the 12 comprehensive information sections.'}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => setActiveModalTab('photo')}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#F8F3E8] hover:bg-[#E8D7B8] border border-[#C49A45]/60 text-[#713B36] text-xs font-bold transition-all shadow-xs"
                        >
                          <Camera className="w-4 h-4 text-[#A95636]" />
                          <span>{language === 'kn' ? 'ಛಾಯಾಚಿತ್ರ ವೀಕ್ಷಿಸಿ' : 'View Photograph'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveModalTab('info')}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold transition-all shadow-md"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>{language === 'kn' ? 'ಸಮಗ್ರ ಮಾಹಿತಿ ಅನ್ವೇಷಿಸಿ' : 'Explore District Information'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Quick Glance District Highlights Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                      <div className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 space-y-1">
                        <span className="text-[11px] font-bold text-[#713B36] uppercase tracking-wider block">
                          {language === 'kn' ? 'ಜಿಲ್ಲಾ ಕೇಂದ್ರ' : 'Headquarters'}
                        </span>
                        <p className="font-display text-base font-bold text-[#292821]">
                          {language === 'kn' ? activeProfile.headquartersKn : activeProfile.headquartersEn}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 space-y-1">
                        <span className="text-[11px] font-bold text-[#713B36] uppercase tracking-wider block">
                          {language === 'kn' ? 'ಪ್ರಮುಖ ತಾಣಗಳು' : 'Attractions'}
                        </span>
                        <p className="font-display text-base font-bold text-[#292821]">
                          {activeDistrict.attractionsEn.length} {language === 'kn' ? 'ತಾಣಗಳು' : 'Sites'}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 space-y-1">
                        <span className="text-[11px] font-bold text-[#713B36] uppercase tracking-wider block">
                          {language === 'kn' ? 'ಪುಣ್ಯ ಕ್ಷೇತ್ರಗಳು' : 'Temples & Shrines'}
                        </span>
                        <p className="font-display text-base font-bold text-[#292821]">
                          {activeDistrict.templesEn.length} {language === 'kn' ? 'ದೇವಾಲಯಗಳು' : 'Shrines'}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 space-y-1">
                        <span className="text-[11px] font-bold text-[#713B36] uppercase tracking-wider block">
                          {language === 'kn' ? 'ಸಾಂಪ್ರದಾಯಿಕ ಆಹಾರ' : 'Local Cuisine'}
                        </span>
                        <p className="font-display text-base font-bold text-[#292821]">
                          {activeDistrict.foodEn.length} {language === 'kn' ? 'ವಿಶೇಷತೆಗಳು' : 'Delicacies'}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* VIEW 2: DEDICATED PHOTOGRAPH VIEW (LARGE SPACIOUS VIEWER, NO LENGTHY TEXT) */}
                {activeModalTab === 'photo' && (
                  <motion.div
                    key="photo"
                    initial={{ opacity: 0, scale: 0.985, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.985, y: -10 }}
                    transition={{ duration: 0.3, ease: HERITAGE_EASE }}
                    className="p-6 sm:p-10 space-y-6 max-w-5xl mx-auto flex flex-col items-center"
                  >
                    {/* Spacious Large Image Viewer with Iris Photo Transition */}
                    <motion.div
                      key={selectedPhoto?.id || activeCover?.id || activeDistrict.id}
                      initial={{ opacity: 0.45, clipPath: 'inset(6% 4% 6% 4% round 16px)', scale: 0.98 }}
                      animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)', scale: 1 }}
                      transition={{ duration: 0.48, ease: HERITAGE_EASE }}
                      className="w-full max-w-4xl relative aspect-[16/10] rounded-2xl overflow-hidden border-2 border-[#C49A45]/60 shadow-xl bg-[#E8D7B8]"
                    >
                      <DistrictPhoto
                        src={selectedPhoto?.localImagePath || activeCover?.localImagePath || activeDistrict.image}
                        remoteFallbackUrl={selectedPhoto?.remoteImageUrl || activeCover?.remoteImageUrl}
                        alt={`${activeDistrict.nameEn} — ${selectedPhoto?.attractionName || activeCover?.attractionName || activeDistrict.taglineEn}`}
                        districtLabel={language === 'kn' ? activeDistrict.nameKn : activeDistrict.nameEn}
                        attractionLabel={selectedPhoto?.attractionName || activeCover?.attractionName}
                        priority
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#292821]/75 via-transparent to-black/15 pointer-events-none" />

                      {/* District & Location Overlay Tag */}
                      <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#F8F3E8]/95 text-[#713B36] border border-[#C49A45]/60 shadow-sm">
                          {language === 'kn' ? activeDistrict.nameKn : activeDistrict.nameEn}
                        </span>
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#292821]/80 text-[#E5B45B] border border-[#C49A45]/40 backdrop-blur-xs">
                          {language === 'kn' ? `ಕೇಂದ್ರ: ${activeProfile.headquartersKn}` : `HQ: ${activeProfile.headquartersEn}`}
                        </span>
                      </div>

                      {/* Attraction Name at Bottom */}
                      <div className="absolute bottom-4 inset-x-6 text-[#F8F3E8]">
                        <h4 className="font-display text-xl sm:text-2xl font-bold drop-shadow-md">
                          {selectedPhoto?.attractionName || activeCover?.attractionName || activeDistrict.taglineEn}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#E8D7B8] font-medium mt-0.5 line-clamp-1">
                          {selectedPhoto?.description || activeCover?.description || activeDistrict.taglineEn}
                        </p>
                      </div>
                    </motion.div>

                    {/* Attribution & Source Details Bar */}
                    <div className="w-full max-w-4xl p-5 rounded-2xl bg-[#EFE3CD]/90 border border-[#C49A45]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-[#713B36] uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#A95636]" />
                          <span>{language === 'kn' ? 'ಛಾಯಾಚಿತ್ರ ಮೂಲ ಮತ್ತು ಪರವಾನಗಿ' : 'Photograph Source & Attribution'}</span>
                        </span>
                        <p className="text-xs sm:text-sm text-[#594638] font-medium">
                          {selectedPhoto?.photographer || activeCover?.photographer || 'Wikimedia Commons Contributor'} ·{' '}
                          <span className="font-bold text-[#A95636]">
                            {selectedPhoto?.license || activeCover?.license || 'Creative Commons CC BY-SA'}
                          </span>
                          {(selectedPhoto?.width || activeCover?.width) && (
                            <span className="ml-2 text-[11px] text-[#713B36]/80">
                              ({selectedPhoto?.width || activeCover?.width} × {selectedPhoto?.height || activeCover?.height}px)
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
                        {(selectedPhoto?.sourcePageUrl || activeCover?.sourcePageUrl) && (
                          <a
                            href={selectedPhoto?.sourcePageUrl || activeCover?.sourcePageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8F3E8] hover:bg-[#EFE3CD] border border-[#C49A45]/50 text-[#713B36] text-xs font-bold transition-all shadow-2xs"
                          >
                            <span>{language === 'kn' ? 'ವಿಕಿಮೀಡಿಯಾ ಮೂಲ' : 'Wikimedia Source'}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setActiveModalTab('overview')}
                          className="px-4 py-2 rounded-xl bg-[#EFE3CD] hover:bg-[#E8D7B8] border border-[#C49A45]/50 text-[#713B36] text-xs font-bold transition-all"
                        >
                          {language === 'kn' ? 'ಅವಲೋಕನಕ್ಕೆ ಹಿಂತಿರುಗಿ' : 'Back to Overview'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveModalTab('info')}
                          className="px-4 py-2 rounded-xl bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold transition-all shadow-xs"
                        >
                          {language === 'kn' ? 'ಮಾಹಿತಿ ಓದಿ' : 'Explore Information'}
                        </button>
                      </div>
                    </div>

                    {/* Multi-Photo Carousel Strip if District has Multiple Verified Photos */}
                    {activeGalleryPhotos.length > 1 && (
                      <div className="w-full max-w-4xl p-4 rounded-2xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#713B36] uppercase tracking-wider flex items-center gap-1.5">
                            <Images className="w-4 h-4 text-[#A95636]" />
                            <span>
                              {language === 'kn'
                                ? `ಜಿಲ್ಲೆಯ ಇತರ ಛಾಯಾಚಿತ್ರಗಳು (${activeGalleryPhotos.length})`
                                : `All Verified Photos for ${activeDistrict.nameEn} (${activeGalleryPhotos.length})`}
                            </span>
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={!canScrollGalleryLeft}
                              onClick={() => scrollGallery('left')}
                              aria-label="Previous photo in gallery"
                              className={`p-1.5 rounded-lg border border-[#C49A45]/40 transition-colors ${
                                canScrollGalleryLeft
                                  ? 'bg-[#F8F3E8] hover:bg-[#E8D7B8] text-[#713B36] cursor-pointer'
                                  : 'bg-[#F8F3E8]/50 text-[#713B36]/40 cursor-not-allowed'
                              }`}
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={!canScrollGalleryRight}
                              onClick={() => scrollGallery('right')}
                              aria-label="Next photo in gallery"
                              className={`p-1.5 rounded-lg border border-[#C49A45]/40 transition-colors ${
                                canScrollGalleryRight
                                  ? 'bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] cursor-pointer'
                                  : 'bg-[#713B36]/45 text-[#F8F3E8]/60 cursor-not-allowed'
                              }`}
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div
                          ref={galleryScrollRef}
                          {...galleryTrackProps}
                          className={`flex gap-3 overflow-x-auto pb-2 pt-1 px-1 heritage-horizontal-track heritage-scrollbar select-none ${
                            isDraggingGallery ? 'cursor-grabbing' : 'cursor-grab'
                          }`}
                        >
                          {activeGalleryPhotos.map((photo, idx) => {
                            const isSelected = selectedPhoto?.id === photo.id;
                            return (
                              <button
                                key={photo.id}
                                type="button"
                                onClick={() => handleSelectPhotoByIndex(idx)}
                                className={`w-36 sm:w-44 shrink-0 rounded-xl overflow-hidden text-left border transition-all duration-300 ${
                                  isSelected
                                    ? 'border-2 border-[#713B36] ring-2 ring-[#C49A45]/60 shadow-md scale-[1.03]'
                                    : 'border-[#C49A45]/40 hover:border-[#A95636] opacity-85 hover:opacity-100 hover:-translate-y-0.5'
                                }`}
                              >
                                <div className="relative aspect-[16/10] bg-[#E8D7B8] overflow-hidden">
                                  <DistrictPhoto
                                    src={photo.localImagePath}
                                    remoteFallbackUrl={photo.remoteImageUrl}
                                    alt={photo.attractionName}
                                    districtLabel={photo.districtName}
                                    attractionLabel={photo.attractionName}
                                  />
                                </div>
                                <div className="p-2 bg-[#F8F3E8]">
                                  <p className="text-[11px] font-bold text-[#292821] truncate">
                                    {photo.attractionName}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <div className="w-full h-1 rounded-full bg-[#C49A45]/20 overflow-hidden">
                          <div
                            style={{ width: `${Math.max(18, galleryScrollProgress * 100)}%` }}
                            className="h-full rounded-full bg-gradient-to-r from-[#C49A45] to-[#713B36] transition-[width] duration-150 ease-out"
                          />
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* VIEW 3: DEDICATED DISTRICT INFORMATION VIEW */}
                {/* STRICT REQUIREMENT: COMPLETELY REMOVE THE LARGE PHOTOGRAPH FROM THIS VIEW (ZERO PHOTO ABOVE/BESIDE/STICKY/BACKGROUND) */}
                {activeModalTab === 'info' && (
                  <motion.div
                    key="info"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: HERITAGE_EASE }}
                    className="p-6 sm:p-12 space-y-10 max-w-4xl mx-auto"
                  >
                    {/* Header title for District Information */}
                    <div className="border-b border-[#C49A45]/40 pb-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#A95636] uppercase tracking-wider">
                        <span>{language === 'kn' ? activeDistrict.regionNameKn : activeDistrict.regionNameEn}</span>
                        <span>·</span>
                        <span>{language === 'kn' ? `ಜಿಲ್ಲಾ ಕೇಂದ್ರ: ${activeProfile.headquartersKn}` : `Headquarters: ${activeProfile.headquartersEn}`}</span>
                      </div>
                      <h4 className="font-display text-3xl sm:text-4xl font-bold text-[#292821] mt-1.5 flex items-baseline gap-3">
                        <span>{language === 'kn' ? activeDistrict.nameKn : activeDistrict.nameEn}</span>
                        <span className="font-kannada text-2xl text-[#713B36]">({activeDistrict.nameKn})</span>
                      </h4>
                      <p className="text-sm font-semibold text-[#713B36] mt-1">
                        {language === 'kn' ? activeDistrict.taglineKn : activeDistrict.taglineEn}
                      </p>
                    </div>

                    {/* SECTION 1: District Overview and History */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Landmark className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '1. ಜಿಲ್ಲಾ ಅವಲೋಕನ ಮತ್ತು ಇತಿಹಾಸ' : '1. District Overview and History'}</span>
                      </h5>
                      <p className="text-[17px] text-[#594638] leading-relaxed font-normal">
                        {language === 'kn' ? activeProfile.overviewKn : activeProfile.overviewEn}
                      </p>
                    </div>

                    {/* SECTION 2: Historical Places and Monuments */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Landmark className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '2. ಐತಿಹಾಸಿಕ ತಾಣಗಳು ಮತ್ತು ಸ್ಮಾರಕಗಳು' : '2. Historical Places and Monuments'}</span>
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        {(language === 'kn' ? activeProfile.historicalPlacesKn : activeProfile.historicalPlacesEn).map((site, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 text-[17px] text-[#594638] font-normal flex items-start gap-2.5">
                            <span className="text-[#A95636] font-bold mt-0.5">✦</span>
                            <span className="leading-snug">{site}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SECTION 3: Famous Temples and Religious Places */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '3. ಪ್ರಸಿದ್ಧ ದೇವಾಲಯಗಳು ಮತ್ತು ಧಾರ್ಮಿಕ ತಾಣಗಳು' : '3. Famous Temples and Religious Places'}</span>
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        {(language === 'kn' ? activeProfile.templesKn : activeProfile.templesEn).map((temple, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 text-[17px] text-[#594638] font-normal flex items-start gap-2.5">
                            <span className="text-[#C49A45] font-bold mt-0.5">▪</span>
                            <span className="leading-snug">{temple}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SECTION 4: Tourist Attractions */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Compass className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '4. ಪ್ರವಾಸಿ ಆಕರ್ಷಣೆಗಳು' : '4. Tourist Attractions'}</span>
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        {(language === 'kn' ? activeProfile.attractionsKn : activeProfile.attractionsEn).map((att, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 text-[17px] text-[#594638] font-normal flex items-start gap-2.5">
                            <span className="text-[#A95636] font-bold mt-0.5">✦</span>
                            <span className="leading-snug">{att}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SECTION 5: Nature, Waterfalls and Landscapes */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Trees className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '5. ನಿಸರ್ಗ, ಜಲಪಾತಗಳು ಮತ್ತು ಪ್ರಾಕೃತಿಕ ಸೌಂದರ್ಯ' : '5. Nature, Waterfalls and Landscapes'}</span>
                      </h5>
                      <ul className="space-y-2.5 pt-2">
                        {(language === 'kn' ? activeProfile.natureKn : activeProfile.natureEn).map((item, idx) => (
                          <li key={idx} className="p-3.5 rounded-xl bg-[#EFE3CD]/50 border border-[#C49A45]/30 text-[17px] text-[#594638] font-normal flex items-start gap-3">
                            <span className="text-[#1F4A2D] font-bold mt-0.5">✿</span>
                            <span className="leading-relaxed">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* SECTION 6: Culture and Traditions */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '6. ಸಂಸ್ಕೃತಿ ಮತ್ತು ಜನಪದ ಪರಂಪರೆ' : '6. Culture and Traditions'}</span>
                      </h5>
                      <ul className="space-y-2.5 pt-2">
                        {(language === 'kn' ? activeProfile.cultureKn : activeProfile.cultureEn).map((c, idx) => (
                          <li key={idx} className="p-3.5 rounded-xl bg-[#EFE3CD]/50 border border-[#C49A45]/30 text-[17px] text-[#594638] font-normal flex items-start gap-3">
                            <span className="text-[#C49A45] font-bold mt-0.5">✦</span>
                            <span className="leading-relaxed">{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* SECTION 7: Festivals and Celebrations */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '7. ಹಬ್ಬಗಳು, ಉತ್ಸವಗಳು ಮತ್ತು ಜಾತ್ರೆಗಳು' : '7. Festivals and Celebrations'}</span>
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        {(language === 'kn' ? activeProfile.festivalsKn : activeProfile.festivalsEn).map((f, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 text-[17px] text-[#594638] font-normal flex items-start gap-2.5">
                            <span className="text-[#713B36] font-bold mt-0.5">✦</span>
                            <span className="leading-snug">{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SECTION 8: Traditional Food and Cuisine */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Utensils className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '8. ಸಾಂಪ್ರದಾಯಿಕ ಆಹಾರ ಮತ್ತು ಪಾಕಪದ್ಧತಿ' : '8. Traditional Food and Cuisine'}</span>
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        {(language === 'kn' ? activeProfile.cuisineKn : activeProfile.cuisineEn).map((item, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/30 text-[17px] text-[#594638] font-normal flex items-start gap-2.5">
                            <span className="text-[#A95636] font-bold mt-0.5">✦</span>
                            <span className="leading-snug">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SECTION 9: Arts, Crafts and Local Specialties */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Award className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '9. ಕಲೆಗಳು, ಕರಕುಶಲತೆ ಮತ್ತು ಸ್ಥಳೀಯ ವೈಶಿಷ್ಟ್ಯಗಳು' : '9. Arts, Crafts and Local Specialties'}</span>
                      </h5>
                      <ul className="space-y-2.5 pt-2">
                        {(language === 'kn' ? activeProfile.artsCraftsKn : activeProfile.artsCraftsEn).map((craft, idx) => (
                          <li key={idx} className="p-3.5 rounded-xl bg-[#EFE3CD]/50 border border-[#C49A45]/30 text-[17px] text-[#594638] font-normal flex items-start gap-3">
                            <span className="text-[#C49A45] font-bold mt-0.5">✦</span>
                            <span className="leading-relaxed">{craft}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* SECTION 10: Famous Personalities */}
                    <div className="space-y-3 pb-8 border-b border-[#C49A45]/25">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '10. ಪ್ರಸಿದ್ಧ ವ್ಯಕ್ತಿಗಳು ಮತ್ತು ಸಾಹಿತ್ಯ ಸಾಧಕರು' : '10. Famous Personalities'}</span>
                      </h5>
                      <ul className="space-y-2.5 pt-2">
                        {(language === 'kn' ? activeProfile.personalitiesKn : activeProfile.personalitiesEn).map((p, idx) => (
                          <li key={idx} className="p-3.5 rounded-xl bg-[#EFE3CD]/50 border border-[#C49A45]/30 text-[17px] text-[#594638] font-normal flex items-start gap-3">
                            <span className="text-[#713B36] font-bold mt-0.5">★</span>
                            <span className="leading-relaxed">{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* SECTION 11: Transportation and Connectivity */}
                    <div className="p-6 rounded-2xl bg-[#EFE3CD]/80 border border-[#C49A45]/40 space-y-4">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#713B36] flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#A95636]" />
                        <span>{language === 'kn' ? '11. ಸಾರಿಗೆ ಮತ್ತು ಸಂಪರ್ಕ ವ್ಯವಸ್ಥೆ' : '11. Transportation and Connectivity'}</span>
                      </h5>
                      <div className="space-y-3 text-[17px] text-[#594638]">
                        <div className="flex items-start gap-3">
                          <Plane className="w-5 h-5 text-[#A95636] shrink-0 mt-1" />
                          <div>
                            <span className="font-bold text-[#292821] block text-sm">
                              {language === 'kn' ? 'ವಾಯು ಸಂಪರ್ಕ (Air):' : 'Air Connectivity:'}
                            </span>
                            <span className="leading-relaxed">
                              {language === 'kn' ? activeProfile.connectivityKn.air : activeProfile.connectivityEn.air}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <Train className="w-5 h-5 text-[#A95636] shrink-0 mt-1" />
                          <div>
                            <span className="font-bold text-[#292821] block text-sm">
                              {language === 'kn' ? 'ರೈಲು ಸಂಪರ್ಕ (Rail):' : 'Rail Connectivity:'}
                            </span>
                            <span className="leading-relaxed">
                              {language === 'kn' ? activeProfile.connectivityKn.rail : activeProfile.connectivityEn.rail}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <MapPin className="w-5 h-5 text-[#A95636] shrink-0 mt-1" />
                          <div>
                            <span className="font-bold text-[#292821] block text-sm">
                              {language === 'kn' ? 'ರಸ್ತೆ ಸಾರಿಗೆ (Roadways):' : 'Road Transport:'}
                            </span>
                            <span className="leading-relaxed">
                              {language === 'kn' ? activeProfile.connectivityKn.road : activeProfile.connectivityEn.road}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 12: Important Facts and References */}
                    <div className="space-y-3 pb-8">
                      <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#A95636] flex items-center gap-2">
                        <Info className="w-4 h-4 text-[#C49A45]" />
                        <span>{language === 'kn' ? '12. ಪ್ರಮುಖ ಸಂಗತಿಗಳು ಮತ್ತು ಉಲ್ಲೇಖಗಳು' : '12. Important Facts and References'}</span>
                      </h5>
                      <ul className="space-y-2.5 pt-2">
                        {(language === 'kn' ? activeProfile.factsKn : activeProfile.factsEn).map((fact, idx) => (
                          <li key={idx} className="p-4 rounded-xl bg-[#EFE3CD]/60 border border-[#C49A45]/35 text-[17px] text-[#594638] font-normal flex items-start gap-3">
                            <span className="text-[#C49A45] font-bold mt-0.5">✦</span>
                            <span className="leading-relaxed">{fact}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>

              {/* Modal Clean Footer Bar */}
              <div className="px-6 py-3.5 border-t border-[#C49A45]/30 bg-[#EFE3CD]/80 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#713B36]">
                  <span className="hidden sm:inline">
                    {language === 'kn' ? 'ಪ್ರಸ್ತುತ ವೀಕ್ಷಣೆ:' : 'Current View:'}
                  </span>
                  <span className="font-bold text-[#292821] capitalize bg-[#F8F3E8] px-2.5 py-1 rounded-md border border-[#C49A45]/30">
                    {activeModalTab === 'overview'
                      ? (language === 'kn' ? 'ಅವಲೋಕನ' : 'District Overview')
                      : activeModalTab === 'photo'
                      ? (language === 'kn' ? 'ಛಾಯಾಚಿತ್ರ ವೀಕ್ಷಣೆ' : 'Photograph Viewer')
                      : (language === 'kn' ? 'ಸಮಗ್ರ ಪಠ್ಯ ಮಾಹಿತಿ' : 'District Information')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveDistrict(null)}
                  className="px-6 py-2 rounded-xl bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] text-xs font-bold shadow-xs transition-colors"
                >
                  {language === 'kn' ? 'ಮುಚ್ಚಿರಿ' : 'Close Details'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
