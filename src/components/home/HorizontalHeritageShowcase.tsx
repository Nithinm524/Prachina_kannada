import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Compass, MoveHorizontal } from 'lucide-react';
import type { Language } from '../../types/inscription';
import { ensureGsapRegistered, isReducedMotionPreferred } from '../../lib/gsapSetup';
import { useSmoothHorizontalScroll } from '../../hooks/useSmoothHorizontalScroll';
import {
  ArchitecturalLightRays,
  CinematicReveal,
  GoldenDustField,
  GoldRuleDraw,
} from '../motion/HeritageMotion';
import steleCinematicImg from '../../assets/images/hero_cinematic_stele_1796216270363.jpg';
import halmidiCloseImg from '../../assets/images/inscription_halmidi_1795080555185.jpg';

export interface JourneyPanel {
  id: string;
  number: string;
  titleEn: string;
  titleKn: string;
  kickerEn: string;
  kickerKn: string;
  captionEn: string;
  captionKn: string;
  locationEn: string;
  locationKn: string;
  image: string;
  ctaEn: string;
  ctaKn: string;
  actionType: 'inscriptions' | 'halmidi' | 'heritage' | 'traditions';
}

const JOURNEY_PANELS: JourneyPanel[] = [
  {
    id: 'ancient-kannada',
    number: '01',
    titleEn: 'Ancient Kannada',
    titleKn: 'ಪ್ರಾಚೀನ ಕನ್ನಡ',
    kickerEn: 'PURVADA HALEGANNADA · 5TH CENTURY',
    kickerKn: 'ಪೂರ್ವದ ಹಳೆಗನ್ನಡ ಪರಂಪರೆ',
    captionEn:
      'From Brahmi-inspired Kadamba square-headed glyphs to lyrical Champu and Tripadi verse carved across Karnataka’s stone sanctuaries.',
    captionKn:
      'ಬ್ರಾಹ್ಮಿ ಮೂಲದ ಕದಂಬ ಲಿಪಿಯಿಂದ ಚಂಪೂ ಮತ್ತು ತ್ರಿಪದಿ ಕಾವ್ಯದವರೆಗೆ ಶತಮಾನಗಳ ಕಾಲ ವಿಕಸನಗೊಂಡ ಕನ್ನಡದ ಆದಿ ಸ್ವರೂಪ.',
    locationEn: 'Classical Deccan Plateau',
    locationKn: 'ಪ್ರಾಚೀನ ದಖನ್ ಪ್ರಸ್ಥಭೂಮಿ',
    image: steleCinematicImg,
    ctaEn: 'Explore Script History',
    ctaKn: 'ಲಿಪಿ ಇತಿಹಾಸ ನೋಡಿ',
    actionType: 'inscriptions',
  },
  {
    id: 'halmidi-shasana',
    number: '02',
    titleEn: 'Halmidi Shasana',
    titleKn: 'ಹಲ್ಮಿಡಿ ಶಾಸನ',
    kickerEn: 'KADAMBA DYNASTY · C. 450 CE',
    kickerKn: 'ಕದಂಬ ವಂಶ · ಕ್ರಿ.ಶ. ಸುಮಾರು 450',
    captionEn:
      'The earliest known dated stone inscription in Kannada, engraved in sandstone during Kadamba King Kakusthavarma’s reign.',
    captionKn:
      'ಕನ್ನಡ ಭಾಷೆಯ ಪ್ರಪ್ರಥಮ ದಿನಾಂಕಿತ ಶಿಲಾಶಾಸನ. ಕದಂಬ ದೊರೆ ಕಾಕುಸ್ಥವರ್ಮನ ಆಳ್ವಿಕೆಯಲ್ಲಿ ಕೆತ್ತಲಾದ ಅಪೂರ್ವ ದಾಖಲೆ.',
    locationEn: 'Halmidi, Hassan District',
    locationKn: 'ಹಲ್ಮಿಡಿ, ಹಾಸನ ಜಿಲ್ಲೆ',
    image: halmidiCloseImg,
    ctaEn: 'Open Halmidi Archive',
    ctaKn: 'ಹಲ್ಮಿಡಿ ದಾಖಲೆ ತೆರೆಯಿರಿ',
    actionType: 'halmidi',
  },
  {
    id: 'kannada-inscriptions',
    number: '03',
    titleEn: 'Kannada Inscriptions',
    titleKn: 'ಕನ್ನಡ ಶಿಲಾಶಾಸನಗಳು',
    kickerEn: 'HERO STONES & TEMPLE EDICTS',
    kickerKn: 'ವೀರಗಲ್ಲು ಮತ್ತು ದೇವಾಲಯ ಶಾಸನಗಳು',
    captionEn:
      'Thousands of hero stones, Badami cliff poems, and octagonal granite pillars recording civic governance, poetry, and sacrifice.',
    captionKn:
      'ವೀರಗಲ್ಲುಗಳು, ಬಾದಾಮಿ ಬಂಡೆ ಶಾಸನಗಳು ಮತ್ತು ಗ್ರಾನೈಟ್ ಕಂಬಗಳಲ್ಲಿ ದಾಖಲಾದ ಕರ್ನಾಟಕದ ಶೌರ್ಯ, ಸಾಹಿತ್ಯ ಮತ್ತು ಆಡಳಿತ.',
    locationEn: 'Talagunda, Badami & Shravanabelagola',
    locationKn: 'ತಾಳಗುಂದ, ಬಾದಾಮಿ ಮತ್ತು ಶ್ರವಣಬೆಳಗೊಳ',
    image: '/assets/heritage/talagunda.jpg',
    ctaEn: 'Inspect Inscriptions',
    ctaKn: 'ಶಾಸನಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ',
    actionType: 'inscriptions',
  },
  {
    id: 'karnataka-architecture',
    number: '04',
    titleEn: 'Karnataka Architecture',
    titleKn: 'ಕರ್ನಾಟಕ ವಾಸ್ತುಶಿಲ್ಪ',
    kickerEn: 'CHALUKYA & HOYSALA MASTERY',
    kickerKn: 'ಚಾಲುಕ್ಯ ಮತ್ತು ಹೊಯ್ಸಳ ಶಿಲ್ಪಕಲೆ',
    captionEn:
      'Stellate soapstone shrines of Belur-Halebidu and the Vesara coronation temples of Pattadakal uniting Nagara and Dravidian forms.',
    captionKn:
      'ಬೇಲೂರು-ಹಳೇಬೀಡಿನ ನಕ್ಷತ್ರಾಕಾರದ ದೇಗುಲಗಳು ಮತ್ತು ಪಟ್ಟದಕಲ್ಲಿನ ಚಾಲುಕ್ಯ ವೇಸರ ಶೈಲಿಯ ಭವ್ಯ ವಾಸ್ತುಶಿಲ್ಪ.',
    locationEn: 'Belur, Halebidu & Pattadakal',
    locationKn: 'ಬೇಲೂರು, ಹಳೇಬೀಡು ಮತ್ತು ಪಟ್ಟದಕಲ್ಲು',
    image: '/assets/heritage/belur.jpg',
    ctaEn: 'Explore Architecture',
    ctaKn: 'ವಾಸ್ತುಶಿಲ್ಪ ನೋಡಿ',
    actionType: 'heritage',
  },
  {
    id: 'folk-traditions',
    number: '05',
    titleEn: 'Folk Traditions',
    titleKn: 'ಜಾನಪದ ಪರಂಪರೆಗಳು',
    kickerEn: 'LIVING HERITAGE · YAKSHAGANA & DOLLU',
    kickerKn: 'ಜೀವಂತ ಕಲೆಗಳು · ಯಕ್ಷಗಾನ ಮತ್ತು ಡೊಳ್ಳು',
    captionEn:
      'Luminous Yakshagana night theatre, acrobatic Dollu Kunitha drum formations, Veeragase rituals, and handloom heritage attire.',
    captionKn:
      'ಯಕ್ಷಗಾನದ ರಂಗವೈಭವ, ಡೊಳ್ಳು ಕುಣಿತ, ವೀರಗಾಸೆ ಮತ್ತು ಕರ್ನಾಟಕದ ಸಾಂಪ್ರದಾಯಿಕ ಕೈಮಗ್ಗ ವಸ್ತ್ರ ಪರಂಪರೆ.',
    locationEn: 'Coastal & Malenadu Karnataka',
    locationKn: 'ಕರಾವಳಿ ಮತ್ತು ಮಲೆನಾಡು ಕರ್ನಾಟಕ',
    image: '/assets/heritage/yakshagana.jpg',
    ctaEn: 'Discover Traditions',
    ctaKn: 'ಪರಂಪರೆ ನೋಡಿ',
    actionType: 'traditions',
  },
  {
    id: 'historic-destinations',
    number: '06',
    titleEn: 'Historic Destinations',
    titleKn: 'ಐತಿಹಾಸಿಕ ಪ್ರವಾಸಿ ತಾಣಗಳು',
    kickerEn: 'IMPERIAL CITADELS & MONOLITHS',
    kickerKn: 'ಹಂಪಿ, ಮೈಸೂರು ಮತ್ತು ಶ್ರವಣಬೆಳಗೊಳ',
    captionEn:
      'From Hampi’s monolithic Stone Chariot to Mysore Palace and Vindhyagiri’s 57-foot Bahubali colossus across all 31 districts.',
    captionKn:
      'ಹಂಪಿಯ ಕಲ್ಲಿನ ರಥದಿಂದ ಮೈಸೂರು ಅರಮನೆ ಹಾಗೂ ಶ್ರವಣಬೆಳಗೊಳದ ಬಾಹುಬಲಿ ಏಕಶಿಲೆಯವರೆಗೆ ಕರ್ನಾಟಕದ ಅದ್ಭುತ ತಾಣಗಳು.',
    locationEn: 'All 31 Districts of Karnataka',
    locationKn: 'ಕರ್ನಾಟಕದ ಎಲ್ಲಾ 31 ಜಿಲ್ಲೆಗಳು',
    image: '/assets/heritage/hampi.jpg',
    ctaEn: 'Explore Destinations',
    ctaKn: 'ತಾಣಗಳನ್ನು ಅನ್ವೇಷಿಸಿ',
    actionType: 'heritage',
  },
];

