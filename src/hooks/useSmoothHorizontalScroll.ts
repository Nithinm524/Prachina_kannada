import {
  useRef,
  useState,
  useEffect,
  useCallback,
  type MouseEvent,
} from 'react';

interface UseSmoothHorizontalScrollOptions {
  itemCount: number;
  stepSize?: number;
  onActiveIndexChange?: (idx: number) => void;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useSmoothHorizontalScroll({
  itemCount,
  stepSize = 376,
  onActiveIndexChange,
}: UseSmoothHorizontalScrollOptions) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(itemCount > 1);
  const [isDragging, setIsDragging] = useState(false);

  const didDragRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({
    x: 0,
    scrollLeft: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
  });

  const momentumRafRef = useRef<number | null>(null);
  const wheelRafRef = useRef<number | null>(null);
  const animRafRef = useRef<number | null>(null);
  const scrollSyncRafRef = useRef<number | null>(null);
  const wheelTargetRef = useRef<number | null>(null);

  const cancelAllAnimations = useCallback(() => {
    if (momentumRafRef.current !== null) {
      cancelAnimationFrame(momentumRafRef.current);
      momentumRafRef.current = null;
    }
    if (wheelRafRef.current !== null) {
      cancelAnimationFrame(wheelRafRef.current);
      wheelRafRef.current = null;
    }
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
    wheelTargetRef.current = null;
  }, []);

