import { useEffect, useRef } from 'react';
import type { Language } from '../../types/inscription';
import { ensureGsapRegistered, isReducedMotionPreferred } from '../../lib/gsapSetup';
import steleImg from '../../assets/images/hero_cinematic_stele_1796216270363.jpg';
import halmidiDetailImg from '../../assets/images/inscription_halmidi_1795080555185.jpg';

interface ScrollStoryBridgeProps {
  language: Language;
}

const STORY_GLYPHS = [
  { glyph: 'ಕ', eraEn: 'c. 450 CE · Kadamba', eraKn: 'ಕ್ರಿ.ಶ. 450 · ಕದಂಬ' },
  { glyph: 'ಱ', eraEn: 'c. 700 CE · Chalukya', eraKn: 'ಕ್ರಿ.ಶ. 700 · ಚಾಲುಕ್ಯ' },
  { glyph: 'ೞ', eraEn: 'c. 850 CE · Rashtrakuta', eraKn: 'ಕ್ರಿ.ಶ. 850 · ರಾಷ್ಟ್ರಕೂಟ' },
  { glyph: 'ಶ್ರೀ', eraEn: 'c. 1117 CE · Hoysala', eraKn: 'ಕ್ರಿ.ಶ. 1117 · ಹೊಯ್ಸಳ' },
];

/**
 * Connected Immersive Scroll Story section bridging the 3D Hero Monument to the
 * Horizontal Heritage Journey. Driven by GSAP + ScrollTrigger scrub choreography.
 */
