/* ==========================================================================
   PORTFOLIO MOTION CONFIG — Shared Easings, Durations & Device Tiers
   Single source of truth for Lenis, GSAP ScrollTrigger, SplitText & Shaders.
   ========================================================================== */
(function () {
  'use strict';

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isCoarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  const hwThreads = Number(navigator.hardwareConcurrency) || 0;
  const devMem = Number(navigator.deviceMemory) || 0;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  // Conservative heuristic to disable heavy WebGL/parallax on low-power devices
  const isLowPower =
    saveData || (hwThreads > 0 && hwThreads <= 4) || (devMem > 0 && devMem <= 4);

  window.PORTFOLIO_MOTION = Object.freeze({
    // Unified motion language — shared across GSAP and CSS transitions
    easings: Object.freeze({
      expoOut: 'power4.out',
      smoothOut: 'power3.out',
      curtain: 'expo.inOut',
      linear: 'none',
      cssExpo: 'cubic-bezier(0.16, 1, 0.3, 1)',
    }),

    durations: Object.freeze({
      fast: 0.35,
      base: 0.65,
      editorial: 0.9,
      slow: 1.2,
      curtain: 0.55,
    }),

    // Lenis smooth wheel physics (desktop fine pointer only)
    lenis: Object.freeze({
      lerp: 0.09,
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    }),

    parallax: Object.freeze({
      mediaRange: 28,
      subtleRange: 14,
    }),

    scroll: Object.freeze({
      overscrollThreshold: 420,
      staggerLines: 0.075,
      staggerChars: 0.018,
      staggerCards: 0.09,
    }),

    // Tuning constants for the upcoming WebGL2 scroll-velocity/cursor shader
    shader: Object.freeze({
      maxDpr: 2,
      velocityStrength: 0.045,
      hoverRadius: 0.28,
      hoverStrength: 0.06,
    }),

    device: Object.freeze({
      prefersReducedMotion,
      isCoarsePointer,
      isLowPower,
      allowSmoothScroll: !prefersReducedMotion && !isCoarsePointer,
      allowHeavyMotion: !prefersReducedMotion && !isLowPower,
    }),
  });
})();