  const syncMetrics = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 0;
    setScrollProgress(progress);
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);

    const children = Array.from(el.children) as HTMLElement[];
    if (children.length === 0) return;

    const anchor = el.scrollLeft + 32;
    let closestIdx = 0;
    let minDiff = Infinity;

    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      const diff = Math.abs(child.offsetLeft - anchor);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    }

    const clamped = Math.max(0, Math.min(closestIdx, Math.max(0, itemCount - 1)));
    setActiveIndex(clamped);
    onActiveIndexChange?.(clamped);
  }, [itemCount, onActiveIndexChange]);

  useEffect(() => {
    syncMetrics();
    const onResize = () => syncMetrics();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [syncMetrics, itemCount]);

  useEffect(() => {
    return () => {
      cancelAllAnimations();
      if (scrollSyncRafRef.current !== null) {
        cancelAnimationFrame(scrollSyncRafRef.current);
      }
    };
  }, [cancelAllAnimations]);

  const handleScroll = useCallback(() => {
    if (scrollSyncRafRef.current !== null) return;
    scrollSyncRafRef.current = requestAnimationFrame(() => {
      scrollSyncRafRef.current = null;
      syncMetrics();
    });
  }, [syncMetrics]);

  const animateScrollTo = useCallback(
    (targetLeft: number, durationMs = 640) => {
      const el = scrollRef.current;
      if (!el) return;

      cancelAllAnimations();
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const clampedTarget = Math.max(0, Math.min(targetLeft, maxScroll));

      if (prefersReducedMotion() || durationMs <= 0) {
        el.scrollLeft = clampedTarget;
        syncMetrics();
        return;
      }

      const startLeft = el.scrollLeft;
      const distance = clampedTarget - startLeft;
      if (Math.abs(distance) < 1) {
        syncMetrics();
        return;
      }

      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        // Smooth museum-grade quintic ease-out
        const eased = 1 - Math.pow(1 - progress, 5);
        el.scrollLeft = startLeft + distance * eased;
        syncMetrics();

        if (progress < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          el.scrollLeft = clampedTarget;
          animRafRef.current = null;
          syncMetrics();
        }
      };

      animRafRef.current = requestAnimationFrame(step);
    },
    [cancelAllAnimations, syncMetrics]
  );

  const scrollByDirection = useCallback(
    (direction: 'left' | 'right', customStep?: number) => {
      const el = scrollRef.current;
      if (!el) return;
      const step = customStep ?? stepSize;
      const delta = direction === 'left' ? -step : step;
      animateScrollTo(el.scrollLeft + delta, 640);
    },
    [animateScrollTo, stepSize]
  );

  const scrollToIndex = useCallback(
    (index: number) => {
      const el = scrollRef.current;
      if (!el) return;
      const clamped = Math.max(0, Math.min(index, el.children.length - 1));
      const card = el.children[clamped] as HTMLElement | undefined;
      if (card) {
        animateScrollTo(Math.max(0, card.offsetLeft - 8), 640);
        setActiveIndex(clamped);
        onActiveIndexChange?.(clamped);
      }
    },
    [animateScrollTo, onActiveIndexChange]
  );

  const resetScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    cancelAllAnimations();
    el.scrollLeft = 0;
    setActiveIndex(0);
    setScrollProgress(0);
    syncMetrics();
  }, [cancelAllAnimations, syncMetrics]);

  // Global window drag listeners so dragging never aborts if cursor drifts off the element
  useEffect(() => {
    if (!isDragging) return;

    const onWindowMouseMove = (e: globalThis.MouseEvent) => {
      if (!isDraggingRef.current || !scrollRef.current) return;
      const el = scrollRef.current;
      const x = e.pageX - el.offsetLeft;
      const totalWalk = x - dragStartRef.current.x;

      if (Math.abs(totalWalk) > 5) {
        didDragRef.current = true;
      }

      const now = performance.now();
      const dt = Math.max(1, now - dragStartRef.current.lastTime);
      const dx = x - dragStartRef.current.lastX;
      const instantVel = dx / dt;
      dragStartRef.current.velocity =
        dragStartRef.current.velocity * 0.6 + instantVel * 0.4;
      dragStartRef.current.lastX = x;
      dragStartRef.current.lastTime = now;

      el.scrollLeft = dragStartRef.current.scrollLeft - totalWalk * 1.1;
      syncMetrics();
    };

    const finishDrag = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsDragging(false);

      const el = scrollRef.current;
      const initialVelocity = dragStartRef.current.velocity;

      if (el && !prefersReducedMotion() && Math.abs(initialVelocity) > 0.04) {
        let velocityPxPerMs = -initialVelocity * 1.32;
        let lastFrameTime = performance.now();

        const glide = (now: number) => {
          const dt = Math.min(32, now - lastFrameTime);
          lastFrameTime = now;

          const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
          const nextLeft = el.scrollLeft + velocityPxPerMs * dt;

          if (nextLeft <= 0 || nextLeft >= maxScroll) {
            el.scrollLeft = Math.max(0, Math.min(nextLeft, maxScroll));
            momentumRafRef.current = null;
            syncMetrics();
            return;
          }

          el.scrollLeft = nextLeft;
          syncMetrics();
          // Silky museum deceleration curve
          velocityPxPerMs *= Math.pow(0.948, dt / 16.667);

          if (Math.abs(velocityPxPerMs) > 0.016) {
            momentumRafRef.current = requestAnimationFrame(glide);
          } else {
            momentumRafRef.current = null;
            syncMetrics();
          }
        };

        momentumRafRef.current = requestAnimationFrame(glide);
      }

      window.setTimeout(() => {
        didDragRef.current = false;
      }, 90);
    };

    window.addEventListener('mousemove', onWindowMouseMove);
    window.addEventListener('mouseup', finishDrag);
    window.addEventListener('blur', finishDrag);

    return () => {
      window.removeEventListener('mousemove', onWindowMouseMove);
      window.removeEventListener('mouseup', finishDrag);
      window.removeEventListener('blur', finishDrag);
    };
  }, [isDragging, syncMetrics]);

  // Non-passive native wheel listener for smooth Shift+Wheel or horizontal trackpad swipe
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleNativeWheel = (e: WheelEvent) => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;

      const delta = e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)
        ? e.deltaY
        : Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ? e.deltaX
        : 0;

      if (delta === 0) return;

      const currentAnchor = wheelTargetRef.current ?? el.scrollLeft;
      const scrollingRight = delta > 0 && currentAnchor < maxScroll - 1;
      const scrollingLeft = delta < 0 && currentAnchor > 1;
      if (!scrollingRight && !scrollingLeft) return;

      e.preventDefault();

      if (prefersReducedMotion()) {
        el.scrollLeft = Math.max(0, Math.min(maxScroll, el.scrollLeft + delta));
        syncMetrics();
        return;
      }

      if (momentumRafRef.current !== null) {
        cancelAnimationFrame(momentumRafRef.current);
        momentumRafRef.current = null;
      }
      if (animRafRef.current !== null) {
        cancelAnimationFrame(animRafRef.current);
        animRafRef.current = null;
      }

      const nextTarget = Math.max(
        0,
        Math.min(maxScroll, (wheelTargetRef.current ?? el.scrollLeft) + delta * 1.25)
      );
      wheelTargetRef.current = nextTarget;

      if (wheelRafRef.current === null) {
        let lastTime = performance.now();
        const stepWheel = (now: number) => {
          const dt = Math.min(32, now - lastTime);
          lastTime = now;

          const target = wheelTargetRef.current;
          if (target === null) {
            wheelRafRef.current = null;
            return;
          }

          const diff = target - el.scrollLeft;
          const lerpFactor = 1 - Math.pow(0.82, dt / 16.667);
          if (Math.abs(diff) < 0.75) {
            el.scrollLeft = target;
            wheelTargetRef.current = null;
            wheelRafRef.current = null;
            syncMetrics();
            return;
          }

          el.scrollLeft += diff * lerpFactor;
          syncMetrics();
          wheelRafRef.current = requestAnimationFrame(stepWheel);
        };
        wheelRafRef.current = requestAnimationFrame(stepWheel);
      }
    };

    el.addEventListener('wheel', handleNativeWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleNativeWheel);
    };
  }, [syncMetrics]);

  const handleMouseDown = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      const el = scrollRef.current;
      if (!el) return;

      cancelAllAnimations();
      isDraggingRef.current = true;
      setIsDragging(true);
      didDragRef.current = false;

      const x = e.pageX - el.offsetLeft;
      dragStartRef.current = {
        x,
        scrollLeft: el.scrollLeft,
        lastX: x,
        lastTime: performance.now(),
        velocity: 0,
      };
    },
    [cancelAllAnimations]
  );

  return {
    scrollRef,
    activeIndex,
    scrollProgress,
    canScrollLeft,
    canScrollRight,
    setActiveIndex,
    isDragging,
    didDragRef,
    scrollByDirection,
    scrollToIndex,
    resetScroll,
    trackProps: {
      onScroll: handleScroll,
      onMouseDown: handleMouseDown,
    },
  };
}