export function ScrollStoryBridge({ language }: ScrollStoryBridgeProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stoneFrameRef = useRef<HTMLDivElement>(null);
  const detailFrameRef = useRef<HTMLDivElement>(null);
  const lineFillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isReducedMotionPreferred()) return;

    const { gsap } = ensureGsapRegistered();
    const ctx = gsap.context(() => {
      if (stoneFrameRef.current) {
        gsap.fromTo(
          stoneFrameRef.current,
          { clipPath: 'inset(14% 6% 14% 6% round 22px)', scale: 1.08 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 22px)',
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 82%',
              end: 'center center',
              scrub: 0.7,
            },
          }
        );
      }

      if (detailFrameRef.current) {
        gsap.fromTo(
          detailFrameRef.current,
          { y: 54, rotate: -2 },
          {
            y: -26,
            rotate: 1.5,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.85,
            },
          }
        );
      }

      gsap.from('.story-glyph-chip', {
        y: 28,
        opacity: 0,
        scale: 0.9,
        stagger: 0.12,
        duration: 0.7,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.story-glyph-grid',
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      });

      if (lineFillRef.current) {
        gsap.fromTo(
          lineFillRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 70%',
              end: 'bottom 40%',
              scrub: 0.6,
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="story-bridge-section"
      ref={sectionRef}
      className="py-20 sm:py-28 bg-[#F8F3E8] border-b border-[#C49A45]/35 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Layered Stone Texture Reveal + Floating Chisel Detail */}
          <div className="lg:col-span-6 relative">
            <div
              ref={stoneFrameRef}
              className="relative aspect-[4/3] rounded-[22px] overflow-hidden border-2 border-[#C49A45]/55 bg-[#231B15] shadow-[0_24px_50px_-14px_rgba(68,45,30,0.38)]"
            >
              <img
                src={steleImg}
                alt="Ancient Kannada stone carving relief"
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#1A130E]/82 via-transparent to-black/15"
              />
              <div className="absolute bottom-5 inset-x-5 text-[#FFF9ED]">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5B45B]">
                  {language === 'kn' ? 'ಶಿಲೆಯಿಂದ ಶಬ್ದಕ್ಕೆ' : 'Chapter I · From Stone to Living Script'}
                </p>
                <p className="font-kannada text-lg sm:text-xl font-bold mt-1">
                  “ನಮಃ ಶ್ರೀಮತ್ಕದಮ್ಬಪನ್ ತ್ಯಾಗಸಮ್ಪನ್ನನ್”
                </p>
              </div>
            </div>

            {/* Parallax Inset Chisel Detail Card */}
            <div
              ref={detailFrameRef}
              className="hidden sm:flex items-center gap-3.5 absolute -bottom-7 -right-4 lg:-right-8 p-3.5 rounded-2xl bg-[#EFE3CD] border-2 border-[#C49A45]/70 shadow-xl max-w-[270px] will-change-transform"
            >
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#C49A45]/45 shrink-0">
                <img
                  src={halmidiDetailImg}
                  alt="Halmidi engraved chisel lines"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#A95636] block">
                  {language === 'kn' ? 'ಉಳಿಯ ಕೆತ್ತನೆ' : 'Chisel Epigraphy'}
                </span>
                <p className="font-display text-sm font-bold text-[#292821] leading-snug">
                  {language === 'kn' ? 'ಕಬ್ಬಿಣದ ಉಳಿ & ಮರಳುಗಲ್ಲು' : 'Hand-Carved Sandstone'}
                </p>
                <p className="text-[11px] text-[#594638] font-medium">
                  {language === 'kn' ? '1,575+ ವರ್ಷಗಳ ಇತಿಹಾಸ' : '1,575+ Years Preserved'}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Connected Editorial Storytelling & Emerging Ancient Kannada Glyphs */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#A95636]">
                {language === 'kn' ? 'ಕಾಲಾನುಕ್ರಮ ಕಥನ' : 'Immersive Scroll Chronicle'}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#292821] leading-[1.08]">
                {language === 'kn'
                  ? 'ಶಿಲಾರೂಪದಿಂದ ಅಕ್ಷರ ಪರಂಪರೆಯತ್ತ ಪಯಣ'
                  : 'Stone Textures Evolve Into Living Letters'}
              </h2>
            </div>

            <div className="h-[2px] w-full max-w-xs bg-[#C49A45]/25 rounded-full overflow-hidden">
              <div
                ref={lineFillRef}
                className="origin-left h-full w-full bg-gradient-to-r from-[#C49A45] via-[#A95636] to-[#713B36]"
              />
            </div>

            <p
              className={`text-base text-[#594638] leading-relaxed font-medium ${
                language === 'kn' ? 'font-kannada-sans' : ''
              }`}
            >
              {language === 'kn'
                ? 'ಕದಂಬರ ಕಾಲದ ಪೆಟ್ಟಿಗೆ-ತಲೆಯ ಅಕ್ಷರಗಳಿಂದ ಹಿಡಿದು ಚಾಲುಕ್ಯ ಬಂಡೆ ಕಾವ್ಯ, ರಾಷ್ಟ್ರಕೂಟ ವ್ಯಾಕರಣ ಹಾಗೂ ಹೊಯ್ಸಳ ಶಿಲ್ಪ ಶಾಸನಗಳವರೆಗೆ ಕನ್ನಡ ಲಿಪಿ ನಡೆದುಬಂದ ಸಜೀವ ಹಾದಿಯನ್ನು ಅನುಭವಿಸಿ.'
                : 'Watch weathered Deccan sandstone give way to ancient Kannada letterforms—tracing how box-headed Kadamba engravings matured into classical Halegannada verse and enduring Karnataka monuments.'}
            </p>

            {/* Emerging Historical Glyphs Row */}
            <div className="story-glyph-grid grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {STORY_GLYPHS.map((item) => (
                <div
                  key={item.glyph}
                  className="story-glyph-chip p-3.5 rounded-2xl bg-[#EFE3CD]/85 border border-[#C49A45]/45 text-center space-y-1 shadow-2xs hover:border-[#A95636] transition-colors"
                >
                  <div className="font-kannada text-2xl sm:text-3xl font-bold text-[#713B36] leading-tight">
                    {item.glyph}
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#594638]">
                    {language === 'kn' ? item.eraKn : item.eraEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
