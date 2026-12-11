import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
  type RefObject,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  type MotionValue,
} from 'motion/react';

type ScrollOffsetOption = NonNullable<Parameters<typeof useScroll>[0]>['offset'];

interface ScrollProgressTrackerProps {
  targetRef: RefObject<HTMLElement | null>;
  offset?: ScrollOffsetOption;
  progressValue: MotionValue<number>;
}

/**
 * Only mounted after parent ref.current has committed to the DOM, eliminating
 * Motion's "Target ref is defined but not hydrated" invariant error across
 * AnimatePresence transitions, reduced-motion branches, and conditional mounts.
 */
export function ScrollProgressTracker({
  targetRef,
  offset,
  progressValue,
}: ScrollProgressTrackerProps) {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset,
  });

  useLayoutEffect(() => {
    progressValue.set(scrollYProgress.get());
  }, [progressValue, scrollYProgress]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    progressValue.set(latest);
  });

  return null;
}

export const HERITAGE_EASE = [0.22, 1, 0.36, 1] as const;

export const MUSEUM_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 28,
  mass: 0.7,
};

export const BIDIRECTIONAL_VIEWPORT = {
  once: false,
  amount: 'some' as const,
  margin: '0px 0px -6% 0px',
};

type RevealVariant =
  | 'rise'
  | 'slide-left'
  | 'slide-right'
  | 'scale-depth'
  | 'curtain'
  | 'flip-up'
  | 'iris';

interface CinematicRevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
}

/**
 * Bidirectional scroll-triggered reveal. Uses initial paint check for above-the-fold
 * hero/top blocks, then hands over cleanly to IntersectionObserver (`useInView`) once
 * scrolling begins so downward and upward scroll transitions both replay smoothly.
 */
