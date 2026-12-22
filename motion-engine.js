/* ==========================================================================
   PORTFOLIO MOTION ENGINE — Lenis Smooth Scroll Synced to GSAP Ticker
   Provides one shared animation loop, lock-state syncing, hash scrolling,
   CMS refresh hooks, and graceful progressive-enhancement fallbacks.
   ========================================================================== */
(function () {
  'use strict';

  const cfg = window.PORTFOLIO_MOTION || {
    lenis: { lerp: 0.09, duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.5 },
    device: { prefersReducedMotion: false, isCoarsePointer: false, isLowPower: false, allowSmoothScroll: true },
  };

  const hasGsap = typeof window.gsap !== 'undefined';
  const hasST = typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';

  if (hasGsap && hasST) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  let lenis = null;
  let fallbackRaf = null;
  let destroyed = false;
  const tickSubscribers = new Set();

  function runSubscribers(timeSec) {
    tickSubscribers.forEach((fn) => {
      try {
        fn(timeSec);
      } catch {
        // Keep shared loop healthy if a subscriber throws
      }
    });
  }

  // Instantiate Lenis only on non-coarse, non-reduced-motion pointers
  if (hasLenis && cfg.device.allowSmoothScroll) {
    lenis = new window.Lenis({
      lerp: cfg.lenis.lerp,
      duration: cfg.lenis.duration,
      smoothWheel: cfg.lenis.smoothWheel,
      wheelMultiplier: cfg.lenis.wheelMultiplier,
      touchMultiplier: cfg.lenis.touchMultiplier,
      easing: cfg.lenis.easing,
      prevent: (node) =>
        Boolean(
          node &&
            node.closest &&
            node.closest('[data-lenis-prevent], .modal-panel, .mobile-drawer, .table-scroll, textarea')
        ),
    });

    if (hasST) {
      lenis.on('scroll', () => {
        window.ScrollTrigger.update();
      });
    }
  }

  // Single synchronized animation loop: GSAP ticker when available, RAF fallback otherwise
  function tickUnified(timeSec) {
    if (destroyed) return;
    if (lenis) {
      lenis.raf(timeSec * 1000);
    }
    runSubscribers(timeSec);
  }

  function startFallbackLoop(nowMs) {
    if (destroyed) return;
    tickUnified(nowMs / 1000);
    fallbackRaf = window.requestAnimationFrame(startFallbackLoop);
  }

  if (hasGsap) {
    window.gsap.ticker.add(tickUnified);
    // Avoid jump cuts when returning to a backgrounded browser tab
    window.gsap.ticker.lagSmoothing(0);
  } else {
    fallbackRaf = window.requestAnimationFrame(startFallbackLoop);
  }

  function shouldLockScroll() {
    const body = document.body;
    if (!body) return false;
    return (
      body.classList.contains('is-loading') ||
      body.classList.contains('is-drawer-open') ||
      Boolean(document.querySelector('.modal-backdrop.is-open'))
    );
  }

  let manualLocks = 0;
  function syncLockState() {
    if (!lenis) return;
    if (manualLocks > 0 || shouldLockScroll()) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }

  // Observe body lock classes (preloader, mobile navigation drawer)
  let classObserver = null;
  let wasLoading = Boolean(document.body && document.body.classList.contains('is-loading'));
  if (typeof MutationObserver !== 'undefined' && document.body) {
    classObserver = new MutationObserver(() => {
      syncLockState();
      const isLoadingNow = document.body.classList.contains('is-loading');
      if (wasLoading && !isLoadingNow) {
        refresh();
      }
      wasLoading = isLoadingNow;
    });
    classObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  syncLockState();

  function getScrollY() {
    if (lenis && typeof lenis.scroll === 'number') return lenis.scroll;
    return window.scrollY || window.pageYOffset || 0;
  }

  function getLimit() {
    if (lenis && typeof lenis.limit === 'number') return lenis.limit;
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function getVelocity() {
    if (lenis && typeof lenis.velocity === 'number') return lenis.velocity;
    return 0;
  }

  function scrollTo(target, opts = {}) {
    if (lenis) {
      lenis.scrollTo(target, {
        offset: typeof opts.offset === 'number' ? opts.offset : 0,
        immediate: Boolean(opts.immediate),
        duration: typeof opts.duration === 'number' ? opts.duration : cfg.lenis.duration,
      });
      return;
    }

    let top = 0;
    if (typeof target === 'number') {
      top = target + (opts.offset || 0);
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      if (!el) return;
      top = el.getBoundingClientRect().top + window.scrollY + (opts.offset || 0);
    } else if (target && typeof target.getBoundingClientRect === 'function') {
      top = target.getBoundingClientRect().top + window.scrollY + (opts.offset || 0);
    }

    window.scrollTo({
      top: Math.max(0, top),
      behavior: opts.immediate || cfg.device.prefersReducedMotion ? 'auto' : 'smooth',
    });
  }

  function stop() {
    manualLocks += 1;
    syncLockState();
  }

  function start() {
    manualLocks = Math.max(0, manualLocks - 1);
    syncLockState();
  }

  let refreshTimer = null;
  function refresh() {
    if (refreshTimer) window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => {
      refreshTimer = null;
      if (lenis && typeof lenis.resize === 'function') {
        lenis.resize();
      }
      if (hasST) {
        window.ScrollTrigger.refresh();
      }
    }, 100);
  }

  function addTick(fn) {
    if (typeof fn === 'function') tickSubscribers.add(fn);
  }

  function removeTick(fn) {
    tickSubscribers.delete(fn);
  }

  // Accessible smooth in-page hash anchor scrolling preserving focus order
  document.addEventListener('click', (e) => {
    const anchor = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!anchor) return;
    const hash = anchor.getAttribute('href');
    if (!hash || hash === '#') return;
    const targetEl = document.querySelector(hash);
    if (!targetEl) return;

    e.preventDefault();
    scrollTo(targetEl, { offset: -72 });
    if (window.history && window.history.pushState) {
      window.history.pushState(null, '', hash);
    }
    // Keep keyboard focus synchronized without jumping scroll
    if (!targetEl.hasAttribute('tabindex')) {
      targetEl.setAttribute('tabindex', '-1');
    }
    try {
      targetEl.focus({ preventScroll: true });
    } catch {
      // ignore older browsers
    }
  });

  window.addEventListener('resize', refresh, { passive: true });
  window.addEventListener('orientationchange', refresh, { passive: true });
  window.addEventListener('load', refresh, { passive: true });
  window.addEventListener('ae:cms-updated', refresh);

  // ScrollTrigger pinned workflow section (desktop + mobile + reduced-motion via gsap.matchMedia)
  let pinnedMM = null;
  function initPinnedSections() {
    if (!hasGsap || !hasST) return;
    const pinnedEl = document.getElementById('process-pinned');
    if (!pinnedEl) return;

    const steps = Array.from(pinnedEl.querySelectorAll('.pinned-step'));
    const mediaSlides = Array.from(pinnedEl.querySelectorAll('.pinned-media-slide'));
    const stepBtns = Array.from(pinnedEl.querySelectorAll('.pinned-step-btn'));
    const progressFill = document.getElementById('pinned-progress-fill');
    const counterEl = document.getElementById('pinned-counter');
    if (!steps.length) return;

    let activeIdx = -1;
    function setActiveUI(idx) {
      if (idx === activeIdx) return;
      activeIdx = idx;
      if (counterEl) counterEl.textContent = `Step ${idx + 1} of ${steps.length}`;
      stepBtns.forEach((btn, i) => {
        const isActive = i === idx;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });
      steps.forEach((step, i) => {
        const isActive = i === idx;
        step.classList.toggle('is-step-active', isActive);
        step.setAttribute('aria-hidden', String(!isActive));
      });
      mediaSlides.forEach((slide, i) => {
        slide.classList.toggle('is-slide-active', i === idx);
      });
    }

    function buildPinnedTimeline({ isMobile }) {
      pinnedEl.classList.add('is-pinned-ready');
      activeIdx = -1;

      const HOLD = isMobile ? 0.55 : 0.65;
      const OUT_DUR = isMobile ? 0.36 : 0.42;
      const IN_DUR = isMobile ? 0.44 : 0.52;
      const DISTANCE_MULT = isMobile ? 0.72 : 1.0;

      // Initial deterministic deck state (Step 0 visible, Steps 1..N hidden)
      steps.forEach((step, i) => {
        window.gsap.set(step, {
          opacity: i === 0 ? 1 : 0,
          y: i === 0 ? 0 : isMobile ? 22 : 34,
          clipPath: isMobile ? 'none' : i === 0 ? 'inset(0% 0% 0% 0%)' : 'inset(14% 0% 0% 0%)',
        });
      });
      mediaSlides.forEach((slide, i) => {
        window.gsap.set(slide, {
          opacity: i === 0 ? 1 : 0,
          scale: i === 0 ? 1 : 1.06,
          zIndex: i + 1,
          clipPath: isMobile
            ? 'none'
            : i === 0
              ? 'inset(0% 0% 0% 0% round 16px)'
              : 'inset(100% 0% 0% 0% round 16px)',
        });
      });
      if (progressFill) window.gsap.set(progressFill, { scaleX: 0 });
      setActiveUI(0);

      const masterTl = window.gsap.timeline({
        scrollTrigger: {
          trigger: pinnedEl,
          start: 'top top',
          end: () => `+=${Math.round(steps.length * window.innerHeight * DISTANCE_MULT)}`,
          pin: true,
          pinSpacing: true,
          scrub: isMobile ? 0.5 : 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            if (document.body) {
              document.body.classList.toggle('is-in-pinned', Boolean(self.isActive));
            }
          },
          onUpdate: (self) => {
            const p = self.progress;
            if (progressFill) window.gsap.set(progressFill, { scaleX: p });
            const curTime = p * masterTl.duration();
            let chosen = 0;
            for (let i = 0; i < steps.length; i++) {
              const labelTime = masterTl.labels[`step-${i}`] || 0;
              if (curTime >= labelTime - IN_DUR * 0.45) chosen = i;
            }
            setActiveUI(chosen);
          },
        },
      });

      // Step 0 readable hold
      masterTl.addLabel('step-0', 0);
      masterTl.to({}, { duration: HOLD });

      for (let i = 0; i < steps.length - 1; i++) {
        const curStep = steps[i];
        const nextStep = steps[i + 1];
        const curMedia = mediaSlides[i];
        const nextMedia = mediaSlides[i + 1];

        const transStart = masterTl.duration();

        // Animate current step out
        masterTl.to(
          curStep,
          {
            opacity: 0,
            y: isMobile ? -18 : -28,
            ...(isMobile ? {} : { clipPath: 'inset(0% 0% 14% 0%)' }),
            duration: OUT_DUR,
            ease: 'power2.in',
          },
          transStart
        );

        // Animate next step in with slight overlap for smooth editorial flow
        const inAt = transStart + OUT_DUR * 0.55;
        masterTl.to(
          nextStep,
          {
            opacity: 1,
            y: 0,
            ...(isMobile ? {} : { clipPath: 'inset(0% 0% 0% 0%)' }),
            duration: IN_DUR,
            ease: 'power3.out',
          },
          inAt
        );

        // Sync media slide transition
        if (curMedia && nextMedia) {
          masterTl.to(
            curMedia,
            {
              opacity: isMobile ? 0 : 0.24,
              scale: 0.96,
              duration: OUT_DUR + 0.14,
              ease: 'power2.inOut',
            },
            transStart
          );
          masterTl.to(
            nextMedia,
            {
              opacity: 1,
              scale: 1,
              ...(isMobile ? {} : { clipPath: 'inset(0% 0% 0% 0% round 16px)' }),
              duration: IN_DUR + 0.14,
              ease: 'power3.out',
            },
            inAt - 0.06
          );
        }

        // Readable hold on the newly revealed step
        const holdStart = inAt + IN_DUR;
        masterTl.addLabel(`step-${i + 1}`, holdStart);
        masterTl.to({}, { duration: HOLD }, holdStart);
      }

      // Clickable step indicator jumps directly to that step's readable hold
      const cleanups = stepBtns.map((btn, idx) => {
        const handler = () => {
          const st = masterTl.scrollTrigger;
          if (!st) return;
          const totalDur = masterTl.duration();
          const labelTime = masterTl.labels[`step-${idx}`] || 0;
          const targetP = totalDur > 0 ? Math.min(1, labelTime / totalDur) : 0;
          const targetY = st.start + (st.end - st.start) * targetP;
          scrollTo(targetY, { duration: 0.85 });
        };
        btn.addEventListener('click', handler);
        return () => btn.removeEventListener('click', handler);
      });

      return () => {
        cleanups.forEach((fn) => fn());
        pinnedEl.classList.remove('is-pinned-ready');
        if (document.body) document.body.classList.remove('is-in-pinned');
      };
    }

    pinnedMM = window.gsap.matchMedia();

    pinnedMM.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () =>
      buildPinnedTimeline({ isMobile: false })
    );

    pinnedMM.add('(max-width: 900px) and (prefers-reduced-motion: no-preference)', () =>
      buildPinnedTimeline({ isMobile: true })
    );

    pinnedMM.add('(prefers-reduced-motion: reduce)', () => {
      pinnedEl.classList.remove('is-pinned-ready');
      steps.forEach((step) => {
        window.gsap.set(step, { clearProps: 'all' });
        step.removeAttribute('aria-hidden');
      });
      if (progressFill) window.gsap.set(progressFill, { scaleX: 1 });
      const cleanups = stepBtns.map((btn, idx) => {
        const handler = () => {
          const target = steps[idx];
          if (!target) return;
          scrollTo(target, { offset: -84, immediate: true });
          setActiveUI(idx);
        };
        btn.addEventListener('click', handler);
        return () => btn.removeEventListener('click', handler);
      });
      return () => cleanups.forEach((fn) => fn());
    });
  }

  initPinnedSections();

  // Clean up listeners, ticker callback, ScrollTrigger & Lenis on page exit
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (refreshTimer) window.clearTimeout(refreshTimer);
    if (classObserver) classObserver.disconnect();
    if (pinnedMM && typeof pinnedMM.revert === 'function') pinnedMM.revert();
    if (hasGsap) window.gsap.ticker.remove(tickUnified);
    if (fallbackRaf !== null) window.cancelAnimationFrame(fallbackRaf);
    tickSubscribers.clear();
    if (lenis && typeof lenis.destroy === 'function') {
      lenis.destroy();
      lenis = null;
    }
    if (hasST) {
      window.ScrollTrigger.getAll().forEach((t) => t.kill());
    }
  }

  window.addEventListener('pagehide', destroy);

  window.PORTFOLIO_SCROLL = {
    isLenisActive: Boolean(lenis),
    getInstance: () => lenis,
    getScrollY,
    getLimit,
    getVelocity,
    scrollTo,
    stop,
    start,
    refresh,
    addTick,
    removeTick,
    destroy,
  };
})();
