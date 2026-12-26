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
    window.ScrollTrigger.config({ ignoreMobileResize: true });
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

    const isPinnedTarget =
      targetEl.classList.contains('is-featured-pinned') ||
      targetEl.classList.contains('pinned-section');
    const scrollTarget =
      isPinnedTarget &&
      targetEl.parentElement &&
      targetEl.parentElement.classList.contains('pin-spacer')
        ? targetEl.parentElement
        : targetEl;

    e.preventDefault();
    scrollTo(scrollTarget, { offset: isPinnedTarget ? 0 : -72 });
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

  // Shared guard coordinating scroll-indicator visibility across pinned sections
  const pinnedHideSources = new Set();
  function setPinnedPillHidden(sourceKey, isHidden) {
    if (isHidden) {
      pinnedHideSources.add(sourceKey);
    } else {
      pinnedHideSources.delete(sourceKey);
    }
    if (document.body) {
      document.body.classList.toggle('is-in-pinned', pinnedHideSources.size > 0);
    }
  }

  // ScrollTrigger pinned Selected Work section on Home
  // Desktop (>768px): preserves exact bento grid & design with vertical glide
  // Mobile (<=768px): 3D perspective coverflow deck linking directly to work.html#project-<id>
  let featuredMM = null;
  let activeMobileDeck = null;

  function revealFeaturedCards() {
    const featuredEl = document.getElementById('featured');
    if (!featuredEl) return;
    featuredEl.querySelectorAll('[data-reveal]').forEach((node) => {
      node.classList.add('is-revealed');
    });
    featuredEl.querySelectorAll('.has-media-shutter').forEach((node) => {
      node.classList.add('is-shutter-open');
    });
  }

  function createSvgEl(tag, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach((k) => node.setAttribute(k, String(attrs[k])));
    return node;
  }

  function makeDeckChevron(direction) {
    const svg = createSvgEl('svg', {
      viewBox: '0 0 16 16',
      width: 16,
      height: 16,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    });
    svg.appendChild(createSvgEl('path', { d: direction === 'prev' ? 'M3 10l5-5 5 5' : 'M3 6l5 5 5-5' }));
    return svg;
  }

  function makeDeckArrow() {
    const svg = createSvgEl('svg', {
      viewBox: '0 0 16 16',
      width: 12,
      height: 12,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.8,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    });
    svg.appendChild(createSvgEl('path', { d: 'M4.5 11.5L11.5 4.5M6 4.5h5.5V10' }));
    return svg;
  }

  function buildMobileFeaturedDeck(featuredEl, onNavigateIndex) {
    const inner = featuredEl.querySelector(':scope > .container');
    if (!inner) return null;

    const existing = inner.querySelector('.featured-deck');
    if (existing) existing.remove();

    const sourceCards = Array.from(featuredEl.querySelectorAll('.work-grid .project-card'));
    if (!sourceCards.length) return null;

    const items = sourceCards.map((card, i) => {
      let id = card.dataset.projectId || '';
      if (!id) {
        const href = (card.querySelector('a[href*="project.html?id="]') || {}).getAttribute
          ? card.querySelector('a[href*="project.html?id="]').getAttribute('href')
          : '';
        const match = /[?&]id=([^&#]+)/.exec(href || '');
        id = match ? decodeURIComponent(match[1]) : `item-${i}`;
      }
      const img = card.querySelector('.project-img');
      const mediaLink = card.querySelector('.project-media-link');
      const navLabel = mediaLink ? (mediaLink.getAttribute('data-transition-label') || '').trim() : '';
      const rawTitle = (card.querySelector('.project-title')?.textContent || '').trim();
      const shortTitle = navLabel || (rawTitle.includes(':') ? rawTitle.split(':')[0].trim() : rawTitle.split(',')[0].trim());
      const kicker = (card.querySelector('.project-kicker')?.textContent || '').trim();
      const yearMatch = /\b(20\d{2})\b/.exec(kicker);
      const scopeLabel = (card.querySelector('.project-scope-label')?.textContent || '').trim();
      const badge = yearMatch ? yearMatch[1] : scopeLabel;
      const desc = (card.querySelector('.project-desc')?.textContent || '').trim();
      const tags = Array.from(card.querySelectorAll('.tech-tag'))
        .slice(0, 2)
        .map((t) => (t.textContent || '').trim())
        .filter(Boolean);
      return {
        id,
        imgSrc: img ? img.getAttribute('src') || '' : '',
        imgAlt: img ? img.getAttribute('alt') || shortTitle : shortTitle,
        shortTitle,
        badge,
        desc,
        tags,
      };
    });

    const deck = document.createElement('div');
    deck.className = 'featured-deck';
    deck.setAttribute('aria-label', 'Featured projects 3D showcase');

    const stage = document.createElement('div');
    stage.className = 'featured-deck-stage';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'featured-deck-arrow featured-deck-arrow--prev';
    prevBtn.setAttribute('aria-label', 'Previous project');
    prevBtn.appendChild(makeDeckChevron('prev'));

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'featured-deck-arrow featured-deck-arrow--next';
    nextBtn.setAttribute('aria-label', 'Next project');
    nextBtn.appendChild(makeDeckChevron('next'));

    stage.appendChild(prevBtn);

    const cardEls = items.map((item, idx) => {
      const a = document.createElement('a');
      a.className = 'featured-deck-card';
      a.href = `work.html#project-${encodeURIComponent(item.id)}`;
      a.setAttribute('data-transition-label', 'Work');
      a.setAttribute('aria-label', `Open ${item.shortTitle} on Work page`);

      const ligerGlass = document.createElement('div');
      ligerGlass.className = 'liger-glass liger-glass--mobile';
      ligerGlass.setAttribute('aria-hidden', 'true');
      a.appendChild(ligerGlass);

      if (item.imgSrc) {
        const img = document.createElement('img');
        img.src = item.imgSrc;
        img.alt = item.imgAlt;
        img.className = 'featured-deck-img';
        a.appendChild(img);
      }

      // Uiverse smart-liger-5 concentric glass rings (mobile signature)
      const ligerLogo = document.createElement('div');
      ligerLogo.className = 'liger-logo liger-logo--mobile';
      ligerLogo.setAttribute('aria-hidden', 'true');
      for (let r = 1; r <= 5; r++) {
        const ring = document.createElement('span');
        ring.className = `liger-circle liger-circle--${r}`;
        if (r === 5) {
          const svgNS = 'http://www.w3.org/2000/svg';
          const svg = document.createElementNS(svgNS, 'svg');
          svg.setAttribute('viewBox', '0 0 20 20');
          svg.setAttribute('width', '12');
          svg.setAttribute('height', '12');
          svg.setAttribute('fill', 'none');
          svg.setAttribute('stroke', 'currentColor');
          svg.setAttribute('stroke-width', '2.2');
          svg.setAttribute('stroke-linecap', 'round');
          svg.setAttribute('stroke-linejoin', 'round');
          svg.setAttribute('class', 'liger-svg');
          const p = document.createElementNS(svgNS, 'path');
          p.setAttribute('d', 'M5 15L15 5M7 5h8v8');
          svg.appendChild(p);
          ring.appendChild(svg);
        }
        ligerLogo.appendChild(ring);
      }
      a.appendChild(ligerLogo);

      const blurLayer = document.createElement('div');
      blurLayer.className = 'featured-deck-blur';
      blurLayer.setAttribute('aria-hidden', 'true');
      a.appendChild(blurLayer);

      const scrim = document.createElement('div');
      scrim.className = 'featured-deck-scrim';
      scrim.setAttribute('aria-hidden', 'true');
      a.appendChild(scrim);

      const overlay = document.createElement('div');
      overlay.className = 'featured-deck-overlay';

      const headRow = document.createElement('div');
      headRow.className = 'featured-deck-head';
      const titleEl = document.createElement('span');
      titleEl.className = 'featured-deck-title';
      titleEl.textContent = item.shortTitle;
      headRow.appendChild(titleEl);
      if (item.badge) {
        const badgeEl = document.createElement('span');
        badgeEl.className = 'featured-deck-badge';
        badgeEl.textContent = item.badge;
        headRow.appendChild(badgeEl);
      }
      overlay.appendChild(headRow);

      if (item.desc) {
        const descEl = document.createElement('p');
        descEl.className = 'featured-deck-desc';
        descEl.textContent = item.desc;
        overlay.appendChild(descEl);
      }

      if (item.tags.length) {
        const tagsRow = document.createElement('div');
        tagsRow.className = 'featured-deck-tags';
        item.tags.forEach((tagText) => {
          const pill = document.createElement('span');
          pill.className = 'featured-deck-tag';
          pill.textContent = tagText;
          tagsRow.appendChild(pill);
        });
        overlay.appendChild(tagsRow);
      }

      const ctaBtn = document.createElement('span');
      ctaBtn.className = 'featured-deck-btn';
      ctaBtn.textContent = 'Explore Project';
      overlay.appendChild(ctaBtn);

      a.appendChild(overlay);

      a.addEventListener('click', (e) => {
        if (a.getAttribute('data-offset') !== '0') {
          e.preventDefault();
          if (typeof onNavigateIndex === 'function') {
            onNavigateIndex(idx);
          } else {
            setActive(idx);
          }
        }
      });

      stage.appendChild(a);
      return a;
    });

    stage.appendChild(nextBtn);
    deck.appendChild(stage);

    const dotsWrap = document.createElement('div');
    dotsWrap.className = 'featured-deck-dots';
    dotsWrap.setAttribute('role', 'tablist');
    dotsWrap.setAttribute('aria-label', 'Featured projects');
    const dotEls = items.map((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'featured-deck-dot';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-label', `Show ${item.shortTitle}`);
      btn.addEventListener('click', () => {
        if (typeof onNavigateIndex === 'function') {
          onNavigateIndex(idx);
        } else {
          setActive(idx);
        }
      });
      dotsWrap.appendChild(btn);
      return btn;
    });
    deck.appendChild(dotsWrap);

    inner.appendChild(deck);

    let activeIdx = -1;
    const count = items.length;

    function signedOffset(idx, center) {
      let diff = idx - center;
      const half = Math.floor(count / 2);
      if (diff > half) diff -= count;
      if (diff < -half) diff += count;
      if (count % 2 === 0 && diff === -half) diff = half;
      return diff;
    }

    let deckInView = false;
    let hoverTimer = null;

    function triggerActiveScrollHover() {
      if (hoverTimer) {
        clearTimeout(hoverTimer);
        hoverTimer = null;
      }
      cardEls.forEach((el) => el.classList.remove('is-scroll-hover'));
      const activeEl = cardEls[activeIdx];
      if (!deckInView || !activeEl) return;
      hoverTimer = setTimeout(() => {
        if (deckInView && activeEl.getAttribute('data-offset') === '0') {
          activeEl.classList.add('is-scroll-hover');
        }
      }, 140);
    }

    let deckObserver = null;
    if ('IntersectionObserver' in window) {
      deckObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            deckInView = entry.isIntersecting;
            triggerActiveScrollHover();
          });
        },
        { threshold: 0.35 }
      );
      deckObserver.observe(deck);
    } else {
      deckInView = true;
    }

    function setActive(nextIdx) {
      const normalized = ((nextIdx % count) + count) % count;
      if (normalized === activeIdx) return;
      activeIdx = normalized;

      cardEls.forEach((el, idx) => {
        const diff = signedOffset(idx, activeIdx);
        let offsetKey = 'hidden';
        if (diff === 0) offsetKey = '0';
        else if (diff === -1) offsetKey = '-1';
        else if (diff === 1) offsetKey = '1';
        else if (diff === -2) offsetKey = '-2';
        else if (diff === 2) offsetKey = '2';
        el.setAttribute('data-offset', offsetKey);
        el.classList.remove('is-scroll-hover');
        if (diff === 0) el.setAttribute('aria-current', 'true');
        else el.removeAttribute('aria-current');
      });

      triggerActiveScrollHover();

      dotEls.forEach((btn, idx) => {
        const isOn = idx === activeIdx;
        btn.classList.toggle('is-active', isOn);
        btn.setAttribute('aria-selected', String(isOn));
      });
    }

    const goPrev = () => {
      const next = (activeIdx - 1 + count) % count;
      if (typeof onNavigateIndex === 'function') onNavigateIndex(next);
      else setActive(next);
    };
    const goNext = () => {
      const next = (activeIdx + 1) % count;
      if (typeof onNavigateIndex === 'function') onNavigateIndex(next);
      else setActive(next);
    };

    prevBtn.addEventListener('click', goPrev);
    nextBtn.addEventListener('click', goNext);

    setActive(0);
    return {
      count,
      el: deck,
      setActive,
      setInView: (visible) => {
        if (deckInView === Boolean(visible)) return;
        deckInView = Boolean(visible);
        triggerActiveScrollHover();
      },
      destroy: () => {
        if (hoverTimer) clearTimeout(hoverTimer);
        if (deckObserver) deckObserver.disconnect();
        deck.remove();
      },
    };
  }

  function initFeaturedPinned() {
    if (!hasGsap || !hasST) return;
    const featuredEl = document.getElementById('featured');
    const inner = featuredEl ? featuredEl.querySelector(':scope > .container') : null;
    if (!featuredEl || !inner) return;

    featuredMM = window.gsap.matchMedia();

    // Desktop & landscape tablet (>768px): exact existing bento grid vertical glide
    featuredMM.add('(min-width: 769px) and (prefers-reduced-motion: no-preference)', () => {
      featuredEl.classList.add('is-featured-pinned');
      window.gsap.set(inner, { y: 0 });
      revealFeaturedCards();

      const getTravelY = () => {
        const vh = window.innerHeight || 800;
        const bottomSafe = window.innerWidth <= 1024 ? 72 : 0;
        return Math.max(0, Math.ceil(inner.scrollHeight + bottomSafe - vh));
      };

      const getHoldPx = () => {
        const isMob = window.innerWidth <= 900;
        return Math.round((window.innerHeight || 800) * (isMob ? 0.28 : 0.42));
      };

      const syncDesktopLigerActive = () => {
        const vh = window.innerHeight || 800;
        featuredEl.querySelectorAll('.project-card--liger').forEach((card) => {
          const r = card.getBoundingClientRect();
          const visible = r.height > 0 && r.top < vh * 0.90 && r.bottom > vh * 0.10;
          card.classList.toggle('is-scroll-active', visible);
        });
      };

      const tl = window.gsap.timeline({
        scrollTrigger: {
          trigger: featuredEl,
          start: 'top top',
          end: () => `+=${Math.max(260, getTravelY() + getHoldPx())}`,
          pin: true,
          pinSpacing: true,
          scrub: window.innerWidth <= 900 ? 0.45 : 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => {
            revealFeaturedCards();
            syncDesktopLigerActive();
          },
          onEnterBack: () => {
            revealFeaturedCards();
            syncDesktopLigerActive();
          },
          onUpdate: syncDesktopLigerActive,
          onRefresh: () => {
            revealFeaturedCards();
            syncDesktopLigerActive();
          },
        },
      });

      tl.to({}, { duration: 0.14 });
      tl.to(inner, { y: () => -getTravelY(), ease: 'none', duration: 0.76 });
      tl.to({}, { duration: 0.10 });

      return () => {
        featuredEl.classList.remove('is-featured-pinned');
        window.gsap.set(inner, { clearProps: 'transform,willChange' });
      };
    });

    // Mobile (<=768px): pinned 3D coverflow card deck
    featuredMM.add('(max-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      featuredEl.classList.add('is-featured-pinned');
      window.gsap.set(inner, { clearProps: 'transform,willChange' });
      revealFeaturedCards();

      let deckTl = null;
      let st = null;
      const navigateToCard = (targetIdx) => {
        if (!activeMobileDeck) return;
        const total = Math.max(1, activeMobileDeck.count);
        const clamped = ((targetIdx % total) + total) % total;
        activeMobileDeck.setActive(clamped);
        if (st) {
          const targetP = total > 1 ? clamped / (total - 1) : 0;
          const targetY = st.start + (st.end - st.start) * targetP;
          scrollTo(targetY, { duration: 0.65 });
        }
      };

      activeMobileDeck = buildMobileFeaturedDeck(featuredEl, navigateToCard);
      const count = activeMobileDeck ? activeMobileDeck.count : 1;
      const stableVh = Math.max(
        540,
        Math.min(window.innerHeight || 720, (window.screen && window.screen.height) || 840)
      );

      const updateFeaturedPillGuard = () => {
        const r = featuredEl.getBoundingClientRect();
        const nearTop = r.top < 115 && r.bottom > 0;
        setPinnedPillHidden('featured-mobile', Boolean((st && st.isActive) || nearTop));
      };

      const proxy = { index: 0 };
      deckTl = window.gsap.timeline({
        scrollTrigger: {
          trigger: featuredEl,
          start: 'top top',
          end: () => `+=${Math.round(Math.max(2, count) * stableVh * 0.92)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.75,
          anticipatePin: 1,
          invalidateOnRefresh: false,
          onToggle: (self) => {
            updateFeaturedPillGuard();
            if (activeMobileDeck && typeof activeMobileDeck.setInView === 'function') {
              activeMobileDeck.setInView(self.isActive);
            }
          },
          onEnter: () => {
            revealFeaturedCards();
            if (activeMobileDeck && typeof activeMobileDeck.setInView === 'function') {
              activeMobileDeck.setInView(true);
            }
          },
          onEnterBack: () => {
            revealFeaturedCards();
            if (activeMobileDeck && typeof activeMobileDeck.setInView === 'function') {
              activeMobileDeck.setInView(true);
            }
          },
          onRefresh: () => {
            revealFeaturedCards();
            updateFeaturedPillGuard();
          },
        },
      });

      st = deckTl.scrollTrigger;

      deckTl.to(proxy, {
        index: Math.max(0, count - 1),
        ease: 'none',
        duration: Math.max(1, count - 1),
        onUpdate: () => {
          updateFeaturedPillGuard();
          if (activeMobileDeck && activeMobileDeck.count > 0) {
            const idx = Math.max(0, Math.min(activeMobileDeck.count - 1, Math.round(proxy.index)));
            activeMobileDeck.setActive(idx);
          }
        },
      });

      addTick(updateFeaturedPillGuard);
      updateFeaturedPillGuard();

      return () => {
        removeTick(updateFeaturedPillGuard);
        setPinnedPillHidden('featured-mobile', false);
        if (deckTl) {
          deckTl.kill();
          deckTl = null;
        }
        st = null;
        if (activeMobileDeck) {
          activeMobileDeck.destroy();
          activeMobileDeck = null;
        }
        featuredEl.classList.remove('is-featured-pinned');
        window.gsap.set(inner, { clearProps: 'transform,willChange' });
      };
    });

    // Mobile reduced motion: unpinned interactive 3D deck
    featuredMM.add('(max-width: 768px) and (prefers-reduced-motion: reduce)', () => {
      featuredEl.classList.remove('is-featured-pinned');
      window.gsap.set(inner, { clearProps: 'transform,willChange' });
      revealFeaturedCards();
      activeMobileDeck = buildMobileFeaturedDeck(featuredEl, null);
      return () => {
        if (activeMobileDeck) {
          activeMobileDeck.destroy();
          activeMobileDeck = null;
        }
      };
    });

    // Desktop reduced motion: standard unpinned grid
    featuredMM.add('(min-width: 769px) and (prefers-reduced-motion: reduce)', () => {
      featuredEl.classList.remove('is-featured-pinned');
      window.gsap.set(inner, { clearProps: 'transform,willChange' });
    });
  }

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
              ? 'inset(0% 0% 0% 0% round 6px)'
              : 'inset(100% 0% 0% 0% round 6px)',
        });
      });
      if (progressFill) window.gsap.set(progressFill, { scaleX: 0 });
      setActiveUI(0);

      let masterTl = null;
      const updatePinnedPillGuard = () => {
        const st = masterTl ? masterTl.scrollTrigger : null;
        const r = pinnedEl.getBoundingClientRect();
        const nearTop = r.top < 115 && r.bottom > 0;
        setPinnedPillHidden('process-pinned', Boolean((st && st.isActive) || nearTop));
      };

      masterTl = window.gsap.timeline({
        scrollTrigger: {
          trigger: pinnedEl,
          start: 'top top',
          end: () => `+=${Math.round(steps.length * window.innerHeight * DISTANCE_MULT)}`,
          pin: true,
          pinSpacing: true,
          scrub: isMobile ? 0.5 : 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: () => {
            updatePinnedPillGuard();
          },
          onUpdate: (self) => {
            updatePinnedPillGuard();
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
              ...(isMobile ? {} : { clipPath: 'inset(0% 0% 0% 0% round 6px)' }),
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

      addTick(updatePinnedPillGuard);
      updatePinnedPillGuard();

      return () => {
        removeTick(updatePinnedPillGuard);
        cleanups.forEach((fn) => fn());
        pinnedEl.classList.remove('is-pinned-ready');
        setPinnedPillHidden('process-pinned', false);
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

  // Pointer-tracked 3D card tilt, glass glare & magnetic pill pulls (desktop fine pointer only)
  const hoverBound = new WeakSet();
  const hoverCleanups = [];

  function initInteractiveHoverEffects() {
    if (!hasGsap || cfg.device.prefersReducedMotion || cfg.device.isCoarsePointer) return;

    const tiltSelector = [
      '.project-card:not(.project-card--liger)',
      '.cap-panel',
      '.pipeline-step',
      '.spec-card',
      '.arch-node',
      '.objective-card',
      '.gallery-card',
      '.contact-panel',
      '.about-portrait-wrap',
      '.page-hero-meta',
      '.next-page-portal',
      '.pinned-media-stage',
    ].join(', ');

    document.querySelectorAll(tiltSelector).forEach((card) => {
      if (hoverBound.has(card)) return;
      hoverBound.add(card);

      const isWide =
        card.classList.contains('project-card--wide') ||
        card.classList.contains('project-card--full') ||
        card.classList.contains('cap-panel') ||
        card.classList.contains('contact-panel') ||
        card.classList.contains('next-page-portal');
      const maxTilt = isWide ? 2.4 : 4.2;
      const liftY = isWide ? -4 : -7;

      const rotXTo = window.gsap.quickTo(card, 'rotateX', { duration: 0.42, ease: 'power3.out' });
      const rotYTo = window.gsap.quickTo(card, 'rotateY', { duration: 0.42, ease: 'power3.out' });
      const yTo = window.gsap.quickTo(card, 'y', { duration: 0.42, ease: 'power3.out' });

      let perspectiveSet = false;

      const onMove = (e) => {
        if (card.hasAttribute('data-reveal') && !card.classList.contains('is-revealed')) return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        if (!perspectiveSet) {
          perspectiveSet = true;
          window.gsap.set(card, { transformPerspective: 1100, transformOrigin: 'center center' });
        }
        const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        rotYTo((px - 0.5) * 2 * maxTilt);
        rotXTo((0.5 - py) * 2 * maxTilt);
        yTo(liftY);
      };

      const onReset = () => {
        rotXTo(0);
        rotYTo(0);
        yTo(0);
      };

      card.addEventListener('pointermove', onMove, { passive: true });
      card.addEventListener('pointerleave', onReset, { passive: true });
      card.addEventListener('blur', onReset, true);
      hoverCleanups.push(() => {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onReset);
        card.removeEventListener('blur', onReset, true);
      });
    });

    const magSelector = '.btn-primary, .btn-outline, .nav-cta, .pinned-step-btn, .scope-pill, .social-btn, .scroll-orb';
    document.querySelectorAll(magSelector).forEach((el) => {
      if (hoverBound.has(el) || el.closest('#featured .project-card--liger')) return;
      hoverBound.add(el);

      const xTo = window.gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = window.gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
      const strength = el.classList.contains('scroll-orb') ? 7 : 4;

      const onMove = (e) => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        xTo(px * strength * 2);
        yTo(py * strength * 2);
      };

      const onLeave = () => {
        xTo(0);
        yTo(0);
      };

      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerleave', onLeave, { passive: true });
      hoverCleanups.push(() => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      });
    });
  }

  // Scroll-triggered 3D card entrance animations for every card in every section
  const cardScrollBound = new WeakSet();

  function initSectionCardScrollAnimations() {
    if (!hasGsap || !hasST || cfg.device.prefersReducedMotion) return;

    const isMobile = window.innerWidth <= 768;
    const cardSelector = [
      '.gallery-card',
      '.cap-panel',
      '.objective-card',
      '.arch-node',
      '.spec-card',
      '.pipeline-step',
      '.table-scroll',
      '.outcomes-panel',
      '.project-card:not(.project-card--liger)',
      '.advisory-list',
      '.contact-panel',
      '.metric-item',
      '.timeline-item',
      '.lab-banner',
      '.about-portrait-wrap',
    ].join(', ');

    const cards = Array.from(document.querySelectorAll(cardSelector)).filter((card) => {
      if (cardScrollBound.has(card)) return false;
      if (card.closest('.pinned-section') || card.closest('#featured')) return false;
      if (card.closest('.is-hidden')) return false;
      return true;
    });

    if (!cards.length) return;

    // Group sibling cards by parent so each row/grid gets a clean staggered wave
    const parentCounts = new Map();

    cards.forEach((card) => {
      cardScrollBound.add(card);
      card.classList.add('is-revealed', 'has-gsap-card-motion');

      const parent = card.parentElement || document.body;
      const siblingIdx = parentCounts.get(parent) || 0;
      parentCounts.set(parent, siblingIdx + 1);

      const revealDir = card.getAttribute('data-reveal');
      const startX = isMobile ? 0 : revealDir === 'left' ? -22 : revealDir === 'right' ? 22 : 0;
      const startY = isMobile ? 20 : 32;
      const startRotX = isMobile ? 2 : 4;
      const startBlur = isMobile ? 'blur(8px)' : 'blur(14px)';

      window.gsap.set(card, {
        opacity: 0.24,
        filter: startBlur,
        x: startX,
        y: startY,
        scale: 0.97,
        rotateX: startRotX,
        transformPerspective: 1100,
        transformOrigin: 'center top',
      });

      window.gsap.to(card, {
        opacity: 1,
        filter: 'blur(0px)',
        x: 0,
        y: 0,
        scale: 1,
        rotateX: 0,
        ease: 'power2.out',
        overwrite: 'auto',
        scrollTrigger: {
          trigger: card,
          start: 'top 95%',
          end: 'clamp(top 64%)',
          scrub: 0.55,
        },
      });
    });
  }

  // --------------------------------------------------------------------------
  // KINETIC MOTION LAYERS (Layout-preserving GPU motion across all pages)
  // --------------------------------------------------------------------------
  const kineticBound = new WeakSet();
  let velocityTickBound = false;
  let scrollRibbonEl = null;

  function initAmbientMotion() {
    if (!hasGsap || cfg.device.prefersReducedMotion) return;

    // 1. Hairline kinetic scroll-progress ribbon along the bottom of the top navbar
    const siteNav = document.querySelector('.site-nav');
    if (siteNav && !scrollRibbonEl) {
      scrollRibbonEl = document.createElement('span');
      scrollRibbonEl.className = 'motion-scroll-ribbon';
      scrollRibbonEl.setAttribute('aria-hidden', 'true');
      siteNav.appendChild(scrollRibbonEl);
    }

    // 2. Cursor-reactive ambient studio glow parallax (desktop fine pointer)
    const glow = document.querySelector('.studio-glow');
    if (glow && !cfg.device.isCoarsePointer && !kineticBound.has(glow)) {
      kineticBound.add(glow);
      const gx = window.gsap.quickTo(glow, 'x', { duration: 1.4, ease: 'power3.out' });
      const gy = window.gsap.quickTo(glow, 'y', { duration: 1.4, ease: 'power3.out' });
      const onGlowMove = (e) => {
        const nx = (e.clientX / (window.innerWidth || 1) - 0.5) * 64;
        const ny = (e.clientY / (window.innerHeight || 1) - 0.5) * 48;
        gx(nx);
        gy(ny);
      };
      window.addEventListener('pointermove', onGlowMove, { passive: true });
      hoverCleanups.push(() => window.removeEventListener('pointermove', onGlowMove));
    }
  }

  function initScrollVelocityMotion() {
    if (!hasGsap || cfg.device.prefersReducedMotion || velocityTickBound) return;
    velocityTickBound = true;

    let dampedSkew = 0;
    const isDesktop = () => window.innerWidth > 900 && !cfg.device.isCoarsePointer;

    addTick(() => {
      // Update top navbar scroll progress ribbon
      if (scrollRibbonEl) {
        const lim = getLimit();
        const prog = lim > 0 ? Math.max(0, Math.min(1, getScrollY() / lim)) : 0;
        scrollRibbonEl.style.transform = `scaleX(${prog.toFixed(4)})`;
      }

      if (!isDesktop()) return;

      const vel = getVelocity();
      const targetSkew = Math.max(-2.1, Math.min(2.1, vel * 0.045));
      dampedSkew += (targetSkew - dampedSkew) * 0.14;

      if (Math.abs(dampedSkew) < 0.01 && Math.abs(targetSkew) < 0.01) {
        if (dampedSkew !== 0) {
          dampedSkew = 0;
          document.documentElement.style.setProperty('--scroll-skew', '0deg');
        }
        return;
      }
      document.documentElement.style.setProperty('--scroll-skew', `${dampedSkew.toFixed(3)}deg`);
    });
  }

  function initKineticHeadings() {
    if (!hasGsap || !hasST || cfg.device.prefersReducedMotion) return;

    const headings = Array.from(
      document.querySelectorAll('.section-title, .page-hero-title')
    ).filter((el) => {
      if (kineticBound.has(el)) return false;
      if (el.closest('.pinned-section') || el.closest('#hero')) return false;
      return true;
    });

    headings.forEach((heading) => {
      kineticBound.add(heading);
      heading.classList.add('is-revealed', 'has-gsap-card-motion');

      window.gsap.set(heading, {
        opacity: 0.15,
        y: 26,
        clipPath: 'inset(0% 0% 100% 0%)',
      });

      window.gsap.to(heading, {
        opacity: 1,
        y: 0,
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.88,
        ease: 'power4.out',
        overwrite: 'auto',
        scrollTrigger: {
          trigger: heading,
          start: 'top 92%',
          toggleActions: 'play none none reverse',
        },
      });
    });
  }

  function initContinuousMediaParallax() {
    if (!hasGsap || !hasST || cfg.device.prefersReducedMotion) return;

    const imgs = Array.from(
      document.querySelectorAll('.project-media .project-img, .browser-body .browser-img, .about-portrait-wrap img, .lab-banner img')
    ).filter((img) => {
      if (kineticBound.has(img)) return false;
      if (img.closest('.pinned-section') || img.closest('#featured') || img.closest('.featured-deck-stage')) return false;
      return true;
    });

    imgs.forEach((img) => {
      kineticBound.add(img);
      const frame = img.closest('.project-media, .browser-body, .about-portrait-wrap, .lab-banner') || img.parentElement;
      if (!frame) return;

      window.gsap.fromTo(
        img,
        { yPercent: -5, scale: 1.07 },
        {
          yPercent: 5,
          scale: 1.07,
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });
  }

  function initPortalKineticLift() {
    if (!hasGsap || !hasST || cfg.device.prefersReducedMotion) return;
    const portal = document.getElementById('next-page-portal');
    if (!portal || kineticBound.has(portal)) return;
    kineticBound.add(portal);
    portal.classList.add('is-revealed', 'has-gsap-card-motion');

    window.gsap.fromTo(
      portal,
      { opacity: 0.35, y: 30, scale: 0.96, filter: 'blur(8px)' },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        ease: 'power2.out',
        scrollTrigger: {
          trigger: portal,
          start: 'top 96%',
          end: 'clamp(top 72%)',
          scrub: 0.5,
        },
      }
    );
  }

  function handleCmsUpdatedForMotion() {
    revealFeaturedCards();
    const featuredEl = document.getElementById('featured');
    if (featuredEl && window.innerWidth <= 768) {
      if (featuredMM && typeof featuredMM.revert === 'function') {
        featuredMM.revert();
        featuredMM = null;
      }
      initFeaturedPinned();
      if (hasST && typeof window.ScrollTrigger.sort === 'function') {
        window.ScrollTrigger.sort();
      }
    }
    initSectionCardScrollAnimations();
    initKineticHeadings();
    initContinuousMediaParallax();
    initPortalKineticLift();
    initInteractiveHoverEffects();
    refresh();
  }

  initFeaturedPinned();
  initPinnedSections();
  initAmbientMotion();
  initScrollVelocityMotion();
  initSectionCardScrollAnimations();
  initKineticHeadings();
  initContinuousMediaParallax();
  initPortalKineticLift();
  if (hasST && typeof window.ScrollTrigger.sort === 'function') {
    window.ScrollTrigger.sort();
  }
  initInteractiveHoverEffects();
  window.addEventListener('ae:cms-updated', handleCmsUpdatedForMotion);

  // Clean up listeners, ticker callback, ScrollTrigger & Lenis on page exit
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (refreshTimer) window.clearTimeout(refreshTimer);
    if (classObserver) classObserver.disconnect();
    window.removeEventListener('ae:cms-updated', handleCmsUpdatedForMotion);
    hoverCleanups.forEach((fn) => fn());
    hoverCleanups.length = 0;
    if (featuredMM && typeof featuredMM.revert === 'function') featuredMM.revert();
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
