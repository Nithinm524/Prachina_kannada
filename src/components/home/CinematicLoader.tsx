import { useEffect, useRef } from 'react';
import { ensureGsapRegistered } from '../../lib/gsapSetup';

interface CinematicLoaderProps {
  progress: number;
  assetsReady: boolean;
  onComplete: () => void;
}

/**
 * LITHO-inspired percentage loader for Prachina Kannada.
 * Counts 0 -> 100%, disperses characters smoothly on completion, and guarantees a
 * 3.4s failsafe so visitors are never stranded if a font or WebGL step delays.
 */
export function CinematicLoader({
  progress,
  assetsReady,
  onComplete,
}: CinematicLoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const textGroupRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const counterEl = counterRef.current;
    if (!counterEl || finishedRef.current) return;

    const { gsap } = ensureGsapRegistered();
    gsap.to(counterEl, {
      innerText: Math.min(100, Math.round(progress)),
      duration: 0.45,
      snap: { innerText: 1 },
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }, [progress]);

  useEffect(() => {
    if (!assetsReady || finishedRef.current) return;
    const counterEl = counterRef.current;
    const textGroup = textGroupRef.current;
    const root = rootRef.current;
    if (!counterEl || !textGroup || !root) {
      finishedRef.current = true;
      onCompleteRef.current();
      return;
    }

    const { gsap, SplitText } = ensureGsapRegistered();

    const triggerDismiss = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      let split: SplitText | null = null;
      try {
        split = new SplitText(textGroup, { type: 'chars' });
      } catch {
        split = null;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          onCompleteRef.current();
        },
      });

      if (split && split.chars.length > 0) {
        tl.to(split.chars, {
          y: 120,
          autoAlpha: 0,
          duration: 0.65,
          stagger: { amount: 0.3 },
          ease: 'back.in(1.4)',
        });
      } else {
        tl.to(textGroup, {
          y: 40,
          autoAlpha: 0,
          duration: 0.5,
          ease: 'power3.in',
        });
      }

      tl.to(
        root,
        {
          autoAlpha: 0,
          duration: 0.35,
          ease: 'power2.out',
        },
        '-=0.25'
      );
    };

    gsap.to(counterEl, {
      innerText: 100,
      duration: 0.55,
      snap: { innerText: 1 },
      ease: 'power2.out',
      onComplete: triggerDismiss,
    });
  }, [assetsReady]);

  // Guaranteed failsafe: never keep user trapped on loading overlay
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!finishedRef.current) {
        finishedRef.current = true;
        onCompleteRef.current();
      }
    }, 3400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      ref={rootRef}
      id="loader"
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 bg-[#120f0b] flex flex-col items-center justify-center px-6 select-none"
    >
      <div
        ref={textGroupRef}
        className="flex flex-wrap items-baseline justify-center gap-3 font-montserrat font-extralight text-base sm:text-xl tracking-[0.26em] text-[#f4ece2]"
      >
        <h2 className="uppercase">PRACHINA KANNADA</h2>
        <span className="tabular-nums text-[#d4a24f] font-normal">
          <span ref={counterRef} id="counter">0</span>
          <span>%</span>
        </span>
      </div>
      <p className="mt-3 font-kannada text-xs sm:text-sm text-[#b9a993] tracking-normal">
        ಪ್ರಾಚೀನ ಕನ್ನಡ · ಡಿಜಿಟಲ್ ಶಾಸನ ಸಂಗ್ರಹಾಲಯ
      </p>
    </div>
  );
}