export function CinematicReveal({
  children,
  variant = 'rise',
  delay = 0,
  duration = 0.74,
  className = '',
}: CinematicRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, {
    once: false,
    amount: 'some',
    margin: '0px 0px -3% 0px',
  });
  const [initialAboveFold, setInitialAboveFold] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const visibleAtStart = rect.top < window.innerHeight * 0.96 && rect.bottom > 8;
    if (visibleAtStart) {
      setInitialAboveFold(true);
    }

    const onFirstScroll = () => {
      setInitialAboveFold(false);
    };

    window.addEventListener('scroll', onFirstScroll, { passive: true, once: true });
    return () => {
      window.removeEventListener('scroll', onFirstScroll);
    };
  }, []);

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const hiddenMap: Record<RevealVariant, Record<string, string | number>> = {
    rise: { opacity: 0, y: 48, scale: 0.965 },
    'slide-left': { opacity: 0, x: -56, scale: 0.98 },
    'slide-right': { opacity: 0, x: 56, scale: 0.98 },
    'scale-depth': { opacity: 0, scale: 0.89, y: 36 },
    curtain: { opacity: 0.08, clipPath: 'inset(24% 0% 0% 0%)', y: 30 },
    'flip-up': { opacity: 0, y: 48, scale: 0.93, rotateX: 11 },
    iris: { opacity: 0.1, clipPath: 'inset(8% 12% 8% 12% round 16px)', scale: 0.95 },
  };

  const visibleMap: Record<RevealVariant, Record<string, string | number>> = {
    rise: { opacity: 1, y: 0, scale: 1 },
    'slide-left': { opacity: 1, x: 0, scale: 1 },
    'slide-right': { opacity: 1, x: 0, scale: 1 },
    'scale-depth': { opacity: 1, scale: 1, y: 0 },
    curtain: { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', y: 0 },
    'flip-up': { opacity: 1, y: 0, scale: 1, rotateX: 0 },
    iris: { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)', scale: 1 },
  };

  const isVisible = inView || initialAboveFold;

  return (
    <motion.div
      ref={ref}
      initial={hiddenMap[variant]}
      animate={isVisible ? visibleMap[variant] : hiddenMap[variant]}
      transition={{ duration, delay, ease: HERITAGE_EASE }}
      style={variant === 'flip-up' ? { transformPerspective: 1100 } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ParallaxLayerProps {
  children?: ReactNode;
  offsetY?: number;
  offsetX?: number;
  scaleRange?: [number, number];
  className?: string;
  ariaHidden?: boolean;
}

/**
 * Continuous scroll-linked GPU parallax & subtle depth layer with spring damping.
 */
export function ParallaxLayer({
  children,
  offsetY = 56,
  offsetX = 0,
  scaleRange,
  className = '',
  ariaHidden,
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const scrollYProgress = useMotionValue(0.5);

  useLayoutEffect(() => {
    if (ref.current) {
      setHydrated(true);
    }
  }, []);

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 24,
    mass: 0.35,
  });

  const y = useTransform(smoothProgress, [0, 1], [-offsetY, offsetY]);
  const x = useTransform(smoothProgress, [0, 1], [-offsetX, offsetX]);
  const scale = useTransform(
    smoothProgress,
    [0, 1],
    scaleRange ? [scaleRange[0], scaleRange[1]] : [1, 1]
  );

  if (reduced) {
    return (
      <div ref={ref} aria-hidden={ariaHidden} className={className}>
        {children}
      </div>
    );
  }

  return (
    <>
      <motion.div
        ref={ref}
        aria-hidden={ariaHidden}
        style={scaleRange ? { y, x, scale } : { y, x }}
        className={`will-change-transform ${className}`}
      >
        {children}
      </motion.div>
      {hydrated && (
        <ScrollProgressTracker
          targetRef={ref}
          offset={['start end', 'end start']}
          progressValue={scrollYProgress}
        />
      )}
    </>
  );
}

interface ScrollDepthStageProps {
  children: ReactNode;
  className?: string;
  scaleEdges?: [number, number, number];
  yEdges?: [number, number, number];
}

/**
 * Scroll-scrubbed depth wrapper giving a section foreground subtle macro breathing
 * depth (gentle rise & settle on entry, subtle recess on exit) in both scroll directions.
 */
export function ScrollDepthStage({
  children,
  className = '',
  scaleEdges = [0.975, 1, 0.985],
  yEdges = [24, 0, -18],
}: ScrollDepthStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const scrollYProgress = useMotionValue(0.5);

  useLayoutEffect(() => {
    if (ref.current) {
      setHydrated(true);
    }
  }, []);

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.32,
  });

  const scale = useTransform(smooth, [0, 0.35, 0.72, 1], [
    scaleEdges[0],
    scaleEdges[1],
    scaleEdges[1],
    scaleEdges[2],
  ]);
  const y = useTransform(smooth, [0, 0.35, 0.75, 1], [
    yEdges[0],
    yEdges[1],
    yEdges[1],
    yEdges[2],
  ]);

  if (reduced) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <>
      <motion.div
        ref={ref}
        style={{ scale, y }}
        className={`will-change-transform ${className}`}
      >
        {children}
      </motion.div>
      {hydrated && (
        <ScrollProgressTracker
          targetRef={ref}
          offset={['start end', 'end start']}
          progressValue={scrollYProgress}
        />
      )}
    </>
  );
}

interface CinematicImageFrameProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  parallaxOffset?: number;
}

/**
 * Blur-free photographic curtain reveal with zoom settle (1.14 -> 1.0) and scroll parallax.
 */
export function CinematicImageFrame({
  children,
  className = '',
  delay = 0.08,
  parallaxOffset = 28,
}: CinematicImageFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const scrollYProgress = useMotionValue(0.5);

  useLayoutEffect(() => {
    if (containerRef.current) {
      setHydrated(true);
    }
  }, []);

  const inView = useInView(containerRef, {
    once: false,
    amount: 'some',
    margin: '0px 0px -6% 0px',
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.3,
  });

  const y = useTransform(smoothProgress, [0, 1], [-parallaxOffset, parallaxOffset]);

  if (reduced) {
    return (
      <div ref={containerRef} className={className}>
        {children}
      </div>
    );
  }

  return (
    <>
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0.68, clipPath: 'inset(16% 5% 16% 5% round 16px)' }}
        animate={
          inView
            ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)' }
            : { opacity: 0.68, clipPath: 'inset(16% 5% 16% 5% round 16px)' }
        }
        transition={{ duration: 0.9, delay, ease: HERITAGE_EASE }}
        className={`relative overflow-hidden ${className}`}
      >
        <motion.div
          initial={{ scale: 1.15 }}
          animate={inView ? { scale: 1.0 } : { scale: 1.15 }}
          transition={{ duration: 1.08, delay, ease: HERITAGE_EASE }}
          style={{ y }}
          className="w-full h-[112%] -my-[6%] will-change-transform"
        >
          {children}
        </motion.div>
      </motion.div>
      {hydrated && (
        <ScrollProgressTracker
          targetRef={containerRef}
          offset={['start end', 'end start']}
          progressValue={scrollYProgress}
        />
      )}
    </>
  );
}

