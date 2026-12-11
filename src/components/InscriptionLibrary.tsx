import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Columns4,
  Heart,
  LayoutGrid,
  List,
  Loader2,
  MapPin,
  Search,
} from 'lucide-react';
import type { Inscription, Language } from '../types/inscription';
import { HERO_STONE_IMAGE, HISTORICAL_INSCRIPTIONS } from '../data/inscriptions';
import { getCopy } from '../data/translations';
import { fetchInscriptionsApi } from '../services/apiClient';
import { SpeakSnippetButton, SpeechCadenceToggle } from './common/SpeakSnippetButton';
import { DynastyTimelineView } from './library/DynastyTimelineView';
import {
  ArchitecturalLightRays,
  CinematicReveal,
  CinematicImageFrame,
  Exhibition3DCard,
  ParallaxLayer,
  GoldRuleDraw,
  GoldenDustField,
  FloatingHeritageMotif,
  HERITAGE_EASE,
  MUSEUM_SPRING,
  BIDIRECTIONAL_VIEWPORT,
  ScrollDepthStage,
} from './motion/HeritageMotion';

interface InscriptionLibraryProps {
  language: Language;
  initialSelectedId?: string | null;
  initialViewMode?: 'grid' | 'list' | 'timeline';
  onClearInitialSelected?: () => void;
  favouriteIds: string[];
  onToggleFavourite: (id: string) => void;
}