interface HorizontalHeritageShowcaseProps {
  language: Language;
  onExploreHalmidi: () => void;
}

export function HorizontalHeritageShowcase({
  language,
  onExploreHalmidi,
}: HorizontalHeritageShowcaseProps) {
  const pinSectionRef = useRef<HTMLDivElement>(null);
  const trackViewportRef = useRef<HTMLDivElement>(null);
  const trackContentRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ReturnType<typeof ensureGsapRegistered>['ScrollTrigger']['prototype'] | null>(null);
  const reducedMotion = isReducedMotionPreferred();

  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [activePanelIdx, setActivePanelIdx] = useState(0);
  const [progressRatio, setProgressRatio] = useState(0);
  const [isDraggingDesktop, setIsDraggingDesktop] = useState(false);

  const dragStartRef = useRef({ x: 0, didDrag: false });

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Desktop GSAP + ScrollTrigger pinned horizontal choreography
  useEffect(() => {
    if (!isDesktop || reducedMotion) return;
    const pinEl = pinSectionRef.current;
    const viewportEl = trackViewportRef.current;
    const trackEl = trackContentRef.current;
    if (!pinEl || !viewportEl || !trackEl) return;

    const { gsap, ScrollTrigger } = ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const getScrollDist = () => Math.max(240, trackEl.scrollWidth - viewportEl.clientWidth);

      const tween = gsap.to(trackEl, {
        x: () => -getScrollDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${getScrollDist() + 260}`,
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = Math.max(0, Math.min(1, self.progress));
            setProgressRatio(p);
            const idx = Math.min(
              JOURNEY_PANELS.length - 1,
              Math.max(0, Math.round(p * (JOURNEY_PANELS.length - 1)))
            );
            setActivePanelIdx(idx);
          },
        },
      });

      scrollTriggerRef.current = tween.scrollTrigger ?? null;

      // Subtle inner-image horizontal depth parallax per panel (MotionSites The Long Look style)
      const imgs = trackEl.querySelectorAll<HTMLElement>('.journey-panel-img');
      imgs.forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -5 },
          {
            xPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('article'),
              containerAnimation: tween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });
    }, pinEl);

    return () => {
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [isDesktop, reducedMotion]);

  // Mobile/reduced-motion smooth drag & swipe controller
  const {
    scrollRef: mobileScrollRef,
    activeIndex: mobileActiveIdx,
    scrollProgress: mobileProgress,
    canScrollLeft,
    canScrollRight,
    isDragging: isMobileDragging,
    didDragRef: mobileDidDragRef,
    scrollByDirection,
    scrollToIndex: mobileScrollToIndex,
    trackProps: mobileTrackProps,
  } = useSmoothHorizontalScroll({
    itemCount: JOURNEY_PANELS.length,
    stepSize: 360,
  });

  const scrollToDesktopPanel = useCallback((idx: number) => {
    const st = scrollTriggerRef.current;
    if (st) {
      const ratio = idx / Math.max(1, JOURNEY_PANELS.length - 1);
      const targetY = st.start + (st.end - st.start) * ratio;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
      return;
    }
    const container = pinSectionRef.current;
    if (!container) return;
    const top = window.scrollY + container.getBoundingClientRect().top;
    window.scrollTo({ top, behavior: 'smooth' });
  }, []);

  // Mouse drag pans the pinned vertical timeline smoothly
  useEffect(() => {
    if (!isDraggingDesktop) return;
    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - dragStartRef.current.x;
      if (Math.abs(dx) > 4) {
        dragStartRef.current.didDrag = true;
      }
      dragStartRef.current.x = e.clientX;
      window.scrollBy({ top: -dx * 1.45, behavior: 'auto' });
    };
    const onUp = () => {
      setIsDraggingDesktop(false);
      window.setTimeout(() => {
        dragStartRef.current.didDrag = false;
      }, 80);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isDraggingDesktop]);

  const handlePanelAction = (panel: JourneyPanel) => {
    if (dragStartRef.current.didDrag || mobileDidDragRef.current) return;
    if (panel.actionType === 'halmidi') {
      onExploreHalmidi();
      return;
    }
    const targetId =
      panel.actionType === 'inscriptions'
        ? 'inscriptions-section'
        : panel.actionType === 'traditions'
        ? 'traditions-section'
        : 'heritage-destinations-section';
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const useGsapPinnedHorizontal = isDesktop && !reducedMotion;

  return (
    <section
      id="journey-experience"
      className="relative bg-[#EFE3CD]/55 border-b border-[#C49A45]/35 overflow-x-clip"
    >
      {useGsapPinnedHorizontal ? (
        <div
          ref={pinSectionRef}
          className="h-screen flex flex-col justify-center overflow-hidden pt-14 pb-6 relative"
        >
          <ArchitecturalLightRays tone="gold" />
          <GoldenDustField tone="gold" count={8} />

          {/* Top Editorial Title & Navigation Controls */}
          <div className="max-w-7xl mx-auto w-full px-6 lg:px-8 mb-5 relative z-10 flex items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#A95636]">
                <Compass className="w-3.5 h-3.5 text-[#C49A45]" />
                <span>
                  {language === 'kn' ? 'ದೃಶ್ಯ ಪರಂಪರೆ ಯಾತ್ರೆ' : 'Horizontal Heritage Journey'}
                </span>
              </div>
              <h2 className="font-display text-3xl lg:text-4xl font-bold tracking-tight text-[#292821]">
                {language === 'kn'
                  ? 'ಕರ್ನಾಟಕದ ಪರಂಪರೆಯ ಮಹಾಯಾತ್ರೆ'
                  : "Journey Through Karnataka's Heritage"}
              </h2>
              <GoldRuleDraw className="h-0.5 w-24 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#594638] bg-[#F8F3E8] px-3 py-1.5 rounded-full border border-[#C49A45]/40">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#A95636]" />
                <span>
                  {language === 'kn' ? 'ಸ್ಕ್ರಾಲ್ ಅಥವಾ ಎಳೆಯಿರಿ' : 'Scroll or Drag Panels'}
                </span>
              </span>
              <span className="text-xs font-bold tabular-nums text-[#713B36] bg-[#F8F3E8] px-3 py-1.5 rounded-lg border border-[#C49A45]/45 shadow-2xs">
                {String(activePanelIdx + 1).padStart(2, '0')} / {String(JOURNEY_PANELS.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                disabled={activePanelIdx === 0}
                onClick={() => scrollToDesktopPanel(Math.max(0, activePanelIdx - 1))}
                aria-label="Previous heritage panel"
                className={`p-2.5 rounded-full border border-[#C49A45]/50 transition-all ${
                  activePanelIdx > 0
                    ? 'bg-[#F8F3E8] hover:bg-[#E8D7B8] text-[#713B36] cursor-pointer shadow-xs'
                    : 'bg-[#F8F3E8]/50 text-[#713B36]/35 cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={activePanelIdx >= JOURNEY_PANELS.length - 1}
                onClick={() =>
                  scrollToDesktopPanel(Math.min(JOURNEY_PANELS.length - 1, activePanelIdx + 1))
                }
                aria-label="Next heritage panel"
                className={`p-2.5 rounded-full border border-[#C49A45]/50 transition-all ${
                  activePanelIdx < JOURNEY_PANELS.length - 1
                    ? 'bg-[#713B36] hover:bg-[#5E2F2B] text-[#F8F3E8] cursor-pointer shadow-xs'
                    : 'bg-[#713B36]/40 text-[#F8F3E8]/55 cursor-not-allowed'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Pinned GSAP Horizontal Track */}
          <div
            ref={trackViewportRef}
            onMouseDown={(e: ReactMouseEvent<HTMLDivElement>) => {
              if (e.button !== 0) return;
              dragStartRef.current = { x: e.clientX, didDrag: false };
              setIsDraggingDesktop(true);
            }}
            className={`relative w-full overflow-hidden pl-[max(1.5rem,calc((100vw-80rem)/2+2rem))] pr-16 select-none ${
              isDraggingDesktop ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div
              ref={trackContentRef}
              className="flex gap-8 items-stretch will-change-transform py-2 w-max"
            >
              {JOURNEY_PANELS.map((panel, idx) => {
                const isFocused = activePanelIdx === idx;
                return (
                  <article
                    key={panel.id}
                    onClick={() => handlePanelAction(panel)}
                    className={`heritage-shine group relative w-[68vw] max-w-[840px] h-[56vh] min-h-[370px] max-h-[520px] shrink-0 rounded-[26px] overflow-hidden border-2 bg-[#231B15] shadow-[0_24px_50px_-14px_rgba(41,40,33,0.45)] cursor-pointer transition-all duration-500 ${
                      isFocused
                        ? 'border-[#C49A45]/85 scale-100 opacity-100'
                        : 'border-[#C49A45]/35 scale-[0.96] opacity-85'
                    }`}
                  >
                    <img
                      src={panel.image}
                      alt={panel.titleEn}
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      draggable={false}
                      className="journey-panel-img w-[112%] h-full -ml-[6%] object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out will-change-transform"
                    />

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#19120D]/92 via-[#19120D]/32 to-black/15"
                    />

                    {/* Top Index & Location Labels */}
                    <div className="absolute top-6 inset-x-7 flex items-center justify-between gap-4">
                      <span className="px-3.5 py-1.5 rounded-full bg-[#19120D]/82 border border-[#E5B45B]/55 text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5B45B]">
                        {panel.number} · {language === 'kn' ? panel.kickerKn : panel.kickerEn}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#F8F3E8]/92 text-[#713B36] text-[11px] font-bold shadow-xs">
                        {language === 'kn' ? panel.locationKn : panel.locationEn}
                      </span>
                    </div>

                    {/* Bottom Editorial Title & CTA */}
                    <div className="absolute bottom-7 inset-x-7 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                      <div className="space-y-2 max-w-xl">
                        <h3 className="font-display text-3xl lg:text-4xl font-bold text-[#FFF9ED] leading-tight [text-shadow:0_2px_16px_rgba(0,0,0,0.5)]">
                          {language === 'kn' ? panel.titleKn : panel.titleEn}
                        </h3>
                        <p
                          className={`text-sm lg:text-base text-[#EFE3CD] font-medium leading-relaxed ${
                            language === 'kn' ? 'font-kannada-sans' : ''
                          }`}
                        >
                          {language === 'kn' ? panel.captionKn : panel.captionEn}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F8F3E8] group-hover:bg-[#E5B45B] text-[#713B36] group-hover:text-[#231B15] text-xs font-bold shadow-md transition-colors shrink-0">
                        <span>{language === 'kn' ? panel.ctaKn : panel.ctaEn}</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Synchronized Bottom Chapter Progress Rail */}
          <div className="max-w-7xl mx-auto w-full px-6 lg:px-8 mt-5 relative z-10 flex items-center justify-between gap-6">
            <div className="flex-1 h-1.5 rounded-full bg-[#C49A45]/25 overflow-hidden">
              <div
                style={{ width: `${Math.max(8, progressRatio * 100)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#C49A45] via-[#A95636] to-[#713B36] transition-[width] duration-75"
              />
            </div>

            <div className="flex items-center gap-2">
              {JOURNEY_PANELS.map((panel, idx) => (
                <button
                  key={panel.id}
                  type="button"
                  onClick={() => scrollToDesktopPanel(idx)}
                  aria-label={`Jump to ${panel.titleEn}`}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    activePanelIdx === idx
                      ? 'bg-[#713B36] text-[#FFF9ED] shadow-xs'
                      : 'bg-[#F8F3E8]/85 text-[#594638] hover:bg-[#E8D7B8] border border-[#C49A45]/35'
                  }`}
                >
                  {panel.number}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Tablet / Mobile & Reduced-Motion Native Touch-Swipe Horizontal Showcase */
        <div className="py-16 sm:py-20 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <CinematicReveal variant="slide-left" className="space-y-2.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A95636]">
                  <Compass className="w-3.5 h-3.5 text-[#C49A45]" />
                  <span>
                    {language === 'kn' ? 'ದೃಶ್ಯ ಪರಂಪರೆ ಯಾತ್ರೆ' : 'Horizontal Heritage Journey'}
                  </span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#292821]">
                  {language === 'kn'
                    ? 'ಕರ್ನಾಟಕದ ಪರಂಪರೆಯ ಮಹಾಯಾತ್ರೆ'
                    : "Journey Through Karnataka's Heritage"}
                </h2>
                <GoldRuleDraw className="h-0.5 w-24 rounded-full bg-gradient-to-r from-[#C49A45] to-[#A95636]" />
              </CinematicReveal>

              <div className="flex items-center gap-2.5 self-start sm:self-end">
                <span className="text-xs font-bold tabular-nums text-[#713B36] bg-[#F8F3E8] px-2.5 py-1 rounded-lg border border-[#C49A45]/40">
                  {String(mobileActiveIdx + 1).padStart(2, '0')} / {String(JOURNEY_PANELS.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  disabled={!canScrollLeft}
                  onClick={() => scrollByDirection('left', 340)}
                  aria-label="Previous panel"
                  className="p-2.5 rounded-full border border-[#C49A45]/50 bg-[#F8F3E8] text-[#713B36] disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={!canScrollRight}
                  onClick={() => scrollByDirection('right', 340)}
                  aria-label="Next panel"
                  className="p-2.5 rounded-full border border-[#C49A45]/50 bg-[#713B36] text-[#F8F3E8] disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={mobileScrollRef}
              {...mobileTrackProps}
              className={`flex gap-5 overflow-x-auto pb-4 pt-1 snap-x snap-mandatory heritage-horizontal-track no-scrollbar select-none ${
                isMobileDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {JOURNEY_PANELS.map((panel) => (
                <article
                  key={panel.id}
                  onClick={() => handlePanelAction(panel)}
                  className="snap-start relative w-[86vw] sm:w-[72vw] h-[400px] sm:h-[440px] shrink-0 rounded-2xl overflow-hidden border-2 border-[#C49A45]/55 bg-[#231B15] shadow-lg cursor-pointer"
                >
                  <img
                    src={panel.image}
                    alt={panel.titleEn}
                    loading="lazy"
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#19120D]/92 via-[#19120D]/30 to-black/15" />

                  <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#19120D]/80 border border-[#E5B45B]/50 text-[10px] font-bold uppercase tracking-wider text-[#E5B45B]">
                      {panel.number} · {language === 'kn' ? panel.kickerKn : panel.kickerEn}
                    </span>
                  </div>

                  <div className="absolute bottom-5 inset-x-5 space-y-2.5">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#FFF9ED]">
                      {language === 'kn' ? panel.titleKn : panel.titleEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#EFE3CD] font-medium line-clamp-2">
                      {language === 'kn' ? panel.captionKn : panel.captionEn}
                    </p>
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8F3E8] text-[#713B36] text-xs font-bold">
                      <span>{language === 'kn' ? panel.ctaKn : panel.ctaEn}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </article>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-1 rounded-full bg-[#C49A45]/25 overflow-hidden">
                <div
                  style={{ width: `${Math.max(12, mobileProgress * 100)}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-[#C49A45] to-[#713B36]"
                />
              </div>
              <div className="flex items-center gap-1.5">
                {JOURNEY_PANELS.map((panel, idx) => (
                  <button
                    key={panel.id}
                    type="button"
                    onClick={() => mobileScrollToIndex(idx)}
                    aria-label={`Panel ${panel.number}`}
                    className={`h-2 rounded-full transition-all ${
                      mobileActiveIdx === idx ? 'w-6 bg-[#713B36]' : 'w-2 bg-[#C49A45]/45'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