interface GoldRuleDrawProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  delay?: number;
}

/**
 * Animated Royal Gold divider rule that draws smoothly on scroll entry.
 */
export function GoldRuleDraw({
  orientation = 'horizontal',
  className = '',
  delay = 0.14,
}: GoldRuleDrawProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, {
    once: false,
    amount: 'some',
    margin: '0px 0px -5% 0px',
  });

  if (reduced) {
    return <div className={className} />;
  }

  return (
    <motion.div
      ref={ref}
      initial={
        orientation === 'horizontal'
          ? { scaleX: 0, opacity: 0.3 }
          : { scaleY: 0, opacity: 0.3 }
      }
      animate={
        inView
          ? orientation === 'horizontal'
            ? { scaleX: 1, opacity: 1 }
            : { scaleY: 1, opacity: 1 }
          : orientation === 'horizontal'
          ? { scaleX: 0, opacity: 0.3 }
          : { scaleY: 0, opacity: 0.3 }
      }
      transition={{ duration: 0.8, delay, ease: HERITAGE_EASE }}
      className={`${orientation === 'horizontal' ? 'origin-left' : 'origin-top'} ${className}`}
    />
  );
}

interface FloatingHeritageMotifProps {
  variant?: 'mandala' | 'glyph' | 'orb';
  glyphText?: string;
  positionClassName?: string;
  parallaxOffset?: number;
  reverse?: boolean;
}

/**
 * Crisp decorative heritage background motif combining continuous floating drift
 * and scroll-linked parallax depth without blurring foreground text or images.
 */
export function FloatingHeritageMotif({
  variant = 'mandala',
  glyphText = 'ಶ್ರೀ',
  positionClassName = 'top-10 right-8',
  parallaxOffset = 68,
  reverse = false,
}: FloatingHeritageMotifProps) {
  const reduced = useReducedMotion();

  return (
    <ParallaxLayer
      ariaHidden
      offsetY={reverse ? -parallaxOffset : parallaxOffset}
      offsetX={reverse ? -18 : 18}
      className={`pointer-events-none absolute z-0 ${positionClassName}`}
    >
      <div
        className={
          reduced
            ? ''
            : reverse
            ? 'animate-heritage-float-reverse'
            : 'animate-heritage-float'
        }
      >
        {variant === 'mandala' && (
          <svg
            viewBox="0 0 180 180"
            className={`w-44 h-44 sm:w-56 sm:h-56 text-[#C49A45]/25 ${
              reduced ? '' : 'animate-heritage-orbit'
            }`}
            fill="none"
          >
            <circle
              cx="90"
              cy="90"
              r="82"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <circle cx="90" cy="90" r="64" stroke="currentColor" strokeWidth="1" />
            <circle
              cx="90"
              cy="90"
              r="42"
              stroke="#A95636"
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            <path
              d="M90 12 L100 78 L168 90 L100 102 L90 168 L80 102 L12 90 L80 78 Z"
              stroke="currentColor"
              strokeWidth="0.9"
            />
          </svg>
        )}

        {variant === 'glyph' && (
          <div className="select-none font-kannada text-7xl sm:text-8xl font-bold text-[#C49A45]/16 leading-none">
            {glyphText}
          </div>
        )}

        {variant === 'orb' && (
          <div
            className={`w-56 h-56 rounded-full border border-[#C49A45]/25 bg-gradient-to-br from-[#C49A45]/12 via-transparent to-[#A95636]/10 ${
              reduced ? '' : 'animate-heritage-gold-pulse'
            }`}
          />
        )}
      </div>
    </ParallaxLayer>
  );
}

