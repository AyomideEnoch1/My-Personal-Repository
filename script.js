(() => {
  'use strict';

  const body = document.body;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TRANSITION_KEY = 'ae_portfolio_transition_label';
  const TRANSITION_DIR_KEY = 'ae_portfolio_transition_dir';

  if (!prefersReducedMotion) {
    document.documentElement.classList.add('js-reveal');
  }

  const safeStorage = {
    get(key) {
      try { return sessionStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
      try { sessionStorage.setItem(key, value); } catch {}
    },
    remove(key) {
      try { sessionStorage.removeItem(key); } catch {}
    },
  };

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  /* ========================================================================
     1. MULTI-PAGE CURTAIN TRANSITION ENGINE
     ======================================================================== */
  const pageTransition = document.getElementById('page-transition');
  const transitionLabel = document.getElementById('transition-label');
  const transitionKicker = document.getElementById('transition-kicker');
  const preloader = document.getElementById('preloader');
  const preloaderCounter = document.getElementById('preloader-counter');
  const preloaderBar = document.getElementById('preloader-bar');
  const preloaderPhase = document.getElementById('preloader-phase');
  const preloaderSkip = document.getElementById('preloader-skip');
  const preloaderTeleRows = preloader ? Array.from(preloader.querySelectorAll('.preloader-tele-row')) : [];
  const replayBtn = document.getElementById('replay-intro');

  let isTransitioning = false;
  let scrollGateReady = false;
  let scrollCharge = 0;
  let prevCharge = 0;
  let preloaderRaf = null;
  let preloaderTimers = [];

  function clearPreloaderSchedule() {
    if (preloaderRaf !== null) {
      cancelAnimationFrame(preloaderRaf);
      preloaderRaf = null;
    }
    preloaderTimers.forEach((id) => clearTimeout(id));
    preloaderTimers = [];
  }

  function openPreloader() {
    clearPreloaderSchedule();
    if (!preloader || preloader.classList.contains('is-opening')) return;

    preloader.classList.add('is-opening');
    body.classList.remove('is-loading');
    body.classList.add('is-ready');
    startScrollReveals();

    preloaderTimers.push(
      setTimeout(() => {
        preloader.classList.add('is-done');
        preloader.style.display = 'none';
      }, 980)
    );
  }

  function runPreloader() {
    clearPreloaderSchedule();

    if (!preloader || prefersReducedMotion) {
      if (preloader) preloader.style.display = 'none';
      body.classList.remove('is-loading');
      body.classList.add('is-ready');
      startScrollReveals();
      return;
    }

    window.scrollTo(0, 0);
    body.classList.add('is-loading');
    body.classList.remove('is-ready');
    preloader.style.display = 'block';
    preloader.classList.remove('is-active', 'is-complete', 'is-opening', 'is-done');

    if (preloaderCounter) preloaderCounter.textContent = '00';
    if (preloaderBar) preloaderBar.style.width = '0%';
    if (preloaderPhase) preloaderPhase.textContent = '01 // INITIALIZING SYSTEM';
    preloaderTeleRows.forEach((row) => row.classList.remove('is-lit'));

    void preloader.offsetWidth;
    preloader.classList.add('is-active');

    const duration = 1650;
    const start = performance.now();

    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const val = Math.round(eased * 100);

      if (preloaderCounter) preloaderCounter.textContent = String(val).padStart(2, '0');
      if (preloaderBar) preloaderBar.style.width = `${val}%`;

      if (preloaderPhase) {
        if (val < 25) {
          preloaderPhase.textContent = '01 // INITIALIZING SYSTEM';
        } else if (val < 58) {
          preloaderPhase.textContent = '02 // WEB ARCHITECTURE';
        } else if (val < 88) {
          preloaderPhase.textContent = '03 // APPLICATION SECURITY';
        } else {
          preloaderPhase.textContent = '04 // READY TO ENTER';
        }
      }

      preloaderTeleRows.forEach((row) => {
        const threshold = Number(row.dataset.teleThreshold) || 0;
        if (val >= threshold) {
          row.classList.add('is-lit');
        }
      });

      if (t < 1) {
        preloaderRaf = requestAnimationFrame(tick);
      } else {
        preloaderRaf = null;
        if (preloaderCounter) preloaderCounter.textContent = '100';
        if (preloaderBar) preloaderBar.style.width = '100%';
        preloader.classList.add('is-complete');
        preloaderTimers.push(setTimeout(openPreloader, 220));
      }
    }

    preloaderRaf = requestAnimationFrame(tick);
  }

  if (preloaderSkip) {
    preloaderSkip.addEventListener('click', openPreloader);
  }

  if (preloader) {
    window.addEventListener('keydown', (e) => {
      if (
        e.key === 'Escape' &&
        preloader.style.display !== 'none' &&
        !preloader.classList.contains('is-done') &&
        !preloader.classList.contains('is-opening')
      ) {
        openPreloader();
      }
    });
  }

  function navigateWithCurtain(href, label, direction = 'down') {
    if (isTransitioning || !href) return;

    const dir = direction === 'up' ? 'up' : 'down';
    safeStorage.set(TRANSITION_DIR_KEY, dir);

    if (prefersReducedMotion || !pageTransition) {
      window.location.href = href;
      return;
    }

    isTransitioning = true;
    const nextLabel = label || 'LOADING';
    const rootEl = document.documentElement;

    if (transitionKicker) transitionKicker.textContent = dir === 'up' ? 'RETURNING TO' : 'NAVIGATING TO';
    if (transitionLabel) transitionLabel.textContent = nextLabel;
    rootEl.classList.remove('is-entering-page', 'is-arriving', 'is-arriving-up', 'is-dir-up');
    rootEl.classList.toggle('is-dir-up', dir === 'up');
    rootEl.classList.add('is-leaving-page');

    pageTransition.classList.remove('is-leaving', 'is-covered', 'is-entering');
    pageTransition.classList.add('is-reset');
    pageTransition.classList.toggle('is-dir-up', dir === 'up');
    void pageTransition.offsetWidth;
    pageTransition.classList.remove('is-reset');
    void pageTransition.offsetWidth;
    pageTransition.classList.add('is-entering');

    safeStorage.set(TRANSITION_KEY, nextLabel);

    setTimeout(() => {
      window.location.href = href;
    }, 660);
  }

  function handlePageArrival() {
    const incomingDir = safeStorage.get(TRANSITION_DIR_KEY) || 'down';
    safeStorage.remove(TRANSITION_DIR_KEY);

    const scrollToBottom = () => {
      window.scrollTo(0, Math.max(0, document.documentElement.scrollHeight - window.innerHeight));
    };

    if (incomingDir === 'up') {
      scrollToBottom();
    } else {
      window.scrollTo(0, 0);
    }

    scrollGateReady = false;
    setTimeout(() => {
      scrollGateReady = true;
    }, 950);

    const incomingLabel = safeStorage.get(TRANSITION_KEY);
    if (incomingLabel && pageTransition && !prefersReducedMotion) {
      safeStorage.remove(TRANSITION_KEY);
      clearPreloaderSchedule();
      if (preloader) preloader.style.display = 'none';
      if (transitionKicker) transitionKicker.textContent = incomingDir === 'up' ? 'RETURNING TO' : 'NAVIGATING TO';
      if (transitionLabel) transitionLabel.textContent = incomingLabel;

      pageTransition.classList.toggle('is-dir-up', incomingDir === 'up');
      pageTransition.classList.add('is-covered');
      body.classList.remove('is-loading');
      body.classList.add('is-ready');

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (incomingDir === 'up') {
            scrollToBottom();
          }
          document.documentElement.classList.remove('is-arriving', 'is-arriving-up', 'is-leaving-page', 'is-dir-up');

          setTimeout(() => {
            document.documentElement.classList.add('is-entering-page');
            pageTransition.classList.remove('is-covered');
            pageTransition.classList.add('is-leaving');
            setTimeout(startScrollReveals, 100);

            setTimeout(() => {
              pageTransition.classList.remove('is-leaving', 'is-dir-up');
              document.documentElement.classList.remove('is-entering-page');
            }, 780);
          }, 90);
        });
      });
      return;
    }

    document.documentElement.classList.remove('is-arriving', 'is-arriving-up', 'is-leaving-page', 'is-entering-page', 'is-dir-up');

    if (preloader) {
      runPreloader();
    } else {
      body.classList.remove('is-loading');
      requestAnimationFrame(() => {
        if (incomingDir === 'up') scrollToBottom();
        body.classList.add('is-ready');
        startScrollReveals();
      });
    }
  }

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      isTransitioning = false;
      scrollCharge = 0;
      prevCharge = 0;
      body.classList.remove('is-drawer-open');
      document.documentElement.classList.remove('is-arriving', 'is-arriving-up', 'is-leaving-page', 'is-entering-page', 'is-dir-up');
      if (pageTransition) {
        pageTransition.classList.remove(
          'is-entering',
          'is-covered',
          'is-leaving',
          'is-dir-up',
          'is-reset'
        );
      }
      scrollGateReady = false;
      setTimeout(() => {
        scrollGateReady = true;
      }, 950);
      if (!preloader || preloader.style.display === 'none' || preloader.classList.contains('is-done')) {
        body.classList.remove('is-loading');
        body.classList.add('is-ready');
      }
      startScrollReveals();
    }
  });

  if (replayBtn && preloader) {
    replayBtn.addEventListener('click', () => {
      scrollCharge = 0;
      prevCharge = 0;
      runPreloader();
    });
  }

  document.querySelectorAll('a[data-transition-label]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('mailto:') || href.startsWith('http')) return;

      if (href.startsWith('#')) {
        const targetEl = document.querySelector(href);
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }

      const activeFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
      if (href.toLowerCase() === activeFile && !window.location.search) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        return;
      }

      if (isTransitioning || prefersReducedMotion || !pageTransition) return;

      e.preventDefault();
      navigateWithCurtain(href, link.dataset.transitionLabel);
    });
  });

  /* ========================================================================
     2. MOBILE NAVIGATION DRAWER
     ======================================================================== */
  const burger = document.getElementById('nav-burger');
  const drawer = document.getElementById('mobile-drawer');
  if (burger && drawer) {
    const closeDrawer = () => {
      drawer.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      body.classList.remove('is-drawer-open');
    };

    burger.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
      body.classList.toggle('is-drawer-open', open);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  /* ========================================================================
     3. ASYMMETRIC MAGAZINE HERO SCROLL CHOREOGRAPHY
     ======================================================================== */
  const heroTrack = document.getElementById('hero');
  if (heroTrack) {
    const heroSticky = heroTrack.querySelector('.hero-sticky');
    const heroRightCol = heroTrack.querySelector('.hero-right-col');
    const heroLeftCol = document.getElementById('hero-left-col');
    const apertureFrame = document.getElementById('aperture-frame');
    const heroImage = document.getElementById('hero-image');
    const apertureScrim = document.getElementById('aperture-scrim');
    const plateCaption = document.getElementById('plate-caption');
    const heroMobileIdentity = document.getElementById('hero-mobile-identity');
    const chapterTwo = document.getElementById('hero-chapter-two');
    const chapterLinks = chapterTwo
      ? Array.from(chapterTwo.querySelectorAll('a.chapter-spec-cell'))
      : [];
    const progressFill = document.getElementById('hero-progress-fill');

    let smoothProgress = 0;

    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    function computeScrollTarget() {
      const rect = heroTrack.getBoundingClientRect();
      const viewH = heroSticky ? heroSticky.offsetHeight : window.innerHeight;
      const scrollable = heroTrack.offsetHeight - viewH;
      return scrollable <= 0 ? 0 : clamp01(-rect.top / scrollable);
    }

    function tickHero() {
      const targetProgress = computeScrollTarget();
      smoothProgress = prefersReducedMotion
        ? targetProgress
        : smoothProgress + (targetProgress - smoothProgress) * 0.12;
      if (Math.abs(targetProgress - smoothProgress) < 0.001) {
        smoothProgress = targetProgress;
      }

      const p = smoothProgress;
      if (progressFill) progressFill.style.width = `${(p * 100).toFixed(2)}%`;

      const isDesktop = window.innerWidth > 1024;
      const isPhone = window.innerWidth <= 580;
      const expandT = easeInOutCubic(clamp01(p / 0.54));

      if (apertureFrame && heroSticky && heroRightCol) {
        const colRect = heroRightCol.getBoundingClientRect();
        const stickyRect = heroSticky.getBoundingClientRect();
        const topOffset = colRect.top - stickyRect.top;
        const rightOffset = stickyRect.right - colRect.right;

        let startTop = 0;
        let startRight = 0;
        let startW = colRect.width;
        let startH = colRect.height;
        let startR = 18;

        const cs = getComputedStyle(heroRightCol);
        const padT = parseFloat(cs.paddingTop) || 0;

        if (isDesktop) {
          startTop = padT;
          startH = Math.max(140, colRect.height - padT);
        } else {
          const padL = parseFloat(cs.paddingLeft) || 0;
          const padR = parseFloat(cs.paddingRight) || 0;
          const padB = parseFloat(cs.paddingBottom) || 0;

          startTop = padT;
          startRight = padR;
          startW = Math.max(100, colRect.width - padL - padR);
          startH = Math.max(140, colRect.height - padT - padB);
          startR = isPhone ? 24 : 28;
        }

        const currentTop = lerp(startTop, -topOffset, expandT);
        const currentRight = lerp(startRight, -rightOffset, expandT);
        const currentW = lerp(startW, stickyRect.width, expandT);
        const currentH = lerp(startH, stickyRect.height, expandT);
        const currentRadius = lerp(startR, 0, expandT);

        const bgAlpha = easeInOutCubic(clamp01(p / 0.24));

        apertureFrame.style.position = 'absolute';
        apertureFrame.style.left = 'auto';
        apertureFrame.style.top = `${currentTop.toFixed(1)}px`;
        apertureFrame.style.right = `${currentRight.toFixed(1)}px`;
        apertureFrame.style.width = `${currentW.toFixed(1)}px`;
        apertureFrame.style.height = `${currentH.toFixed(1)}px`;
        apertureFrame.style.borderRadius = `${currentRadius.toFixed(1)}px`;
        apertureFrame.style.backgroundColor = `rgba(0, 0, 0, ${bgAlpha.toFixed(3)})`;
        apertureFrame.style.boxShadow =
          bgAlpha > 0.01
            ? `0 24px 64px -16px rgba(0, 0, 0, ${(bgAlpha * 0.34).toFixed(3)})`
            : 'none';
        apertureFrame.style.borderColor =
          bgAlpha > 0.01
            ? `rgba(17, 17, 19, ${(bgAlpha * 0.14).toFixed(3)})`
            : 'transparent';
        apertureFrame.classList.toggle('is-dark-stage', bgAlpha > 0.45);
      }

      if (heroLeftCol && body.classList.contains('is-ready')) {
        const leftOp = clamp01(1 - expandT * 1.55);
        heroLeftCol.style.transform = isDesktop
          ? `translate3d(${(expandT * -72).toFixed(1)}px, 0, 0)`
          : `translate3d(0, ${(expandT * 48).toFixed(1)}px, 0)`;
        heroLeftCol.style.opacity = leftOp.toFixed(3);
        heroLeftCol.style.pointerEvents = leftOp < 0.15 ? 'none' : '';
      }

      if (plateCaption) {
        plateCaption.style.opacity = clamp01(1 - expandT * 2.2).toFixed(3);
      }

      if (heroMobileIdentity) {
        heroMobileIdentity.style.opacity = clamp01(1 - expandT * 2.2).toFixed(3);
        heroMobileIdentity.style.transform = `translate3d(0, ${(expandT * 18).toFixed(1)}px, 0)`;
      }

      if (heroImage && body.classList.contains('is-ready')) {
        const imgScale = isDesktop
          ? lerp(1.0, 1.08, p)
          : isPhone
            ? lerp(1.08, 1.0, p)
            : lerp(1.04, 1.08, p);
        heroImage.style.transform = `scale(${imgScale.toFixed(3)})`;
      }

      if (apertureScrim) {
        apertureScrim.style.opacity = lerp(0, 0.72, clamp01((p - 0.22) / 0.4)).toFixed(3);
      }

      if (chapterTwo) {
        const ch2In = easeInOutCubic(clamp01((p - 0.46) / 0.28));
        const ch2Out = clamp01((p - 0.88) / 0.12);
        const ch2Opacity = ch2In * (1 - ch2Out * 0.45);
        const ch2Y = lerp(48, 0, ch2In) - ch2Out * 24;
        const ch2Interactive = ch2Opacity >= 0.35;
        chapterTwo.style.opacity = ch2Opacity.toFixed(3);
        chapterTwo.style.transform = `translate3d(0, ${ch2Y.toFixed(1)}px, 0)`;
        chapterTwo.classList.toggle('is-interactive', ch2Interactive);
        chapterTwo.setAttribute('aria-hidden', ch2Opacity < 0.1 ? 'true' : 'false');
        chapterLinks.forEach((link) => {
          link.tabIndex = ch2Interactive ? 0 : -1;
        });
      }

      requestAnimationFrame(tickHero);
    }

    requestAnimationFrame(tickHero);
  }

  /* ========================================================================
     4. WORK PAGE: CATEGORY FILTERS & INTERACTIVE CASE STUDY MODAL
     ======================================================================== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const filterableCards = document.querySelectorAll('.project-card[data-category]');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      filterableCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category.includes(filter);
        card.classList.toggle('is-hidden', !match);
      });
      scheduleRevealCheck();
    });
  });

  const modalBackdrop = document.getElementById('case-modal');
  if (modalBackdrop) {
    const modalTitle = document.getElementById('modal-title');
    const modalCategory = document.getElementById('modal-category');
    const modalSummary = document.getElementById('modal-summary');
    const modalArch = document.getElementById('modal-arch');
    const modalSec = document.getElementById('modal-sec');
    const modalClose = document.getElementById('modal-close');

    document.querySelectorAll('[data-open-case]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        modalTitle.textContent = trigger.dataset.title || '';
        modalCategory.textContent = trigger.dataset.cat || '';
        modalSummary.textContent = trigger.dataset.summary || '';
        modalArch.textContent = trigger.dataset.arch || '';
        modalSec.textContent = trigger.dataset.sec || '';
        modalBackdrop.classList.add('is-open');
      });
    });

    const closeModal = () => modalBackdrop.classList.remove('is-open');
    if (modalClose) modalClose.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  /* ========================================================================
     5. SECURITY PAGE: INTERACTIVE ADVISORY ACCORDION
     ======================================================================== */
  document.querySelectorAll('.advisory-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.advisory-item');
      if (!item) return;
      const isOpen = item.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });

  /* ========================================================================
     6. CONTACT PAGE: SCOPE PILLS, PGP COPY & FORM FEEDBACK
     ======================================================================== */
  document.querySelectorAll('.scope-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      pill.classList.toggle('is-selected');
    });
  });

  const copyPgpBtn = document.getElementById('copy-pgp');
  if (copyPgpBtn) {
    copyPgpBtn.addEventListener('click', () => {
      const key = '8F4C 92B1 D30E 441A 7C12  E09B 55D8 3A11 6F04 9A21';
      if (navigator.clipboard) navigator.clipboard.writeText(key).catch(() => {});
      const prev = copyPgpBtn.textContent;
      copyPgpBtn.textContent = 'COPIED ✓';
      setTimeout(() => { copyPgpBtn.textContent = prev; }, 1800);
    });
  }

  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formStatus.textContent = 'TRANSMISSION VERIFIED — MESSAGE QUEUED. I WILL RESPOND WITHIN 24 HOURS.';
      contactForm.reset();
    });
  }

  /* ========================================================================
     7. PRECISION CURSOR & SCROLL REVEALS
     ======================================================================== */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  let cursorX = window.innerWidth / 2;
  let cursorY = window.innerHeight / 2;
  let ringX = cursorX;
  let ringY = cursorY;

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && cursorDot && cursorRing) {
      body.classList.add('cursor-visible');
      cursorX = e.clientX;
      cursorY = e.clientY;
      cursorDot.style.left = `${cursorX}px`;
      cursorDot.style.top = `${cursorY}px`;
    }
  });

  function tickCursor() {
    if (cursorRing) {
      ringX += (cursorX - ringX) * 0.16;
      ringY += (cursorY - ringY) * 0.16;
      cursorRing.style.left = `${ringX.toFixed(1)}px`;
      cursorRing.style.top = `${ringY.toFixed(1)}px`;
    }
    requestAnimationFrame(tickCursor);
  }
  requestAnimationFrame(tickCursor);

  document.querySelectorAll('a, button, .project-card, .advisory-trigger, .next-page-portal').forEach((el) => {
    el.addEventListener('mouseenter', () => body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => body.classList.remove('cursor-hover'));
  });

  let revealsStarted = false;
  let revealObserver = null;
  let revealCheckScheduled = false;

  function revealElement(el) {
    if (!el || el.classList.contains('is-revealed')) return;
    const delay = Number(el.dataset.delay) || 0;
    if (delay > 0) {
      el.style.transitionDelay = `${delay}ms`;
    }
    el.classList.add('is-revealed');
    if (revealObserver) revealObserver.unobserve(el);

    setTimeout(() => {
      el.style.transitionDelay = '';
    }, delay + 820);
  }

  function revealVisibleElements() {
    const pending = document.querySelectorAll('[data-reveal]:not(.is-revealed)');
    if (!pending.length) return;

    const viewH = window.innerHeight || document.documentElement.clientHeight || 800;
    pending.forEach((el) => {
      if (el.closest('.is-hidden')) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      if (rect.top <= viewH - 8) {
        revealElement(el);
      }
    });
  }

  function scheduleRevealCheck() {
    if (revealCheckScheduled) return;
    revealCheckScheduled = true;
    requestAnimationFrame(() => {
      revealCheckScheduled = false;
      revealVisibleElements();
    });
  }

  function startScrollReveals() {
    const revealEls = document.querySelectorAll('[data-reveal]');
    if (prefersReducedMotion) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    if (!revealsStarted) {
      revealsStarted = true;

      if ('IntersectionObserver' in window) {
        revealObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              revealElement(entry.target);
            });
          },
          { threshold: 0, rootMargin: '0px 0px -8px 0px' }
        );

        revealEls.forEach((el) => {
          if (!el.classList.contains('is-revealed')) {
            revealObserver.observe(el);
          }
        });
      }

      window.addEventListener('scroll', scheduleRevealCheck, { passive: true });
      window.addEventListener('resize', scheduleRevealCheck, { passive: true });
      window.addEventListener('load', scheduleRevealCheck);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(scheduleRevealCheck).catch(() => {});
      }
    }

    // Defer by one frame so initial .js-reveal hidden state renders before transitioning
    requestAnimationFrame(() => {
      revealVisibleElements();
      if (window.scrollY < window.innerHeight) {
        document.querySelectorAll('.page-hero [data-reveal]:not(.is-revealed)').forEach(revealElement);
      }
    });

    // Safety checks in case layout shifts after fonts/images load
    setTimeout(revealVisibleElements, 400);
    setTimeout(revealVisibleElements, 1200);
  }

  const metricVals = document.querySelectorAll('.metric-val');
  if (metricVals.length > 0 && !prefersReducedMotion) {
    const metricObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          metricObserver.unobserve(el);

          const target = Number(el.dataset.countTarget);
          const textNode = el.firstChild;
          if (!Number.isFinite(target) || !textNode || textNode.nodeType !== Node.TEXT_NODE) return;

          const duration = 1050;
          const start = performance.now();

          function tickCount(now) {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 4);
            textNode.nodeValue = String(Math.round(target * eased));

            if (t < 1) {
              requestAnimationFrame(tickCount);
            } else {
              textNode.nodeValue = String(target);
            }
          }

          requestAnimationFrame(tickCount);
        });
      },
      { threshold: 0.35 }
    );

    metricVals.forEach((el) => {
      const textNode = el.firstChild;
      if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return;
      const match = textNode.nodeValue.match(/\d+/);
      if (!match) return;
      el.dataset.countTarget = match[0];
      textNode.nodeValue = '0';
      metricObserver.observe(el);
    });
  }

  /* ========================================================================
     8. BIDIRECTIONAL OVERSCROLL TRANSITIONS (BOTTOM -> NEXT / TOP -> PREVIOUS)
     ======================================================================== */
  const THRESHOLD = 420;
  const isBlocked = () =>
    isTransitioning ||
    !scrollGateReady ||
    !body.classList.contains('is-ready') ||
    Boolean(document.querySelector('.modal-backdrop.is-open, .mobile-drawer.is-open'));

  const nextPortal = document.getElementById('next-page-portal');
  const nextBarFill = document.getElementById('next-page-bar-fill');
  const nextPct = document.getElementById('next-page-pct');

  if (nextPortal) {
    const nextHref = nextPortal.getAttribute('href');
    const nextLabel = nextPortal.dataset.transitionLabel || 'NEXT PAGE';
    let displayCharge = 0;
    let lastPushTime = 0;
    let lastTouchY = null;

    const isAtPageBottom = () =>
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;

    function pushCharge(amount) {
      if (isBlocked() || !isAtPageBottom()) return;

      scrollCharge = Math.min(THRESHOLD, Math.max(0, scrollCharge + amount));
      lastPushTime = performance.now();

      if (scrollCharge >= THRESHOLD) {
        if (nextBarFill) nextBarFill.style.width = '100%';
        if (nextPct) nextPct.textContent = '100%';
        navigateWithCurtain(nextHref, nextLabel, 'down');
      }
    }

    window.addEventListener(
      'wheel',
      (e) => {
        const ta = e.target && e.target.closest ? e.target.closest('textarea') : null;
        if (ta && ta.scrollHeight > ta.clientHeight && ta.scrollTop + ta.clientHeight < ta.scrollHeight - 2) {
          return;
        }
        if (e.deltaY > 0 && isAtPageBottom()) {
          pushCharge(Math.min(e.deltaY, 120));
        } else if (e.deltaY < 0) {
          scrollCharge = Math.max(0, scrollCharge + e.deltaY * 1.6);
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches && e.touches.length) {
          lastTouchY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'touchmove',
      (e) => {
        if (lastTouchY === null || !e.touches || !e.touches.length) return;
        const curY = e.touches[0].clientY;
        const dy = lastTouchY - curY;
        lastTouchY = curY;
        if (dy > 0 && isAtPageBottom()) {
          pushCharge(dy * 2.4);
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'touchend',
      () => {
        lastTouchY = null;
      },
      { passive: true }
    );

    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (isAtPageBottom() && (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ')) {
        pushCharge(145);
      }
    });

    function tickPortalCharge() {
      if (!isTransitioning) {
        if (!isAtPageBottom() || performance.now() - lastPushTime > 480) {
          scrollCharge = Math.max(0, scrollCharge - 18);
        }
      }

      displayCharge += (scrollCharge - displayCharge) * 0.22;
      if (displayCharge < 0.3 && scrollCharge === 0) displayCharge = 0;

      const ratio = displayCharge / THRESHOLD;
      const pct = Math.min(100, Math.round(ratio * 100));

      if (nextBarFill) nextBarFill.style.width = `${(ratio * 100).toFixed(1)}%`;
      if (nextPct) nextPct.textContent = `${String(pct).padStart(2, '0')}%`;
      nextPortal.classList.toggle('is-charging', displayCharge > 8);

      requestAnimationFrame(tickPortalCharge);
    }

    requestAnimationFrame(tickPortalCharge);
  }

  /* Top-of-page overscroll -> Previous page */
  const PREV_PAGE_MAP = {
    'work.html': { href: 'index.html', label: '00 // HOME' },
    'project.html': { href: 'work.html', label: '01 // SELECTED WORK' },
    'security.html': { href: 'work.html', label: '01 // SELECTED WORK' },
    'about.html': { href: 'security.html', label: '02 // SECURITY LAB' },
    'contact.html': { href: 'about.html', label: '03 // ABOUT' },
  };
  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const prevPage = PREV_PAGE_MAP[currentFile] || null;

  if (prevPage) {
    const prevBanner = document.createElement('button');
    prevBanner.type = 'button';
    prevBanner.className = 'prev-page-banner';
    prevBanner.setAttribute('aria-label', `Return to ${prevPage.label}`);

    const bannerRow = document.createElement('div');
    bannerRow.className = 'prev-page-banner-row';

    const bannerTitle = document.createElement('span');
    bannerTitle.textContent = `↑ KEEP SCROLLING · ${prevPage.label}`;

    const bannerPct = document.createElement('span');
    bannerPct.className = 'prev-page-banner-pct';
    bannerPct.textContent = '00%';

    bannerRow.appendChild(bannerTitle);
    bannerRow.appendChild(bannerPct);

    const bannerBar = document.createElement('div');
    bannerBar.className = 'prev-page-banner-bar';
    const bannerFill = document.createElement('div');
    bannerFill.className = 'prev-page-banner-fill';
    bannerBar.appendChild(bannerFill);

    prevBanner.appendChild(bannerRow);
    prevBanner.appendChild(bannerFill.parentElement);
    document.body.appendChild(prevBanner);

    prevBanner.addEventListener('mouseenter', () => body.classList.add('cursor-hover'));
    prevBanner.addEventListener('mouseleave', () => body.classList.remove('cursor-hover'));
    prevBanner.addEventListener('click', () => {
      navigateWithCurtain(prevPage.href, prevPage.label, 'up');
    });

    let displayPrevCharge = 0;
    let lastPrevPushTime = 0;
    let lastPrevTouchY = null;

    const isAtPageTop = () => window.scrollY <= 6;

    function pushPrevCharge(amount) {
      if (isBlocked() || !isAtPageTop()) return;

      prevCharge = Math.min(THRESHOLD, Math.max(0, prevCharge + amount));
      lastPrevPushTime = performance.now();

      if (prevCharge >= THRESHOLD) {
        bannerFill.style.width = '100%';
        bannerPct.textContent = '100%';
        navigateWithCurtain(prevPage.href, prevPage.label, 'up');
      }
    }

    window.addEventListener(
      'wheel',
      (e) => {
        const ta = e.target && e.target.closest ? e.target.closest('textarea') : null;
        if (ta && ta.scrollTop > 2) {
          return;
        }
        if (e.deltaY < 0 && isAtPageTop()) {
          pushPrevCharge(Math.min(-e.deltaY, 120));
        } else if (e.deltaY > 0) {
          prevCharge = Math.max(0, prevCharge - e.deltaY * 1.6);
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches && e.touches.length) {
          lastPrevTouchY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'touchmove',
      (e) => {
        if (lastPrevTouchY === null || !e.touches || !e.touches.length) return;
        const curY = e.touches[0].clientY;
        const dy = curY - lastPrevTouchY;
        lastPrevTouchY = curY;
        if (dy > 0 && isAtPageTop()) {
          pushPrevCharge(dy * 2.4);
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'touchend',
      () => {
        lastPrevTouchY = null;
      },
      { passive: true }
    );

    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (isAtPageTop() && (e.key === 'ArrowUp' || e.key === 'PageUp')) {
        pushPrevCharge(145);
      }
    });

    function tickPrevBanner() {
      if (!isTransitioning) {
        if (!isAtPageTop() || performance.now() - lastPrevPushTime > 480) {
          prevCharge = Math.max(0, prevCharge - 18);
        }
      }

      displayPrevCharge += (prevCharge - displayPrevCharge) * 0.22;
      if (displayPrevCharge < 0.3 && prevCharge === 0) displayPrevCharge = 0;

      const ratio = displayPrevCharge / THRESHOLD;
      const pct = Math.min(100, Math.round(ratio * 100));

      bannerFill.style.width = `${(ratio * 100).toFixed(1)}%`;
      bannerPct.textContent = `${String(pct).padStart(2, '0')}%`;
      prevBanner.classList.toggle(
        'is-visible',
        displayPrevCharge > 6 || (isTransitioning && prevCharge >= THRESHOLD)
      );

      requestAnimationFrame(tickPrevBanner);
    }

    requestAnimationFrame(tickPrevBanner);
  }

  /* ========================================================================
     9. LEFT-SIDE CIRCULAR SCROLL INDICATOR
     ======================================================================== */
  (() => {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const RADIUS = 23;
    const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
    const guideSections = Array.from(document.querySelectorAll('[data-guide-label]'));

    const indicator = document.createElement('button');
    indicator.type = 'button';
    indicator.className = 'scroll-indicator';
    indicator.setAttribute('aria-label', 'Scroll progress indicator');

    const ring = document.createElement('span');
    ring.className = 'scroll-indicator-ring';

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'scroll-indicator-svg');
    svg.setAttribute('viewBox', '0 0 56 56');
    svg.setAttribute('aria-hidden', 'true');

    const trackCircle = document.createElementNS(SVG_NS, 'circle');
    trackCircle.setAttribute('class', 'scroll-indicator-track');
    trackCircle.setAttribute('cx', '28');
    trackCircle.setAttribute('cy', '28');
    trackCircle.setAttribute('r', String(RADIUS));

    const progressCircle = document.createElementNS(SVG_NS, 'circle');
    progressCircle.setAttribute('class', 'scroll-indicator-progress');
    progressCircle.setAttribute('cx', '28');
    progressCircle.setAttribute('cy', '28');
    progressCircle.setAttribute('r', String(RADIUS));
    progressCircle.style.strokeDasharray = CIRCUMFERENCE.toFixed(2);
    progressCircle.style.strokeDashoffset = CIRCUMFERENCE.toFixed(2);

    svg.appendChild(trackCircle);
    svg.appendChild(progressCircle);

    const pctEl = document.createElement('span');
    pctEl.className = 'scroll-indicator-pct';
    pctEl.textContent = '0%';

    ring.appendChild(svg);
    ring.appendChild(pctEl);

    const textWrap = document.createElement('span');
    textWrap.className = 'scroll-indicator-text';

    const labelEl = document.createElement('span');
    labelEl.className = 'scroll-indicator-label';
    labelEl.textContent = 'Scroll';

    const arrowEl = document.createElement('span');
    arrowEl.className = 'scroll-indicator-arrow';
    arrowEl.setAttribute('aria-hidden', 'true');
    arrowEl.textContent = '↓';

    textWrap.appendChild(labelEl);
    textWrap.appendChild(arrowEl);

    indicator.appendChild(ring);
    indicator.appendChild(textWrap);
    document.body.appendChild(indicator);

    indicator.addEventListener('mouseenter', () => body.classList.add('cursor-hover'));
    indicator.addEventListener('mouseleave', () => body.classList.remove('cursor-hover'));

    let displayRatio = 0;
    let isAtBottom = false;

    indicator.addEventListener('click', () => {
      if (isAtBottom && nextPortal) {
        navigateWithCurtain(
          nextPortal.getAttribute('href'),
          nextPortal.dataset.transitionLabel || 'NEXT PAGE'
        );
        return;
      }

      const nextSection = guideSections.find(
        (sec) => sec.getBoundingClientRect().top > 48
      );
      if (nextSection) {
        nextSection.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      } else {
        window.scrollBy({
          top: window.innerHeight * 0.82,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    });

    function tickScrollIndicator() {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const targetRatio = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      displayRatio = prefersReducedMotion
        ? targetRatio
        : displayRatio + (targetRatio - displayRatio) * 0.2;

      if (Math.abs(targetRatio - displayRatio) < 0.0005) displayRatio = targetRatio;

      const pct = Math.min(100, Math.round(displayRatio * 100));
      progressCircle.style.strokeDashoffset = (CIRCUMFERENCE * (1 - displayRatio)).toFixed(2);
      pctEl.textContent = `${pct}%`;

      isAtBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 14 ||
        pct >= 98;

      if (isAtBottom) {
        labelEl.textContent = 'Next page';
        arrowEl.textContent = '→';
      } else if (window.scrollY < 48 && pct < 12) {
        labelEl.textContent = 'Scroll';
        arrowEl.textContent = '↓';
      } else {
        labelEl.textContent = 'Keep scrolling';
        arrowEl.textContent = '↓';
      }

      indicator.classList.toggle('is-at-bottom', isAtBottom);

      const indRect = indicator.getBoundingClientRect();
      const darkSurfaces = document.querySelectorAll('#aperture-frame.is-dark-stage, .lab-banner');
      let onDark = false;
      darkSurfaces.forEach((surface) => {
        const r = surface.getBoundingClientRect();
        if (
          r.left < indRect.right &&
          r.right > indRect.left &&
          r.top < indRect.bottom &&
          r.bottom > indRect.top
        ) {
          onDark = true;
        }
      });
      indicator.classList.toggle('is-on-dark', onDark);

      requestAnimationFrame(tickScrollIndicator);
    }

    requestAnimationFrame(tickScrollIndicator);
  })();

  handlePageArrival();
})();