export function InscriptionLibrary({
  language,
  initialSelectedId,
  initialViewMode,
  onClearInitialSelected,
  favouriteIds,
  onToggleFavourite,
}: InscriptionLibraryProps) {
  const copy = getCopy(language);
  const [query, setQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'timeline'>(initialViewMode || 'grid');
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId || null);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [inscriptions, setInscriptions] = useState<Inscription[]>(HISTORICAL_INSCRIPTIONS);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
      setActiveGalleryIdx(0);
      onClearInitialSelected?.();
    }
  }, [initialSelectedId, onClearInitialSelected]);

  useEffect(() => {
    if (initialViewMode) {
      setViewMode(initialViewMode);
    }
  }, [initialViewMode]);

  useEffect(() => {
    let active = true;
    const matchesLocalFilters = (item: Inscription) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.titleEn.toLowerCase().includes(q) ||
        item.titleKn.includes(q) ||
        item.dynastyEn.toLowerCase().includes(q) ||
        item.dynastyKn.includes(q) ||
        item.locationEn.toLowerCase().includes(q) ||
        item.periodEn.toLowerCase().includes(q);
      const matchesPeriod =
        periodFilter === 'all' || item.periodBucket === periodFilter;
      const matchesLocation =
        locationFilter === 'all' || item.district === locationFilter;
      return matchesQuery && matchesPeriod && matchesLocation;
    };

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const items = await fetchInscriptionsApi({
          q: query,
          period: periodFilter,
          district: locationFilter,
        });
        if (active) {
          const existingIds = new Set(items.map((item) => item.id));
          const curatedExtras = HISTORICAL_INSCRIPTIONS.filter(
            (item) => !existingIds.has(item.id) && matchesLocalFilters(item)
          );
          setInscriptions([...items, ...curatedExtras]);
        }
      } catch {
        if (active) {
          setInscriptions(HISTORICAL_INSCRIPTIONS.filter(matchesLocalFilters));
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, periodFilter, locationFilter]);

  const filtered = inscriptions;

  const selected: Inscription | undefined =
    inscriptions.find((item) => item.id === selectedId) ||
    HISTORICAL_INSCRIPTIONS.find((item) => item.id === selectedId);

  if (selected) {
    const isFav = favouriteIds.includes(selected.id);
    const activeImage = selected.galleryImages[activeGalleryIdx] || selected.galleryImages[0];

    return (
      <section className="heritage-atmosphere min-h-screen bg-[#F8F3E8] text-[#292821]">
        {/* Full-Bleed Royal Heritage Exhibition Header */}
        <div className="relative h-[340px] sm:h-[400px] overflow-hidden bg-[#713B36] border-b border-[#C49A45]/50">
          <ArchitecturalLightRays tone="gold" />
          <GoldenDustField tone="dark" count={9} />
          <ParallaxLayer offsetY={26} className="w-full h-[116%] -my-[8%]">
            <img
              src={activeImage.src}
              alt={selected.titleEn}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-35"
            />
          </ParallaxLayer>
          <div className="absolute inset-0 bg-gradient-to-t from-[#713B36] via-[#713B36]/70 to-[#5E2F2B]/50" />

          <div className="absolute inset-0 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#C49A45]/60 bg-[#F8F3E8] text-xs font-bold text-[#713B36] hover:bg-[#EFE3CD] transition-colors shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{copy.library.closeDetails}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleFavourite(selected.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-bold shadow-sm transition-colors ${
                  isFav
                    ? 'border-[#C49A45] bg-[#C49A45] text-[#292821]'
                    : 'border-[#C49A45]/60 bg-[#F8F3E8] text-[#713B36] hover:bg-[#EFE3CD]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                <span>{isFav ? 'Favourited' : 'Save to Favourites'}</span>
              </button>
            </div>

            <div className="max-w-3xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8D7B8]">
                {language === 'kn' ? selected.periodKn : selected.periodEn} ·{' '}
                {language === 'kn' ? selected.dynastyKn : selected.dynastyEn}
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#F8F3E8]">
                {selected.titleEn}
              </h2>
              <p className="font-kannada text-xl font-semibold text-[#E8D7B8]">{selected.titleKn}</p>
              <p className="flex items-center gap-1.5 text-xs sm:text-sm text-[#F8F3E8]/85 pt-1">
                <MapPin className="w-4 h-4 text-[#C49A45] shrink-0" />
                <span>{language === 'kn' ? selected.locationKn : selected.locationEn}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Exhibition Detail Body */}
        <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <CinematicReveal variant="slide-left" className="lg:col-span-6 space-y-3">
              <figure className="rounded-2xl overflow-hidden border border-[#C49A45]/50 bg-[#EFE3CD] shadow-sm">
                <div className="aspect-[4/3] bg-[#292821] overflow-hidden">
                  <CinematicImageFrame key={activeImage.src} className="w-full h-full" parallaxOffset={16}>
                    <img
                      src={activeImage.src}
                      alt={selected.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </CinematicImageFrame>
                </div>
                <figcaption className="px-4 py-3 text-xs italic text-[#594638] border-t border-[#C49A45]/30 bg-[#EFE3CD]">
                  {language === 'kn' ? activeImage.captionKn : activeImage.captionEn}
                </figcaption>
              </figure>

              {selected.galleryImages.length > 1 && (
                <div className="flex items-center gap-2.5">
                  {selected.galleryImages.map((img, idx) => (
                    <button
                      key={img.src}
                      type="button"
                      onClick={() => setActiveGalleryIdx(idx)}
                      className={`w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                        idx === activeGalleryIdx
                          ? 'border-[#713B36] scale-[1.03] shadow-sm'
                          : 'border-[#C49A45]/40 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img.src}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </CinematicReveal>

            <CinematicReveal variant="slide-right" delay={0.08} className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#A95636]">
                  {copy.library.background}
                </h3>
                <GoldRuleDraw className="h-0.5 w-16 rounded-full bg-[#C49A45]" />
                <p
                  className={`text-sm sm:text-base text-[#594638] font-medium leading-relaxed ${
                    language === 'kn' ? 'font-kannada-sans' : ''
                  }`}
                >
                  {language === 'kn'
                    ? selected.historicalBackgroundKn
                    : selected.historicalBackgroundEn}
                </p>
              </div>

              <dl className="divide-y divide-[#C49A45]/30 border-t border-b border-[#C49A45]/30 text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#594638] font-medium">Script</dt>
                  <dd className="font-bold text-right text-[#713B36]">
                    {selected.scriptType}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#594638] font-medium">Dynasty</dt>
                  <dd className="font-bold text-right text-[#292821]">
                    {language === 'kn' ? selected.dynastyKn : selected.dynastyEn}
                  </dd>
                </div>
              </dl>
            </CinematicReveal>
          </div>

          {/* Dual-Pane Verified Text with Audio Pronunciation */}
          {selected.verifiedOriginalText && (
            <CinematicReveal
              variant="scale-depth"
              className="rounded-2xl border-2 border-[#C49A45]/50 bg-[#EFE3CD]/70 overflow-hidden shadow-sm"
            >
              <div className="px-6 sm:px-8 py-3 border-b border-[#C49A45]/30 bg-[#EFE3CD] flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#713B36]">
                  {language === 'kn'
                    ? 'ಶಾಸನ ಪಠ್ಯ ಮತ್ತು ಧ್ವನಿ ಉಚ್ಚಾರಣೆ'
                    : 'Epigraphic Reading & Audio Pronunciation'}
                </span>
                <SpeechCadenceToggle language={language} />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-11">
                <div className="lg:col-span-5 p-6 sm:p-8 space-y-3 bg-[#F8F3E8]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#A95636]">
                      {copy.library.verifiedOriginal}
                    </h3>
                    <SpeakSnippetButton
                      snippetId={`lib-${selected.id}-ancient`}
                      text={selected.verifiedOriginalText}
                      language={language}
                      labelEn="Listen Ancient"
                      labelKn="ಪ್ರಾಚೀನ ಕೇಳಿ"
                      tone="terracotta"
                    />
                  </div>
                  <p className="font-kannada text-lg sm:text-xl text-[#292821] whitespace-pre-wrap leading-loose font-semibold">
                    {selected.verifiedOriginalText}
                  </p>
                </div>

                <div className="lg:col-span-1 flex items-center justify-center py-2 lg:py-6">
                  <GoldRuleDraw
                    orientation="vertical"
                    className="w-full h-px lg:w-px lg:h-full bg-gradient-to-b from-transparent via-[#C49A45] to-transparent"
                  />
                </div>

                {selected.verifiedModernKannada && (
                  <div className="lg:col-span-5 p-6 sm:p-8 space-y-3 bg-[#EFE3CD]/85">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#713B36]">
                        {copy.library.verifiedModern}
                      </h3>
                      <SpeakSnippetButton
                        snippetId={`lib-${selected.id}-modern`}
                        text={selected.verifiedModernKannada}
                        language={language}
                        labelEn="Listen Modern"
                        labelKn="ಆಧುನಿಕ ಕೇಳಿ"
                        tone="olive"
                      />
                    </div>
                    <p className="font-kannada text-lg sm:text-xl text-[#292821] whitespace-pre-wrap leading-loose">
                      {selected.verifiedModernKannada}
                    </p>
                  </div>
                )}
              </div>
            </CinematicReveal>
          )}

          {/* Key Historical Terms */}
          <div className="space-y-4">
            <CinematicReveal variant="rise">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#A95636]">
                {copy.library.keyTerms}
              </h3>
            </CinematicReveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {selected.keyTerms.map((term, idx) => (
                <motion.div
                  key={term.ancient}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={BIDIRECTIONAL_VIEWPORT}
                  transition={{ duration: 0.42, delay: (idx % 3) * 0.06, ease: HERITAGE_EASE }}
                  whileHover={{ y: -4 }}
                  className="heritage-shine p-5 rounded-xl border border-[#C49A45]/40 bg-[#EFE3CD]/80 shadow-xs hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-kannada font-bold text-base text-[#713B36]">
                      {term.ancient} → <span className="text-[#496B50]">{term.modern}</span>
                    </p>
                    <SpeakSnippetButton
                      snippetId={`lib-${selected.id}-term-${idx}`}
                      text={`${term.ancient}. ${term.modern}`}
                      language={language}
                      variant="icon"
                      tone="terracotta"
                    />
                  </div>
                  <p className="text-xs text-[#594638] font-medium mt-1.5 leading-relaxed">
                    {language === 'kn' ? term.meaningKn : term.meaningEn}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Sources */}
          <div className="border-t border-[#C49A45]/30 pt-6 space-y-2 text-xs text-[#594638]">
            <p>
              <strong className="font-bold text-[#713B36]">
                {copy.library.scholarlyNote}:
              </strong>{' '}
              {language === 'kn' ? selected.scholarlyNoteKn : selected.scholarlyNoteEn}
            </p>
            <div>
              <strong className="font-bold text-[#713B36]">
                {copy.library.sources}:
              </strong>
              <ul className="list-disc list-inside mt-1 space-y-0.5">
                {selected.sources.map((src) => (
                  <li key={src}>{src}</li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </section>
    );
  }

  return (
    <section className="heritage-atmosphere min-h-screen bg-[#F8F3E8] text-[#292821] relative overflow-hidden">
      {/* Full-Bleed Royal Heritage Banner with Parallax */}
      <div className="relative h-64 sm:h-72 overflow-hidden bg-[#713B36] border-b border-[#C49A45]/50">
        <ArchitecturalLightRays tone="gold" />
        <GoldenDustField tone="dark" count={9} />
        <ParallaxLayer offsetY={42} className="w-full h-[122%] -my-[11%]">
          <img
            src={HERO_STONE_IMAGE}
            alt="Ancient Karnataka inscription museum archive"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-35"
          />
        </ParallaxLayer>
        <div className="absolute inset-0 bg-gradient-to-r from-[#713B36] via-[#713B36]/80 to-[#5E2F2B]/50" />
        <FloatingHeritageMotif
          variant="mandala"
          positionClassName="top-6 right-10 hidden md:block opacity-75"
          parallaxOffset={48}
        />
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-8">
          <CinematicReveal variant="curtain">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8D7B8]">
              {language === 'kn' ? 'ಡಿಜಿಟಲ್ ಶಾಸನ ಸಂಗ್ರಹಾಲಯ' : 'Digital Epigraphic Museum'}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#F8F3E8] mt-1">
              {copy.library.title}
            </h2>
            <p
              className={`mt-2 text-sm sm:text-base text-[#E8D7B8] max-w-2xl font-medium ${
                language === 'kn' ? 'font-kannada-sans' : ''
              }`}
            >
              {copy.library.subtitle}
            </p>
          </CinematicReveal>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 relative z-10">
        {/* Search & Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-5 border-b border-[#C49A45]/30">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-4 h-4 text-[#A95636] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.library.searchPlaceholder}
                className="heritage-input-focus w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-[#292821] placeholder-[#594638]/60 shadow-xs"
              />
            </div>

            <select
              aria-label="Filter by historical period"
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              disabled={viewMode === 'timeline'}
              className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-[#292821] shadow-xs disabled:opacity-50"
            >
              <option value="all">All Periods</option>
              <option value="5th-century">5th Century CE</option>
              <option value="6th-century">6th Century CE</option>
              <option value="7th-8th-century">7th–8th Century CE</option>
              <option value="9th-10th-century">9th–10th Century CE</option>
              <option value="11th-12th-century">11th–12th Century CE</option>
            </select>

            <select
              aria-label="Filter by district"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              disabled={viewMode === 'timeline'}
              className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-[#C49A45]/50 bg-[#F8F3E8] text-[#292821] shadow-xs disabled:opacity-50"
            >
              <option value="all">All Locations</option>
              <option value="Hassan">Hassan District</option>
              <option value="Bagalkot">Bagalkot District</option>
              <option value="Shivamogga">Shivamogga District</option>
              <option value="Mandya">Mandya District</option>
            </select>
          </div>

          <div
            role="tablist"
            aria-label={language === 'kn' ? 'ಪ್ರದರ್ಶನ ವಿಧಾನ' : 'Library view mode'}
            className="inline-flex items-center gap-1 p-1 rounded-lg border border-[#C49A45]/40 bg-[#EFE3CD] self-start shadow-xs shrink-0"
          >
            {(
              [
                { id: 'grid', label: copy.library.gridView, aria: 'Grid view', Icon: LayoutGrid },
                { id: 'list', label: copy.library.listView, aria: 'List view', Icon: List },
                { id: 'timeline', label: copy.library.timelineView, aria: 'Dynasty Timeline view', Icon: Columns4 },
              ] as const
            ).map(({ id, label, aria, Icon }) => {
              const isModeActive = viewMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isModeActive}
                  onClick={() => setViewMode(id)}
                  aria-label={aria}
                  className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isModeActive
                      ? 'text-[#F8F3E8]'
                      : 'text-[#594638] hover:text-[#292821]'
                  }`}
                >
                  {isModeActive && (
                    <motion.span
                      layoutId="library-view-pill"
                      transition={MUSEUM_SPRING}
                      className="absolute inset-0 rounded-md bg-[#713B36] shadow-xs"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {viewMode === 'timeline' ? (
          <DynastyTimelineView
            language={language}
            inscriptions={HISTORICAL_INSCRIPTIONS}
            onSelectInscription={(id) => {
              setSelectedId(id);
              setActiveGalleryIdx(0);
            }}
          />
        ) : isLoading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-sm font-medium text-[#713B36]">
            <Loader2 className="w-4 h-4 animate-spin text-[#A95636]" />
            <span>Loading inscriptions...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm font-medium text-[#594638]">
            No inscriptions match your current search and filter criteria.
          </div>
        ) : (
          <ScrollDepthStage
            key={`${periodFilter}-${locationFilter}-${viewMode}`}
            className={
              viewMode === 'grid'
                ? 'heritage-perspective grid grid-cols-1 md:grid-cols-2 gap-6'
                : 'heritage-perspective space-y-4'
            }
          >
            {filtered.map((item, idx) => {
              const isFav = favouriteIds.includes(item.id);
              return (
                <Exhibition3DCard
                  key={item.id}
                  delay={(idx % 2) * 0.08}
                  className={`heritage-shine group rounded-2xl border border-[#C49A45]/40 bg-[#EFE3CD] shadow-sm hover:shadow-[0_18px_36px_-8px_rgba(113,59,54,0.22)] hover:border-[#A95636] overflow-hidden ${
                    viewMode === 'list' ? 'flex flex-col sm:flex-row' : 'flex flex-col'
                  }`}
                >
                  <div
                    className={`relative overflow-hidden ${
                      viewMode === 'list'
                        ? 'sm:w-72 shrink-0 aspect-[4/3] sm:aspect-auto'
                        : 'aspect-[16/10]'
                    }`}
                  >
                    <img
                      src={item.imagePath}
                      alt={item.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#292821]/80 via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded text-[11px] font-bold bg-[#F8F3E8]/95 text-[#713B36] border border-[#C49A45]/50 shadow-xs">
                      {language === 'kn' ? item.periodKn : item.periodEn}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavourite(item.id)}
                      aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
                      className={`absolute top-3 right-3 p-2 rounded-lg border shadow-xs transition-colors ${
                        isFav
                          ? 'border-[#C49A45] bg-[#C49A45] text-[#292821]'
                          : 'border-[#C49A45]/60 bg-[#F8F3E8]/90 text-[#713B36] hover:bg-[#EFE3CD]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4 bg-[#EFE3CD] text-[#292821]">
                    <div>
                      <p className="text-xs font-bold text-[#A95636]">
                        {language === 'kn' ? item.dynastyKn : item.dynastyEn}
                      </p>
                      <h3 className="font-display text-2xl font-bold text-[#292821] group-hover:text-[#713B36] transition-colors mt-1">
                        {item.titleEn}
                      </h3>
                      <p className="font-kannada text-base font-semibold text-[#713B36]">{item.titleKn}</p>
                      <p
                        className={`mt-3 text-sm text-[#594638] font-medium leading-relaxed ${
                          language === 'kn' ? 'font-kannada-sans' : ''
                        }`}
                      >
                        {language === 'kn' ? item.summaryKn : item.summaryEn}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#C49A45]/25 flex items-center justify-between gap-4">
                      <span className="text-xs text-[#594638] font-semibold truncate">
                        {language === 'kn' ? item.locationKn : item.locationEn}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(item.id);
                          setActiveGalleryIdx(0);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8F3E8] hover:bg-[#713B36] hover:text-[#F8F3E8] border border-[#C49A45]/50 text-xs font-bold text-[#713B36] transition-all shadow-xs shrink-0"
                      >
                        <span>{copy.library.viewDetails}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </Exhibition3DCard>
              );
            })}
          </ScrollDepthStage>
        )}
      </div>
    </section>
  );
}