interface GoldenDustFieldProps {
  tone?: 'gold' | 'emerald' | 'dark';
  count?: number;
  className?: string;
}

const DUST_COORDS = [
  { left: '8%', top: '18%', size: 3, dur: '9.5s', delay: '0s' },
  { left: '19%', top: '64%', size: 2.5, dur: '11s', delay: '1.2s' },
  { left: '31%', top: '28%', size: 3.5, dur: '8.5s', delay: '2.4s' },
  { left: '44%', top: '76%', size: 2.5, dur: '12.5s', delay: '0.6s' },
  { left: '57%', top: '22%', size: 3, dur: '10.2s', delay: '3.1s' },
  { left: '68%', top: '58%', size: 3.5, dur: '9s', delay: '1.8s' },
  { left: '79%', top: '34%', size: 2.5, dur: '11.8s', delay: '0.4s' },
  { left: '88%', top: '72%', size: 3, dur: '10.6s', delay: '2.7s' },
  { left: '24%', top: '42%', size: 2, dur: '13s', delay: '3.8s' },
  { left: '62%', top: '82%', size: 2.5, dur: '10s', delay: '1.5s' },
  { left: '92%', top: '16%', size: 3, dur: '9.8s', delay: '2.1s' },
  { left: '14%', top: '84%', size: 2.5, dur: '11.4s', delay: '0.9s' },
];

/**
 * Lightweight atmospheric golden light dust motes (GPU translate3d + opacity only, no blur filters).
 */
export function GoldenDustField({
  tone = 'gold',
  count = 10,
  className = '',
}: GoldenDustFieldProps) {
  const reduced = useReducedMotion();
  if (reduced) return null;

  const colorClass =
    tone === 'dark'
      ? 'bg-[#E5B45B]/55'
      : tone === 'emerald'
      ? 'bg-[#4B9B91]/40'
      : 'bg-[#C49A45]/45';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden z-0 ${className}`}
    >
      {DUST_COORDS.slice(0, count).map((dot, i) => (
        <span
          key={i}
          style={{
            left: dot.left,
            top: dot.top,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            animationDuration: dot.dur,
            animationDelay: dot.delay,
          }}
          className={`heritage-dust-mote absolute rounded-full ${colorClass}`}
        />
      ))}
    </div>
  );
}

interface ArchitecturalLightRaysProps {
  tone?: 'gold' | 'emerald';
  className?: string;
}

/**
 * Delicate diagonal warm sunbeam shafts for high-craft museum gallery ambiance.
 */
export function ArchitecturalLightRays({
  tone = 'gold',
  className = '',
}: ArchitecturalLightRaysProps) {
  const reduced = useReducedMotion();
  if (reduced) return null;

  const tint =
    tone === 'emerald'
      ? 'rgba(75, 155, 145, 0.085)'
      : 'rgba(229, 180, 91, 0.11)';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden z-0 ${className}`}
    >
      <div
        className="heritage-light-ray absolute -top-1/3 left-[12%] w-[26%] h-[170%] origin-top"
        style={{
          background: `linear-gradient(180deg, ${tint} 0%, rgba(196,154,69,0.03) 55%, transparent 100%)`,
          transform: 'rotate(-16deg)',
        }}
      />
      <div
        className="heritage-light-ray-slow absolute -top-1/3 left-[48%] w-[18%] h-[170%] origin-top"
        style={{
          background: `linear-gradient(180deg, ${tint} 0%, rgba(169,86,54,0.025) 50%, transparent 100%)`,
          transform: 'rotate(-14deg)',
        }}
      />
    </div>
  );
}

interface SectionStoryConnectorProps {
  glyph?: string;
  label?: string;
  tone?: 'gold' | 'emerald';
}

/**
 * Progressive storytelling bridge visually linking consecutive museum sections.
 * Draws its royal-gold axis + rotating diamond seal in response to scroll progress.
 */
