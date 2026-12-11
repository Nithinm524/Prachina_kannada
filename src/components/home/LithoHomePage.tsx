import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language, NavSection } from '../../types/inscription';
import { ensureGsapRegistered, isReducedMotionPreferred } from '../../lib/gsapSetup';
import {
  LithoKannadaParticleCanvas,
  type ParticleCanvasHandle,
} from '../three/LithoKannadaParticleCanvas';
import { CinematicLoader } from './CinematicLoader';
import { CustomCursor } from './CustomCursor';
import { HeroSection } from '../HeroSection';
import { ExploreCivilisationSection } from './ExploreCivilisationSection';
import { SharedMemorySection } from './SharedMemorySection';

interface LithoHomePageProps {
  language: Language;
  onNavigate: (section: NavSection) => void;
  onExploreHalmidi: () => void;
  onOpenLearning: (tab?: 'vocab' | 'expressions' | 'script') => void;
  onOpenDynastyTimeline: () => void;
  onHeaderVisibilityChange: (visible: boolean) => void;
  introAlreadyPlayed: boolean;
  onIntroPlayed: () => void;
}

export function LithoHomePage({
  language,
  onNavigate,
  onExploreHalmidi,
  onOpenLearning,
  onOpenDynastyTimeline,
  onHeaderVisibilityChange,
  introAlreadyPlayed,
  onIntroPlayed,
}: LithoHomePageProps) {
  const reducedMotion = isReducedMotionPreferred();
  const skipIntro = reducedMotion || introAlreadyPlayed;

  const canvasHandleRef = useRef<ParticleCanvasHandle>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [loadProgress, setLoadProgress] = useState(100);
  const [assetsReady, setAssetsReady] = useState(true);
  const [loaderDone, setLoaderDone] = useState(true);
  const [introReady, setIntroReady] = useState(true);

  const morphDriver = useRef({ value: 0 });
  const cloudPosDriver = useRef({ x: 0.85, y: 0.45, z: -0.25 });
  const dustRotDriver = useRef({ x: 0, y: 0 });

  const handleLoaderComplete = useCallback(() => {
    setLoaderDone(true);
    setIntroReady(true);
    onHeaderVisibilityChange(true);
    onIntroPlayed();
  }, [onHeaderVisibilityChange, onIntroPlayed]);

  useEffect(() => {
    onHeaderVisibilityChange(skipIntro);
    return () => {
      onHeaderVisibilityChange(true);
    };
  }, [skipIntro, onHeaderVisibilityChange]);

  // Choreographed LITHO Intro Timeline
  useEffect(() => {
    if (!loaderDone) return;
    const handle = canvasHandleRef.current;

    if (reducedMotion || introAlreadyPlayed) {
      handle?.setIntroProgress(1);
      handle?.setCameraZ(12.2);
      return;
    }

    const { gsap, SplitText } = ensureGsapRegistered();
    const introObj = { intro: 0, camZ: 48 };
    let titleSplit: SplitText | null = null;
    let descSplit: SplitText | null = null;

    const tl = gsap.timeline();

    tl.to(
      introObj,
      {
        camZ: 12.2,
        duration: 2.5,
        ease: 'power4.out',
        onUpdate: () => handle?.setCameraZ(introObj.camZ),
      },
      0
    );

    tl.to(
      introObj,
      {
        intro: 1,
        duration: 2.3,
        ease: 'power3.out',
        onUpdate: () => handle?.setIntroProgress(introObj.intro),
      },
      0.15
    );

    const titleEl = document.getElementById('main-title');
    if (titleEl) {
      try {
        titleEl.style.opacity = '1';
        titleSplit = new SplitText(titleEl, { type: 'words,lines' });
        gsap.set(titleSplit.lines, { overflow: 'hidden' });
        tl.from(
          titleSplit.words,
          {
            y: 110,
            rotate: 6,
            opacity: 0,
            duration: 0.9,
            stagger: 0.09,
            ease: 'power4.out',
            clearProps: 'transform,opacity',
          },
          0.32
        );
      } catch {
        titleEl.style.opacity = '1';
      }
    }

    const descEl = document.getElementById('main-description');
    if (descEl) {
      try {
        descEl.style.opacity = '1';
        descSplit = new SplitText(descEl, { type: 'chars,words' });
        tl.from(
          descSplit.chars,
          {
            y: 26,
            opacity: 0,
            duration: 0.45,
            stagger: { amount: 0.45 },
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          0.52
        );
      } catch {
        descEl.style.opacity = '1';
      }
    }

    return () => {
      tl.kill();
      titleSplit?.revert();
      descSplit?.revert();
    };
  }, [loaderDone, reducedMotion, introAlreadyPlayed]);

  // Continuous ScrollTrigger Morphing, Object Path, Dust Rotation & Marquee Loops
  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl) return;

    const { gsap, ScrollTrigger, SplitText } = ensureGsapRegistered();
    const isMobile = window.innerWidth <= 768;
    const stopMult = isMobile ? 0.48 : 1;
    const handle = canvasHandleRef.current;

    const marqueeTweens: gsap.core.Tween[] = [];
    const marqueeListeners: Array<() => void> = [];
    const splitInstances: SplitText[] = [];

    const strips = Array.from(contentEl.querySelectorAll<HTMLElement>('.litho-strip-marquee'));
    strips.forEach((strip) => {
      if (!reducedMotion) {
        const duration = Number(strip.dataset.duration || '30');
        const reverse = strip.dataset.direction === 'reverse';
        const tween = gsap.fromTo(
          strip,
          { xPercent: reverse ? -25 : 0 },
          {
            xPercent: reverse ? 0 : -25,
            duration,
            repeat: -1,
            ease: 'none',
          }
        );
        marqueeTweens.push(tween);

        const onEnter = () => gsap.to(tween, { timeScale: 0.15, duration: 0.5, ease: 'power3.out' });
        const onLeave = () => gsap.to(tween, { timeScale: 1, duration: 0.5, ease: 'power3.out' });
        strip.addEventListener('mouseenter', onEnter);
        strip.addEventListener('mouseleave', onLeave);
        marqueeListeners.push(() => {
          strip.removeEventListener('mouseenter', onEnter);
          strip.removeEventListener('mouseleave', onLeave);
        });
      }
    });

    const ctx = gsap.context(() => {
      const heroStop = isMobile
        ? { x: 0, y: 1.55, z: -1.1 }
        : { x: 0.85, y: 0.45, z: -0.25 };
      const templeStop = isMobile
        ? { x: 0, y: 0.75, z: -1.1 }
        : { x: 0, y: 0.15, z: -0.65 };
      const kaStop = isMobile
        ? { x: 0, y: 1.1, z: -0.9 }
        : { x: 4.35 * stopMult, y: 0.25, z: 0 };

      cloudPosDriver.current = { ...heroStop };
      handle?.setCloudPosition(heroStop.x, heroStop.y, heroStop.z);

      gsap.to(morphDriver.current, {
        value: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: contentEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: reducedMotion ? false : 0.5,
          invalidateOnRefresh: true,
          onUpdate: () => handle?.setMorphProgress(morphDriver.current.value),
        },
      });

      const pathTl = gsap.timeline({
        scrollTrigger: {
          trigger: contentEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: reducedMotion ? false : 0.5,
          invalidateOnRefresh: true,
          onUpdate: () => {
            handle?.setCloudPosition(
              cloudPosDriver.current.x,
              cloudPosDriver.current.y,
              cloudPosDriver.current.z
            );
          },
        },
      });
      pathTl
        .to(cloudPosDriver.current, {
          x: templeStop.x,
          y: templeStop.y,
          z: templeStop.z,
          duration: 1,
          ease: 'power2.inOut',
        })
        .to(cloudPosDriver.current, {
          x: kaStop.x,
          y: kaStop.y,
          z: kaStop.z,
          duration: 1,
          ease: 'power2.inOut',
        });

      gsap.to(dustRotDriver.current, {
        x: Math.PI * 2,
        y: Math.PI * 2,
        ease: 'none',
        scrollTrigger: {
          trigger: contentEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
          onUpdate: () => handle?.setDustRotation(dustRotDriver.current.x, dustRotDriver.current.y),
        },
      });

      if (!reducedMotion) {
        const blocks = Array.from(contentEl.querySelectorAll<HTMLElement>('.words-splitted'));
        blocks.forEach((block) => {
          try {
            const sp = new SplitText(block, { type: 'chars,words' });
            splitInstances.push(sp);
            gsap.set(sp.words, { overflow: 'hidden' });
            gsap.from(sp.chars, {
              y: 48,
              autoAlpha: 0,
              duration: 0.7,
              stagger: { amount: Number(block.dataset.amount || '1.2') * 0.35 },
              ease: 'power3.out',
              clearProps: 'transform,opacity,visibility',
              scrollTrigger: {
                trigger: block,
                start: isMobile ? 'top 86%' : 'top 90%',
                once: true,
              },
            });
          } catch {
            // Leave visible on complex Unicode clusters
          }
        });

        const listItems = Array.from(contentEl.querySelectorAll<HTMLElement>('.litho-stagger-li'));
        if (listItems.length > 0) {
          gsap.from(listItems, {
            y: 22,
            autoAlpha: 0,
            duration: 0.55,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: {
              trigger: '#explore-civilisation',
              start: 'top 65%',
              once: true,
            },
          });
        }
      }
    }, contentEl);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 220);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
      marqueeTweens.forEach((t) => t.kill());
      marqueeListeners.forEach((fn) => fn());
      splitInstances.forEach((s) => s.revert());
    };
  }, [reducedMotion, language]);

  const scrollToExploreSection = useCallback(() => {
    document.getElementById('explore-civilisation')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className="relative">
      <CustomCursor enabled={!reducedMotion && loaderDone} />

      <LithoKannadaParticleCanvas
        ref={canvasHandleRef}
        reducedMotion={reducedMotion}
        onLoadProgress={(pct) => setLoadProgress(pct)}
        onAssetsReady={() => setAssetsReady(true)}
      />



      <div ref={contentRef} id="litho-home-content" className="relative z-10">
        <HeroSection
          language={language}
          introReady={introReady}
          onExploreHeritage={scrollToExploreSection}
          onDiscoverInscriptions={() => onNavigate('inscriptions')}
          onExploreHalmidi={onExploreHalmidi}
          onStartUpload={() => onNavigate('read')}
        />

        <ExploreCivilisationSection
          language={language}
          onNavigate={onNavigate}
          onExploreHalmidi={onExploreHalmidi}
          onOpenLearning={onOpenLearning}
          onOpenDynastyTimeline={onOpenDynastyTimeline}
        />

        <SharedMemorySection
          language={language}
          onNavigate={onNavigate}
          onExploreHalmidi={onExploreHalmidi}
          onOpenDynastyTimeline={onOpenDynastyTimeline}
        />
      </div>
    </div>
  );
}
