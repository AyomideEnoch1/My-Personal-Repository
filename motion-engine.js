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
  if (typeof MutationObserver !== 'undefined' && document.body) {
    classObserver = new MutationObserver(syncLockState);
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

  // Clean up listeners, ticker callback, ScrollTrigger & Lenis on page exit
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (refreshTimer) window.clearTimeout(refreshTimer);
    if (classObserver) classObserver.disconnect();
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
