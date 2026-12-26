(() => {
  'use strict';

  const body = document.body;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const getScrollY = () => (window.PORTFOLIO_SCROLL ? window.PORTFOLIO_SCROLL.getScrollY() : window.scrollY);
  const getScrollLimit = () =>
    window.PORTFOLIO_SCROLL
      ? window.PORTFOLIO_SCROLL.getLimit()
      : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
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
  const replayBtns = document.querySelectorAll('#replay-intro, [data-replay-intro]');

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
    if (preloaderPhase) preloaderPhase.textContent = 'Loading';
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
          preloaderPhase.textContent = 'Loading';
        } else if (val < 58) {
          preloaderPhase.textContent = 'Architecture';
        } else if (val < 88) {
          preloaderPhase.textContent = 'Security';
        } else {
          preloaderPhase.textContent = 'Ready';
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
      const limit = getScrollLimit();
      if (window.PORTFOLIO_SCROLL) {
        window.PORTFOLIO_SCROLL.scrollTo(limit, { immediate: true });
      } else {
        window.scrollTo(0, limit);
      }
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

  if (replayBtns.length && preloader) {
    replayBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        scrollCharge = 0;
        prevCharge = 0;
        runPreloader();
      });
    });
  }

  document.addEventListener('click', (e) => {
    const link = e.target && e.target.closest ? e.target.closest('a[data-transition-label]') : null;
    if (!link) return;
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
    const apertureBg = document.getElementById('aperture-bg');
    const apertureBgImg = document.getElementById('aperture-bg-img');
    const heroImage = document.getElementById('hero-image');
    const apertureScrim = document.getElementById('aperture-scrim');
    const plateCaption = document.getElementById('plate-caption');
    const heroMobileIdentity = document.getElementById('hero-mobile-identity');
    const chapterTwo = document.getElementById('hero-chapter-two');
    let lastCh2Interactive = null;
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

      const heroRect = heroTrack.getBoundingClientRect();
      const viewH = heroSticky ? heroSticky.offsetHeight : window.innerHeight;
      const inHeroTransition = p >= 0.28 && heroRect.bottom > viewH * 0.82;
      body.classList.toggle('is-hero-transition', inHeroTransition);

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
        apertureFrame.style.backgroundColor = `rgba(6, 7, 10, ${bgAlpha.toFixed(3)})`;
        apertureFrame.style.boxShadow =
          bgAlpha > 0.01
            ? `0 24px 64px -16px rgba(0, 0, 0, ${(bgAlpha * 0.34).toFixed(3)})`
            : 'none';
        apertureFrame.style.borderColor =
          bgAlpha > 0.01
            ? `rgba(17, 17, 19, ${(bgAlpha * 0.14).toFixed(3)})`
            : 'transparent';
        apertureFrame.classList.toggle('is-dark-stage', bgAlpha > 0.45);

        if (apertureBg) {
          apertureBg.style.opacity = bgAlpha.toFixed(3);
        }
        if (apertureBgImg) {
          const bgScale = prefersReducedMotion ? 1 : lerp(1.12, 1.02, expandT);
          apertureBgImg.style.transform = `scale(${bgScale.toFixed(3)})`;
        }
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
        const portraitFade = easeInOutCubic(clamp01((p - 0.08) / 0.28));
        const portraitOp = clamp01(1 - portraitFade);
        const imgScale = isDesktop
          ? lerp(1.0, 1.06, portraitFade)
          : isPhone
            ? lerp(1.08, 1.0, portraitFade)
            : lerp(1.04, 1.06, portraitFade);
        heroImage.style.opacity = portraitOp.toFixed(3);
        heroImage.style.visibility = portraitOp < 0.01 ? 'hidden' : 'visible';
        heroImage.style.transform = `translate3d(0, ${(portraitFade * 24).toFixed(1)}px, 0) scale(${imgScale.toFixed(3)})`;
      }

      if (apertureScrim) {
        apertureScrim.style.opacity = lerp(0, 0.56, clamp01((p - 0.22) / 0.4)).toFixed(3);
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
        if (ch2Interactive !== lastCh2Interactive) {
          lastCh2Interactive = ch2Interactive;
          chapterTwo.querySelectorAll('a.chapter-spec-cell').forEach((link) => {
            link.tabIndex = ch2Interactive ? 0 : -1;
          });
        }
      }

      requestAnimationFrame(tickHero);
    }

    requestAnimationFrame(tickHero);
  }

  /* ========================================================================
     4. WORK PAGE: ANIMATED CATEGORY FILTERS & INTERACTIVE CASE STUDY MODAL
     ======================================================================== */
  const filterBar = document.querySelector('.filter-bar');
  const filterBtns = filterBar ? Array.from(filterBar.querySelectorAll('.filter-btn')) : [];
  let filterIndicator = null;
  let filterTimer = null;

  function positionFilterIndicator(activeBtn) {
    if (!filterBar || !filterIndicator || !activeBtn || !filterBtns.length) return;
    const firstTop = filterBtns[0].offsetTop;
    const lastTop = filterBtns[filterBtns.length - 1].offsetTop;
    const isSingleRow = Math.abs(firstTop - lastTop) <= 4;

    if (!isSingleRow) {
      filterBar.classList.remove('has-indicator');
      return;
    }

    filterBar.classList.add('has-indicator');
    filterIndicator.style.width = `${activeBtn.offsetWidth}px`;
    filterIndicator.style.transform = `translate3d(${activeBtn.offsetLeft}px, 0, 0)`;
  }

  if (filterBar && filterBtns.length) {
    filterIndicator = document.createElement('span');
    filterIndicator.className = 'filter-indicator';
    filterIndicator.setAttribute('aria-hidden', 'true');
    filterBar.prepend(filterIndicator);

    const initialActive = filterBtns.find((b) => b.classList.contains('is-active')) || filterBtns[0];
    requestAnimationFrame(() => positionFilterIndicator(initialActive));
    window.addEventListener('resize', () => {
      const current = filterBtns.find((b) => b.classList.contains('is-active')) || filterBtns[0];
      positionFilterIndicator(current);
    }, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const current = filterBtns.find((b) => b.classList.contains('is-active')) || filterBtns[0];
        positionFilterIndicator(current);
      }).catch(() => {});
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('is-active')) return;
      const filter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      positionFilterIndicator(btn);

      if (filterTimer) {
        clearTimeout(filterTimer);
        filterTimer = null;
      }

      const toHide = [];
      const toShow = [];
      const liveCards = Array.from(document.querySelectorAll('.project-card[data-category]'));

      liveCards.forEach((card) => {
        const match = filter === 'all' || (card.dataset.category || '').includes(filter);
        if (match) {
          toShow.push(card);
        } else if (!card.classList.contains('is-hidden')) {
          toHide.push(card);
        }
      });

      if (prefersReducedMotion) {
        toHide.forEach((card) => {
          card.classList.remove('is-filtering-out', 'is-filter-enter');
          card.classList.add('is-hidden');
        });
        toShow.forEach((card) => {
          card.classList.remove('is-hidden', 'is-filtering-out');
          card.classList.add('is-revealed');
        });
        openVisibleShutters();
        scheduleRevealCheck();
        return;
      }

      toHide.forEach((card) => {
        card.classList.remove('is-filter-enter');
        card.classList.add('is-filtering-out');
      });

      const swapCards = () => {
        toHide.forEach((card) => {
          card.classList.remove('is-filtering-out');
          card.classList.add('is-hidden');
        });

        toShow.forEach((card, idx) => {
          card.classList.remove('is-hidden', 'is-filtering-out', 'is-filter-enter');
          card.classList.add('is-revealed');
          card.querySelectorAll('[data-reveal]').forEach((child) => {
            child.classList.add('is-revealed');
          });
          card.querySelectorAll('.has-media-shutter').forEach((sh) => {
            sh.classList.add('is-shutter-open');
          });
          void card.offsetWidth;
          card.style.animationDelay = `${idx * 55}ms`;
          card.classList.add('is-filter-enter');
          setTimeout(() => {
            card.classList.remove('is-filter-enter');
            card.style.animationDelay = '';
          }, 520 + idx * 55);
        });

        openVisibleShutters();
        scheduleRevealCheck();
      };

      if (toHide.length > 0) {
        filterTimer = setTimeout(swapCards, 170);
      } else {
        swapCards();
      }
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
        if (window.PORTFOLIO_SCROLL) window.PORTFOLIO_SCROLL.stop();
      });
    });

    const closeModal = () => {
      if (!modalBackdrop.classList.contains('is-open')) return;
      modalBackdrop.classList.remove('is-open');
      if (window.PORTFOLIO_SCROLL) window.PORTFOLIO_SCROLL.start();
    };
    if (modalClose) modalClose.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  /* ========================================================================
     5. SECURITY PAGE: INTERACTIVE ADVISORY ACCORDION (Delegated for CMS)
     ======================================================================== */
  document.addEventListener('click', (e) => {
    const trigger = e.target && e.target.closest ? e.target.closest('.advisory-trigger') : null;
    if (!trigger) return;
    const item = trigger.closest('.advisory-item');
    if (!item) return;
    const isOpen = item.classList.toggle('is-open');
    trigger.setAttribute('aria-expanded', String(isOpen));
  });

  /* ========================================================================
     6. CONTACT PAGE: SCOPE PILLS, PGP COPY & LIVE D1 FORM SUBMISSION
     ======================================================================== */
  document.addEventListener('click', (e) => {
    const pill = e.target && e.target.closest ? e.target.closest('.scope-pill') : null;
    if (!pill) return;
    pill.classList.toggle('is-selected');
  });

  const copyPgpBtn = document.getElementById('copy-pgp');
  if (copyPgpBtn) {
    copyPgpBtn.addEventListener('click', () => {
      const codeEl = document.querySelector('.pgp-code');
      const key = (codeEl && codeEl.textContent ? codeEl.textContent.trim() : '') ||
        '8F4C 92B1 D30E 441A 7C12  E09B 55D8 3A11 6F04 9A21';
      if (navigator.clipboard) navigator.clipboard.writeText(key).catch(() => {});
      const prev = copyPgpBtn.textContent;
      copyPgpBtn.textContent = 'Copied';
      setTimeout(() => { copyPgpBtn.textContent = prev; }, 1800);
    });
  }

  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const nameVal = (contactForm.querySelector('[name="name"]')?.value || '').trim();
      const emailVal = (contactForm.querySelector('[name="email"]')?.value || '').trim();
      const messageVal = (contactForm.querySelector('[name="message"]')?.value || '').trim();
      const scopes = Array.from(contactForm.querySelectorAll('.scope-pill.is-selected')).map((el) =>
        el.textContent.trim()
      );
      const okMsg =
        contactForm.dataset.successMessage ||
        'Message received. I will respond within 24 hours.';

      if (submitBtn) submitBtn.disabled = true;
      formStatus.textContent = 'Sending message...';

      try {
        if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
          const res = await fetch('/api/inquiries', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: nameVal, email: emailVal, scopes, message: messageVal }),
          });
          const payload = await res.json().catch(() => null);
          if (!res.ok || !payload?.ok) {
            formStatus.textContent = (payload && payload.error) || 'Could not send message. Please try emailing directly.';
            return;
          }
        }
        formStatus.textContent = okMsg;
        contactForm.reset();
      } catch {
        formStatus.textContent = 'Network unavailable, please email directly.';
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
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
  let openVisibleShutters = () => {};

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

      requestAnimationFrame(() => {
        revealVisibleElements();
        openVisibleShutters();
        if (window.scrollY < window.innerHeight) {
          document.querySelectorAll('.page-hero [data-reveal]:not(.is-revealed)').forEach(revealElement);
        }
      });

      // Safety checks in case layout shifts after fonts/images load
      setTimeout(() => {
        revealVisibleElements();
        openVisibleShutters();
      }, 400);
      setTimeout(() => {
        revealVisibleElements();
        openVisibleShutters();
      }, 1200);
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

    const isAtPageBottom = () => getScrollY() >= getScrollLimit() - 8;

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
    'work.html': { href: 'index.html', label: 'Home' },
    'project.html': { href: 'work.html', label: 'Selected Work' },
    'security.html': { href: 'work.html', label: 'Selected Work' },
    'about.html': { href: 'security.html', label: 'Security Lab' },
    'contact.html': { href: 'about.html', label: 'About' },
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
    bannerTitle.textContent = `Keep scrolling for ${prevPage.label}`;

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

    const isAtPageTop = () => getScrollY() <= 6;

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
    arrowEl.textContent = '';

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
      } else if (window.PORTFOLIO_SCROLL) {
        window.PORTFOLIO_SCROLL.scrollTo(getScrollY() + window.innerHeight * 0.82);
      } else {
        window.scrollBy({
          top: window.innerHeight * 0.82,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }
    });

    function tickScrollIndicator() {
      const scrollY = getScrollY();
      const maxScroll = Math.max(1, getScrollLimit());
      const targetRatio = Math.max(0, Math.min(1, scrollY / maxScroll));

      displayRatio = prefersReducedMotion
        ? targetRatio
        : displayRatio + (targetRatio - displayRatio) * 0.2;

      if (Math.abs(targetRatio - displayRatio) < 0.0005) displayRatio = targetRatio;

      const pct = Math.min(100, Math.round(displayRatio * 100));
      progressCircle.style.strokeDashoffset = (CIRCUMFERENCE * (1 - displayRatio)).toFixed(2);
      pctEl.textContent = `${pct}%`;

      isAtBottom = scrollY >= maxScroll - 14 || pct >= 98;

      if (isAtBottom) {
        labelEl.textContent = 'Next page';
        arrowEl.textContent = '';
      } else if (scrollY < 48 && pct < 12) {
        labelEl.textContent = 'Scroll';
        arrowEl.textContent = '';
      } else {
        labelEl.textContent = 'Keep scrolling';
        arrowEl.textContent = '';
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

  /* ========================================================================
     10. ARCHITECTURAL BODY-SECTION TRANSITIONS & CHOREOGRAPHY
     ======================================================================== */
  (() => {
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    // 10A. 2-Blade Architectural Split-Shutter Media Unveil
    const shutterTargets = Array.from(
      document.querySelectorAll('.project-media, .lab-banner, .about-portrait-wrap, .browser-frame:not(.browser-frame--lightbox)')
    );
    let shutterObserver = null;

    function openShutter(el) {
      if (!el || el.classList.contains('is-shutter-open')) return;
      el.classList.add('is-shutter-open');
      if (shutterObserver) shutterObserver.unobserve(el);
    }

    openVisibleShutters = () => {
      if (prefersReducedMotion || !shutterTargets.length) return;
      const viewH = window.innerHeight || document.documentElement.clientHeight || 800;
      shutterTargets.forEach((el) => {
        if (el.classList.contains('is-shutter-open') || el.closest('.is-hidden')) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        if (rect.top <= viewH - 24) {
          openShutter(el);
        }
      });
    };

    if (!prefersReducedMotion && shutterTargets.length) {
      shutterTargets.forEach((el) => {
        if (el.classList.contains('has-media-shutter')) return;
        el.classList.add('has-media-shutter');

        const isVertical =
          el.classList.contains('lab-banner') ||
          el.classList.contains('project-media--ui') ||
          el.classList.contains('browser-frame');

        const shutter = document.createElement('div');
        shutter.className = isVertical ? 'media-shutter media-shutter--vertical' : 'media-shutter';
        shutter.setAttribute('aria-hidden', 'true');

        const bladeA = document.createElement('span');
        bladeA.className = 'media-shutter-blade media-shutter-blade--a';
        const bladeB = document.createElement('span');
        bladeB.className = 'media-shutter-blade media-shutter-blade--b';

        shutter.appendChild(bladeA);
        shutter.appendChild(bladeB);
        el.appendChild(shutter);
      });

      if ('IntersectionObserver' in window) {
        shutterObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              openShutter(entry.target);
            });
          },
          { threshold: 0.08 }
        );
        shutterTargets.forEach((el) => shutterObserver.observe(el));
      }
    }

    // 10B. Scroll-Scrubbed Section Stage, Progress Rails, Media Parallax & TOC Sync
    const bodySections = Array.from(document.querySelectorAll('main .section-pad'));
    const railContainers = Array.from(document.querySelectorAll('.pipeline-grid, .timeline, .arch-diagram'));
    const parallaxMedia = Array.from(
      document.querySelectorAll('.project-media:not(.project-media--ui), .lab-banner, .about-portrait-wrap')
    );
    const tocInner = document.querySelector('.report-toc-inner');
    const tocLinks = Array.from(document.querySelectorAll('.report-toc-link'));
    const tocTargets = tocLinks
      .map((link) => {
        const href = link.getAttribute('href') || '';
        const target = href.startsWith('#') ? document.querySelector(href) : null;
        return target ? { link, target } : null;
      })
      .filter(Boolean);

    let lastActiveTocLink = null;
    let motionDirty = true;
    let motionRaf = null;

    function updateTocActive() {
      if (!tocTargets.length) return;
      let activeItem = tocTargets[0];
      for (let i = 0; i < tocTargets.length; i++) {
        if (tocTargets[i].target.getBoundingClientRect().top <= 160) {
          activeItem = tocTargets[i];
        }
      }
      tocTargets.forEach(({ link }) => {
        link.classList.toggle('is-active', link === activeItem.link);
      });

      if (activeItem.link !== lastActiveTocLink) {
        lastActiveTocLink = activeItem.link;
        if (tocInner && tocInner.scrollWidth > tocInner.clientWidth) {
          const targetLeft =
            activeItem.link.offsetLeft -
            (tocInner.clientWidth - activeItem.link.offsetWidth) / 2;
          tocInner.scrollTo({
            left: Math.max(0, targetLeft),
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        }
      }
    }

    function updateBodyMotion() {
      motionRaf = null;
      if (!motionDirty) return;
      motionDirty = false;

      const viewH = window.innerHeight || document.documentElement.clientHeight || 800;
      const isParallaxViewport = window.innerWidth > 768;

      if (!prefersReducedMotion) {
        openVisibleShutters();

        bodySections.forEach((sec) => {
          const rect = sec.getBoundingClientRect();
          const span = Math.max(160, Math.min(viewH * 0.62, 460));
          const raw = rect.top < viewH * 0.25 ? 1 : clamp01((viewH - rect.top) / span);
          const eased = easeOutCubic(raw);
          sec.style.setProperty('--sec-p', eased.toFixed(4));
          sec.classList.toggle('is-sec-settled', eased >= 0.995);
        });

        railContainers.forEach((rail) => {
          const rect = rail.getBoundingClientRect();
          const railP = clamp01((viewH * 0.78 - rect.top) / Math.max(180, rect.height * 0.78));
          rail.style.setProperty('--rail-p', railP.toFixed(4));

          const steps = Array.from(rail.querySelectorAll('.pipeline-step, .timeline-item, .arch-node'));
          if (steps.length) {
            steps.forEach((step, idx) => {
              const threshold = steps.length === 1 ? 0.12 : (idx / steps.length) * 0.85;
              step.classList.toggle('is-step-lit', railP >= threshold + 0.04);
            });
          }
        });

        if (isParallaxViewport) {
          parallaxMedia.forEach((media) => {
            const rect = media.getBoundingClientRect();
            if (rect.bottom < 0 || rect.top > viewH) return;
            const center = rect.top + rect.height / 2;
            const norm = Math.max(-1, Math.min(1, (center - viewH / 2) / (viewH / 2)));
            media.style.setProperty('--media-py', `${(norm * 12).toFixed(2)}px`);
          });
        } else {
          parallaxMedia.forEach((media) => {
            media.style.setProperty('--media-py', '0px');
          });
        }
      }

      updateTocActive();
    }

    function markMotionDirty() {
      motionDirty = true;
      if (motionRaf === null) {
        motionRaf = requestAnimationFrame(updateBodyMotion);
      }
    }

    window.addEventListener('scroll', markMotionDirty, { passive: true });
    window.addEventListener('resize', markMotionDirty, { passive: true });
    window.addEventListener('load', markMotionDirty);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(markMotionDirty).catch(() => {});
    }
    window.addEventListener('ae:cms-updated', () => {
      motionDirty = true;
      markMotionDirty();
      scheduleRevealCheck();
      openVisibleShutters();
    });
    markMotionDirty();

    // 10C. Desktop Neutral Monochrome Cursor Surface Sheen
    if (!prefersReducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const sheenCards = document.querySelectorAll(
        '.project-card, .cap-panel, .pipeline-step, .spec-card, .contact-panel, .next-page-portal'
      );
      sheenCards.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
          card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
        }, { passive: true });
      });
    }
  })();

  handlePageArrival();

  document.querySelectorAll('[data-back-to-top]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.PORTFOLIO_SCROLL && typeof window.PORTFOLIO_SCROLL.scrollTo === 'function') {
        window.PORTFOLIO_SCROLL.scrollTo(0, { duration: 1.0 });
      } else {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // Highlight and scroll smoothly to direct project hash targets (e.g. work.html#project-oja)
  let hashLandingHandled = false;
  function handleProjectHashLanding() {
    if (hashLandingHandled) return;
    const rawHash = window.location.hash || '';
    if (!rawHash.startsWith('#project-')) return;
    const target = document.getElementById(rawHash.slice(1));
    if (!target) return;
    hashLandingHandled = true;
    target.classList.add('is-revealed');
    target.classList.add('is-hash-target');
    if (window.PORTFOLIO_SCROLL && typeof window.PORTFOLIO_SCROLL.scrollTo === 'function') {
      window.PORTFOLIO_SCROLL.scrollTo(target, { offset: -96, duration: 0.75 });
    } else {
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
    setTimeout(() => target.classList.remove('is-hash-target'), 2200);
  }
  if (window.location.hash && window.location.hash.startsWith('#project-')) {
    setTimeout(handleProjectHashLanding, 240);
    window.addEventListener('ae:cms-updated', () => {
      hashLandingHandled = false;
      setTimeout(handleProjectHashLanding, 120);
    });
  }

  // Trigger card hover effects on scroll across both desktop and mobile screens
  function initScrollTriggeredHoverCards() {
    const targets = document.querySelectorAll(
      '#capabilities .cap-panel:first-child, #featured .project-card--liger'
    );
    if (!targets.length) return;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-scroll-active'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-scroll-active', entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );
    targets.forEach((el) => {
      if (el.dataset.scrollHoverBound === '1') return;
      el.dataset.scrollHoverBound = '1';
      observer.observe(el);
    });
  }
  initScrollTriggeredHoverCards();
  window.addEventListener('ae:cms-updated', initScrollTriggeredHoverCards);

  // 3D liquid water droplet hover effect that stretches/extends across to the next nav item
  function initNavWaterDroplet() {
    const navLinks = document.querySelector('.site-nav .nav-links');
    if (!navLinks || navLinks.dataset.dropletReady === '1') return;
    const items = Array.from(navLinks.querySelectorAll('.nav-item'));
    if (!items.length) return;

    navLinks.dataset.dropletReady = '1';
    navLinks.classList.add('has-nav-droplet');

    const droplet = document.createElement('span');
    droplet.className = 'nav-droplet';
    droplet.setAttribute('aria-hidden', 'true');
    navLinks.prepend(droplet);

    let activeItem = navLinks.querySelector('.nav-item.is-active') || items[0];
    let currentLeft = 0;
    let currentWidth = 0;
    let hoveredItem = null;
    let snapTimer = null;

    function getMetrics(item) {
      const parentRect = navLinks.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      return {
        left: itemRect.left - parentRect.left - 3,
        width: itemRect.width + 6,
      };
    }

    function applyBounds(left, width) {
      currentLeft = left;
      currentWidth = width;
      droplet.style.left = `${left.toFixed(1)}px`;
      droplet.style.width = `${width.toFixed(1)}px`;
    }

    function settleOn(item, animateStretch, extendDir) {
      if (!item) return;
      if (snapTimer) {
        window.clearTimeout(snapTimer);
        snapTimer = null;
      }

      const target = getMetrics(item);
      if (target.width <= 0) return;

      const idx = items.indexOf(item);
      const hasNext = idx >= 0 && idx < items.length - 1;
      const hasPrev = idx > 0;
      const extraPull = !prefersReducedMotion && extendDir === 'right' && hasNext
        ? 12
        : !prefersReducedMotion && extendDir === 'left' && hasPrev
          ? 12
          : 0;

      const finalLeft = extendDir === 'left' && extraPull ? target.left - extraPull : target.left;
      const finalWidth = target.width + extraPull;

      droplet.classList.remove('is-extending-right', 'is-extending-left');
      if (extraPull && extendDir === 'right') droplet.classList.add('is-extending-right');
      if (extraPull && extendDir === 'left') droplet.classList.add('is-extending-left');

      if (!animateStretch || prefersReducedMotion || currentWidth <= 0) {
        droplet.classList.remove('is-stretching');
        applyBounds(finalLeft, finalWidth);
        droplet.classList.add('is-visible');
        return;
      }

      // Phase 1: Reluctantly stretch across the gap like real water surface tension
      const bridgeLeft = Math.min(currentLeft, finalLeft);
      const bridgeRight = Math.max(currentLeft + currentWidth, finalLeft + finalWidth);
      const bridgeWidth = bridgeRight - bridgeLeft;

      droplet.classList.add('is-stretching', 'is-visible');
      applyBounds(bridgeLeft, bridgeWidth);

      // Phase 2: Viscous surface tension slowly pulls the tail onto the hovered item
      snapTimer = window.setTimeout(() => {
        droplet.classList.remove('is-stretching');
        applyBounds(finalLeft, finalWidth);
      }, 290);
    }

    items.forEach((item, idx) => {
      const onEnter = () => {
        const prevIdx = hoveredItem ? items.indexOf(hoveredItem) : items.indexOf(activeItem);
        const dir = idx < items.length - 1 ? 'right' : idx < prevIdx ? 'left' : 'none';
        hoveredItem = item;
        settleOn(item, true, dir);
      };

      item.addEventListener('mouseenter', onEnter);
      item.addEventListener('focus', onEnter);

      item.addEventListener('pointermove', (e) => {
        if (prefersReducedMotion || hoveredItem !== item) return;
        const rect = item.getBoundingClientRect();
        if (!rect.width) return;
        const ratio = (e.clientX - rect.left) / rect.width;
        const base = getMetrics(item);
        const hasNext = idx < items.length - 1;
        const hasPrev = idx > 0;

        if (ratio > 0.52 && hasNext) {
          const pull = Math.round(((ratio - 0.52) / 0.48) * 20) + 6;
          droplet.classList.remove('is-stretching', 'is-extending-left');
          droplet.classList.add('is-extending-right');
          applyBounds(base.left, base.width + pull);
        } else if (ratio < 0.42 && hasPrev) {
          const pull = Math.round(((0.42 - ratio) / 0.42) * 18) + 4;
          droplet.classList.remove('is-stretching', 'is-extending-right');
          droplet.classList.add('is-extending-left');
          applyBounds(base.left - pull, base.width + pull);
        } else {
          droplet.classList.remove('is-stretching', 'is-extending-left', 'is-extending-right');
          applyBounds(base.left, base.width);
        }
      }, { passive: true });
    });

    navLinks.addEventListener('mouseleave', () => {
      hoveredItem = null;
      activeItem = navLinks.querySelector('.nav-item.is-active') || items[0];
      settleOn(activeItem, true, 'none');
    });

    const syncInitial = () => {
      activeItem = navLinks.querySelector('.nav-item.is-active') || items[0];
      settleOn(hoveredItem || activeItem, false, 'none');
    };

    requestAnimationFrame(syncInitial);
    window.addEventListener('resize', syncInitial, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncInitial).catch(() => {});
    }
  }
  initNavWaterDroplet();

  // Vertical typing entrance animation for the desktop hero right-margin caption rail
  function initPlateCaptionTyping() {
    const caption = document.getElementById('plate-caption');
    if (!caption || caption.dataset.typingInit === '1') return;
    const spans = Array.from(caption.querySelectorAll('span'));
    if (spans.length < 2) return;

    caption.dataset.typingInit = '1';

    if (prefersReducedMotion || window.innerWidth <= 900) {
      caption.classList.add('is-divider-ready');
      return;
    }

    const firstText = (spans[0].textContent || '').trim();
    const secondText = (spans[1].textContent || '').trim();
    spans[0].textContent = '';
    spans[1].textContent = '';

    const caret = document.createElement('span');
    caret.className = 'plate-typing-caret';
    caret.setAttribute('aria-hidden', 'true');

    function typeSpan(targetSpan, text, speed, onDone) {
      let i = 0;
      targetSpan.textContent = '';
      targetSpan.appendChild(caret);

      function step() {
        i += 1;
        targetSpan.textContent = text.slice(0, i);
        targetSpan.appendChild(caret);
        if (i < text.length) {
          window.setTimeout(step, speed);
        } else if (onDone) {
          onDone();
        }
      }
      window.setTimeout(step, speed);
    }

    function runSequence() {
      typeSpan(spans[0], firstText, 44, () => {
        caption.classList.add('is-divider-ready');
        window.setTimeout(() => {
          typeSpan(spans[1], secondText, 40, () => {
            window.setTimeout(() => {
              if (caret.parentNode) caret.parentNode.removeChild(caret);
            }, 900);
          });
        }, 220);
      });
    }

    function startWhenReady() {
      if (document.body.classList.contains('is-ready')) {
        window.setTimeout(runSequence, 520);
        return;
      }
      const obs = new MutationObserver(() => {
        if (document.body.classList.contains('is-ready')) {
          obs.disconnect();
          window.setTimeout(runSequence, 520);
        }
      });
      obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }

    startWhenReady();
  }
  initPlateCaptionTyping();
})();