export function SectionStoryConnector({
  glyph = '✦',
  label,
  tone = 'gold',
}: SectionStoryConnectorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const scrollYProgress = useMotionValue(0.6);

  useLayoutEffect(() => {
    if (ref.current) {
      setHydrated(true);
    }
  }, []);

  const smooth = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.25,
  });

  const lineScaleY = useTransform(smooth, [0, 1], [0.15, 1]);
  const sealScale = useTransform(smooth, [0, 0.55, 1], [0.72, 1.12, 1]);
  const sealRotate = useTransform(smooth, [0, 1], [-45, 0]);

  const accentBorder = tone === 'emerald' ? 'border-[#496B50]/45' : 'border-[#C49A45]/55';
  const accentText = tone === 'emerald' ? 'text-[#496B50]' : 'text-[#A95636]';
  const accentLine =
    tone === 'emerald'
      ? 'from-transparent via-[#496B50]/55 to-[#4B9B91]/60'
      : 'from-transparent via-[#C49A45]/75 to-[#A95636]/75';

  return (
    <div
      ref={ref}
      aria-hidden={!label}
      className="relative flex flex-col items-center justify-center py-4 -my-5 z-20 pointer-events-none select-none"
    >
      {hydrated && !reduced && (
        <ScrollProgressTracker
          targetRef={ref}
          offset={['start 95%', 'end 35%']}
          progressValue={scrollYProgress}
        />
      )}
      <motion.div
        style={reduced ? undefined : { scaleY: lineScaleY }}
        className={`origin-top w-px h-7 bg-gradient-to-b ${accentLine}`}
      />
      <motion.div
        style={reduced ? undefined : { scale: sealScale, rotate: sealRotate }}
        className={`w-7 h-7 rounded-full bg-[#F8F3E8] border ${accentBorder} shadow-sm flex items-center justify-center ${accentText} text-[11px] font-bold`}
      >
        <span>{glyph}</span>
      </motion.div>
      {label && (
        <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#F8F3E8]/95 border border-[#C49A45]/35 text-[9px] font-bold uppercase tracking-[0.22em] text-[#713B36] shadow-2xs">
          {label}
        </span>
      )}
    </div>
  );
}

interface Exhibition3DCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  tiltMax?: number;
  hoverY?: number;
  hoverScale?: number;
  delay?: number;
  initialAnimateOnMount?: boolean;
}

/**
 * Interactive 3D Exhibition Card with bidirectional entrance, smooth pointer-tracked
 * 3D perspective tilt (±3.5°), subtle dynamic specular sheen, and tactile hover lift.
 */
export function Exhibition3DCard({
  children,
  className = '',
  onClick,
  tiltMax = 3.5,
  hoverY = -9,
  hoverScale = 1.018,
  delay = 0,
  initialAnimateOnMount = false,
}: Exhibition3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 240, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 240, damping: 24 });
  const [sheenPos, setSheenPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMouseMove = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      if (reduced || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      rawRotateY.set((px - 0.5) * 2 * tiltMax);
      rawRotateX.set(-(py - 0.5) * 2 * tiltMax);
      setSheenPos({ x: px * 100, y: py * 100, active: true });
    },
    [reduced, tiltMax, rawRotateX, rawRotateY]
  );

  const handleMouseLeave = useCallback(() => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    setSheenPos((prev) => (prev.active ? { ...prev, active: false } : prev));
  }, [rawRotateX, rawRotateY]);

  if (reduced) {
    return (
      <div onClick={onClick} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 28, scale: 0.96 }}
      {...(initialAnimateOnMount
        ? { animate: { opacity: 1, y: 0, scale: 1 } }
        : {
            whileInView: { opacity: 1, y: 0, scale: 1 },
            viewport: BIDIRECTIONAL_VIEWPORT,
          })}
      transition={{ duration: 0.54, delay, ease: HERITAGE_EASE }}
      whileHover={{ y: hoverY, scale: hoverScale }}
      style={{
        transformPerspective: 1150,
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`relative will-change-transform ${className}`}
    >
      {/* Dynamic subtle cursor-tracking museum gallery light highlight */}
      <div
        aria-hidden="true"
        style={{
          opacity: sheenPos.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${sheenPos.x}% ${sheenPos.y}%, rgba(255, 249, 237, 0.22), rgba(229, 180, 91, 0.08) 45%, transparent 72%)`,
        }}
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 rounded-[inherit]"
      />
      {children}
    </motion.div>
  );
}
