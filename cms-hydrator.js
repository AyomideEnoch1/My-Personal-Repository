/* ==========================================================================
   Ayomide Enoch Portfolio CMS - Universal Live Frontend Hydrator
   Connects every page, section, tag, badge, and card to Cloudflare D1 CMS
   Zero innerHTML calls - strictly XSS-safe DOM APIs
   ========================================================================== */
(() => {
  'use strict';

  const CACHE_KEY = 'ae_cms_cache_v2';
  const DRAFT_KEY = 'ae_cms_draft';
  const defaults = window.PORTFOLIO_CMS_DEFAULTS;
  if (!defaults) return;

  const params = new URLSearchParams(window.location.search);
  const isPreview = params.get('cms_preview') === '1';

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function isPlainObject(v) {
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  }

  function deepMerge(base, over) {
    if (Array.isArray(base)) {
      return Array.isArray(over) ? clone(over) : clone(base);
    }
    if (!isPlainObject(base)) {
      return over === undefined ? base : over;
    }
    const out = {};
    Object.keys(base).forEach((k) => {
      out[k] = over && Object.prototype.hasOwnProperty.call(over, k)
        ? deepMerge(base[k], over[k])
        : clone(base[k]);
    });
    if (isPlainObject(over)) {
      Object.keys(over).forEach((k) => {
        if (!Object.prototype.hasOwnProperty.call(out, k)) {
          out[k] = clone(over[k]);
        }
      });
    }
    return out;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function safeHref(url, fallback) {
    const raw = String(url || '').trim();
    if (!raw) return fallback || '#';
    if (
      raw.startsWith('http://') ||
      raw.startsWith('https://') ||
      raw.startsWith('mailto:') ||
      raw.startsWith('#') ||
      raw.startsWith('/') ||
      /^[a-zA-Z0-9._-]+(\.html)?(\?.*)?(#.*)?$/.test(raw)
    ) {
      return raw;
    }
    return fallback || '#';
  }

  function setText(selector, text, root = document) {
    const node = root.querySelector(selector);
    if (node && text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function setAccentHeading(node, before, accent, after, accentClass = 'text-accent') {
    if (!node) return;
    node.textContent = '';
    if (before) node.appendChild(document.createTextNode(before));
    if (accent) node.appendChild(el('span', accentClass, accent));
    if (after) node.appendChild(document.createTextNode(after));
  }

  function setSplitTitle(node, main, muted) {
    if (!node) return;
    node.textContent = '';
    if (main) node.appendChild(document.createTextNode(main));
    node.appendChild(document.createElement('br'));
    if (muted) node.appendChild(el('span', 'text-muted', muted));
  }

  function detectPage() {
    const file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file === '' || file === 'index' || file === 'index.html') return 'home';
    if (file === 'work' || file === 'work.html') return 'work';
    if (file === 'security' || file === 'security.html') return 'security';
    if (file === 'about' || file === 'about.html') return 'about';
    if (file === 'contact' || file === 'contact.html') return 'contact';
    if (file === 'project' || file === 'project.html') return 'project';
    return 'other';
  }

  function buildProjectCard(proj, idx, isWorkPage) {
    // Alternating asymmetric bento grid: 7+5, 5+7, 7+5, 5+7...
    const rowMod = idx % 4;
    const isWide = rowMod === 0 || rowMod === 3;
    const colClass = isWide ? 'project-card--wide' : 'project-card--narrow';
    const card = el('article', `project-card ${colClass}`);
    card.setAttribute('data-category', proj.category || 'web');
    card.setAttribute('data-reveal', 'scale');
    card.setAttribute('data-delay', idx % 2 === 1 ? '110' : '0');
    card.classList.add('is-revealed');

    const media = el('div', proj.isUiMedia ? 'project-media project-media--ui' : 'project-media');
    const mediaLink = el('a', 'project-media-link');
    mediaLink.setAttribute('href', `project.html?id=${encodeURIComponent(proj.id)}`);
    mediaLink.setAttribute('data-transition-label', proj.transitionLabel || (proj.shortTitle || proj.id));
    mediaLink.setAttribute('aria-label', `Preview ${proj.cardTitle || proj.title}`);

    if (proj.cardImage) {
      const img = document.createElement('img');
      img.src = proj.cardImage;
      img.alt = proj.cardImageAlt || proj.cardTitle || proj.title || 'Project Preview';
      img.className = 'project-img';
      if (proj.id === 'vanguard') {
        img.style.objectPosition = 'center 20%';
      }
      mediaLink.appendChild(img);
    } else {
      const plate = el('div', 'prism-plate');
      plate.setAttribute('aria-hidden', 'true');
      plate.appendChild(el('div', 'prism-plate-grid'));
      plate.appendChild(el('div', 'prism-rings'));
      mediaLink.appendChild(plate);
    }
    media.appendChild(mediaLink);
    card.appendChild(media);

    const body = el('div', 'project-body');
    const metaRow = el('div', 'project-meta-row');
    metaRow.setAttribute('data-reveal', 'up-sm');
    metaRow.classList.add('is-revealed');
    const kicker = el('span', 'project-kicker', proj.cardKicker || proj.kicker || '');
    metaRow.appendChild(kicker);
    if (proj.plateTag) {
      metaRow.appendChild(el('span', 'project-scope-label', proj.plateTag));
    }
    body.appendChild(metaRow);

    const titleEl = el(isWorkPage ? 'h2' : 'h3', 'project-title', proj.cardTitle || proj.title || '');
    titleEl.setAttribute('data-reveal', 'up-sm');
    titleEl.classList.add('is-revealed');
    if (isWorkPage) {
      body.appendChild(titleEl);
    } else {
      const titleRow = el('div', 'project-title-row');
      titleRow.appendChild(titleEl);
      body.appendChild(titleRow);
    }

    const desc = el('p', 'project-desc', proj.cardDesc || proj.tagline || '');
    desc.setAttribute('data-reveal', 'up-sm');
    desc.classList.add('is-revealed');
    body.appendChild(desc);

    const footer = el('div', 'project-footer');
    footer.setAttribute('data-reveal', 'up-sm');
    footer.classList.add('is-revealed');

    const tagsWrap = el('div', 'project-tags');
    (Array.isArray(proj.tags) ? proj.tags : []).forEach((t) => {
      tagsWrap.appendChild(el('span', 'tech-tag', t));
    });
    footer.appendChild(tagsWrap);

    const reportLink = el('a', 'btn btn-outline', isWorkPage ? 'View Full Report' : 'View Report');
    reportLink.setAttribute('href', `project.html?id=${encodeURIComponent(proj.id)}`);
    reportLink.setAttribute('data-transition-label', proj.transitionLabel || (proj.shortTitle || proj.id));

    if (proj.liveUrl) {
      const actions = el('div', 'project-actions');
      const liveLink = el('a', 'btn btn-primary', 'Live Site');
      liveLink.setAttribute('href', safeHref(proj.liveUrl, '#'));
      liveLink.setAttribute('target', '_blank');
      liveLink.setAttribute('rel', 'noopener noreferrer');
      liveLink.setAttribute('aria-label', `Visit ${proj.shortTitle || proj.title} live website (opens in a new tab)`);
      actions.appendChild(liveLink);
      actions.appendChild(reportLink);
      footer.appendChild(actions);
    } else {
      footer.appendChild(reportLink);
    }

    body.appendChild(footer);
    card.appendChild(body);
    return card;
  }

  function hydrateGlobal(g) {
    if (!g) return;
    const wm = document.querySelector('.nav-wordmark');
    if (wm) {
      wm.textContent = '';
      wm.appendChild(document.createTextNode(g.wordmark || 'ayomide'));
      wm.appendChild(el('span', '', g.wordmarkAccent || '.'));
    }
    setText('.nav-subbrand', g.subbrand);

    const cta = document.querySelector('.nav-cta');
    if (cta) {
      cta.textContent = g.ctaLabel || "Let's Talk";
      cta.setAttribute('href', safeHref(g.ctaHref, 'contact.html'));
    }

    if (Array.isArray(g.nav)) {
      const desktopLinks = document.querySelectorAll('.nav-links .nav-item');
      desktopLinks.forEach((a, i) => {
        const item = g.nav[i];
        if (!item) return;
        a.textContent = item.label || a.textContent;
        a.setAttribute('href', safeHref(item.href, a.getAttribute('href')));
        if (item.transitionLabel) a.dataset.transitionLabel = item.transitionLabel;
      });
      const mobileLinks = document.querySelectorAll('.mobile-drawer a');
      mobileLinks.forEach((a, i) => {
        const item = g.nav[i];
        if (!item) return;
        a.textContent = item.drawerLabel || item.label || a.textContent;
        a.setAttribute('href', safeHref(item.href, a.getAttribute('href')));
        if (item.transitionLabel) a.dataset.transitionLabel = item.transitionLabel;
      });
      g.nav.forEach((item) => {
        if (!item || !item.key) return;
        const dockLink = document.querySelector(`.bottom-dock .dock-item[data-nav-key="${item.key}"]`);
        if (!dockLink) return;
        dockLink.setAttribute('href', safeHref(item.href, dockLink.getAttribute('href')));
        if (item.transitionLabel) dockLink.dataset.transitionLabel = item.transitionLabel;
        const lbl = item.label || item.drawerLabel;
        if (lbl) {
          dockLink.setAttribute('data-dock-label', lbl);
          dockLink.setAttribute('aria-label', lbl);
        }
      });
    }

    const footerSpan = document.querySelector('.footer-bottom > span');
    if (footerSpan && g.footerText) footerSpan.textContent = g.footerText;

    const pre = g.preloader;
    if (pre && document.getElementById('preloader')) {
      setText('.preloader-id-name', pre.idName);
      setText('.preloader-id-sub', pre.idSub);
      setText('.preloader-word--left', pre.wordLeft);
      setText('.preloader-word--right', pre.wordRight);
      const preImg = document.getElementById('preloader-aperture-img');
      if (preImg && pre.portraitSrc) preImg.setAttribute('src', pre.portraitSrc);
      const tagline = document.getElementById('preloader-tagline');
      if (tagline) {
        tagline.textContent = '';
        tagline.appendChild(el('span', '', pre.taglineLeft || ''));
        const sep = el('span', 'preloader-tagline-sep', '×');
        sep.setAttribute('aria-hidden', 'true');
        tagline.appendChild(sep);
        tagline.appendChild(el('span', '', pre.taglineRight || ''));
      }
      if (Array.isArray(pre.telemetry)) {
        const rows = document.querySelectorAll('.preloader-tele-row');
        rows.forEach((row, i) => {
          const t = pre.telemetry[i];
          if (!t) return;
          setText('.preloader-tele-key', t.key, row);
          setText('.preloader-tele-val', t.val, row);
          row.dataset.teleThreshold = String(Number(t.threshold) || 0);
        });
      }
    }
  }

  function hydrateNextChapter(nc) {
    const portal = document.getElementById('next-page-portal');
    if (!portal || !nc) return;
    portal.setAttribute('href', safeHref(nc.href, portal.getAttribute('href')));
    if (nc.transitionLabel) portal.dataset.transitionLabel = nc.transitionLabel;
    setText('.next-page-kicker', nc.kicker, portal);
    setText('.next-page-title', nc.title, portal);
  }

  function hydrateCapPanels(container, panels) {
    if (!container || !Array.isArray(panels)) return;
    container.textContent = '';
    panels.forEach((panel, idx) => {
      const card = el('div', panel.porcelain ? 'cap-panel cap-panel--porcelain' : 'cap-panel');
      card.setAttribute('data-reveal', idx % 2 === 0 ? 'left' : 'right');
      card.classList.add('is-revealed');

      const header = el('div', 'cap-header');
      header.appendChild(el('span', 'cap-index', panel.index || ''));
      card.appendChild(header);

      if (panel.title) card.appendChild(el('h3', 'project-title', panel.title));

      const ul = el('ul', 'cap-list');
      (Array.isArray(panel.rows) ? panel.rows : []).forEach((r) => {
        const li = el('li');
        li.setAttribute('data-reveal', 'up-sm');
        li.classList.add('is-revealed');
        li.appendChild(el('span', '', r.label || ''));
        li.appendChild(el('span', '', r.value || ''));
        ul.appendChild(li);
      });
      card.appendChild(ul);
      container.appendChild(card);
    });
  }

  function hydrateHome(data) {
    const h = data.home;
    if (!h) return;

    if (h.hero) {
      setText('.hero-eyebrow', h.hero.eyebrow);
      const h1 = document.querySelector('.hero-display-title');
      if (h1) {
        h1.textContent = '';
        h1.appendChild(document.createTextNode(h.hero.titleStart || 'Building '));
        h1.appendChild(el('span', 'text-muted', h.hero.titleMuted || 'resilient'));
        h1.appendChild(document.createElement('br'));
        h1.appendChild(document.createTextNode(h.hero.titleEnd || 'web systems'));
        h1.appendChild(el('span', 'text-accent', h.hero.titleDot || '.'));
      }
      setText('.hero-lead', h.hero.lead);

      const ctaBtns = document.querySelectorAll('.hero-cta-row .btn');
      if (ctaBtns[0]) {
        ctaBtns[0].textContent = h.hero.primaryCtaLabel || ctaBtns[0].textContent;
        ctaBtns[0].setAttribute('href', safeHref(h.hero.primaryCtaHref, 'work.html'));
      }
      if (ctaBtns[1]) {
        ctaBtns[1].textContent = h.hero.secondaryCtaLabel || ctaBtns[1].textContent;
        ctaBtns[1].setAttribute('href', safeHref(h.hero.secondaryCtaHref, 'security.html'));
      }

      const heroImg = document.getElementById('hero-image');
      if (heroImg && h.hero.portraitSrc) {
        heroImg.setAttribute('src', h.hero.portraitSrc);
        if (h.hero.portraitAlt) heroImg.setAttribute('alt', h.hero.portraitAlt);
      }
      const apertureBgImg = document.getElementById('aperture-bg-img');
      if (apertureBgImg && h.hero.transitionBgSrc) {
        apertureBgImg.setAttribute('src', h.hero.transitionBgSrc);
      }
      setText('.hero-mobile-pill', h.hero.mobilePill);
      setText('.hero-mobile-name', h.hero.mobileName);

      const capSpans = document.querySelectorAll('#plate-caption span');
      if (capSpans[0] && h.hero.plateCaptionLeft) capSpans[0].textContent = h.hero.plateCaptionLeft;
      if (capSpans[1] && h.hero.plateCaptionRight) capSpans[1].textContent = h.hero.plateCaptionRight;

      const discItems = document.querySelectorAll('.hero-disc-item');
      if (Array.isArray(h.hero.disciplines)) {
        discItems.forEach((item, i) => {
          const d = h.hero.disciplines[i];
          if (!d) return;
          setText('.hero-disc-label', d.label, item);
          setText('.hero-disc-val', d.value, item);
        });
      }
    }

    if (h.chapterTwo) {
      setText('.chapter-kicker', h.chapterTwo.kicker);
      const stmt = document.querySelector('.chapter-statement');
      if (stmt) {
        setAccentHeading(stmt, h.chapterTwo.before, h.chapterTwo.accent, h.chapterTwo.after);
      }
      const chSpecs = document.querySelector('.chapter-specs');
      if (chSpecs && Array.isArray(h.chapterTwo.links)) {
        chSpecs.textContent = '';
        const svgNS = 'http://www.w3.org/2000/svg';
        h.chapterTwo.links.forEach((lnk, idx) => {
          const variant = idx === 0 ? 'chapter-spec-cell--primary' : 'chapter-spec-cell--glass';
          const a = el('a', `chapter-spec-cell ${variant}`);
          a.setAttribute('href', safeHref(lnk.href, 'work.html'));
          if (lnk.transitionLabel) a.dataset.transitionLabel = lnk.transitionLabel;
          a.tabIndex = -1;

          const cleanLabel = String(lnk.label || '').replace(/\s*↗\s*$/, '').trim();
          a.appendChild(el('span', 'chapter-spec-label', cleanLabel));

          const iconWrap = el('span', 'chapter-spec-icon');
          iconWrap.setAttribute('aria-hidden', 'true');
          const svg = document.createElementNS(svgNS, 'svg');
          svg.setAttribute('viewBox', '0 0 16 16');
          svg.setAttribute('width', '14');
          svg.setAttribute('height', '14');
          svg.setAttribute('fill', 'none');
          svg.setAttribute('stroke', 'currentColor');
          svg.setAttribute('stroke-width', '1.8');
          svg.setAttribute('stroke-linecap', 'round');
          svg.setAttribute('stroke-linejoin', 'round');
          const path = document.createElementNS(svgNS, 'path');
          path.setAttribute('d', 'M4.5 11.5L11.5 4.5M6 4.5h5.5V10');
          svg.appendChild(path);
          iconWrap.appendChild(svg);
          a.appendChild(iconWrap);

          chSpecs.appendChild(a);
        });
      }
    }

    if (Array.isArray(h.marquee) && h.marquee.length) {
      document.querySelectorAll('.marquee-track .marquee-item').forEach((track) => {
        track.textContent = '';
        h.marquee.forEach((word) => {
          track.appendChild(el('span', '', word));
        });
      });
    }

    if (h.featured) {
      const featSec = document.getElementById('featured');
      if (featSec) {
        setText('.section-kicker', h.featured.kicker, featSec);
        setSplitTitle(featSec.querySelector('.section-title'), h.featured.titleMain, h.featured.titleMuted);
        const featBtn = featSec.querySelector('.section-header-row > a.btn');
        if (featBtn) {
          featBtn.textContent = h.featured.ctaLabel || featBtn.textContent;
          featBtn.setAttribute('href', safeHref(h.featured.ctaHref, 'work.html'));
        }
        const grid = featSec.querySelector('.work-grid');
        if (grid && Array.isArray(data.projects)) {
          const featuredProjects = data.projects.filter((p) => p.visible !== false && p.featured);
          grid.textContent = '';
          featuredProjects.forEach((proj, idx) => {
            grid.appendChild(buildProjectCard(proj, idx, false));
          });
        }
      }
    }

    if (h.capabilities) {
      const capSec = document.getElementById('capabilities');
      if (capSec) {
        setText('.section-kicker', h.capabilities.kicker, capSec);
        setSplitTitle(capSec.querySelector('.section-title'), h.capabilities.titleMain, h.capabilities.titleMuted);
        setText('.section-sub', h.capabilities.sub, capSec);
        hydrateCapPanels(capSec.querySelector('.cap-grid'), h.capabilities.panels);
      }
    }

    if (Array.isArray(h.metrics)) {
      const strip = document.querySelector('#metrics .metrics-strip');
      if (strip) {
        strip.textContent = '';
        h.metrics.forEach((m, idx) => {
          const item = el('div', 'metric-item');
          item.setAttribute('data-reveal', 'up');
          item.setAttribute('data-delay', String(idx * 80));
          item.classList.add('is-revealed');
          const val = el('div', 'metric-val');
          val.appendChild(document.createTextNode(String(m.value ?? '0')));
          val.appendChild(el('span', '', String(m.suffix ?? '')));
          item.appendChild(val);
          item.appendChild(el('div', 'metric-label', m.label || ''));
          strip.appendChild(item);
        });
      }
    }

    hydrateNextChapter(h.nextChapter);
  }

  function hydrateWork(data) {
    const w = data.work;
    if (!w) return;
    const heroSec = document.getElementById('work-overview');
    if (heroSec && w.hero) {
      setText('.page-hero-grid > div > .section-kicker', w.hero.kicker, heroSec);
      const h1 = heroSec.querySelector('.page-hero-title');
      if (h1) setAccentHeading(h1, w.hero.titleBefore, w.hero.titleAccent, w.hero.titleAfter);
      setText('.page-hero-meta .section-kicker', w.hero.metaKicker, heroSec);
      setText('.page-hero-meta .project-desc', w.hero.metaDesc, heroSec);
    }

    const visibleProjects = (Array.isArray(data.projects) ? data.projects : []).filter(
      (p) => p.visible !== false
    );

    if (w.filters) {
      const countStr = String(visibleProjects.length).padStart(2, '0');
      const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
      if (allBtn) allBtn.textContent = `${w.filters.allLabel || 'All Projects'} (${countStr})`;
      const webBtn = document.querySelector('.filter-btn[data-filter="web"]');
      if (webBtn) webBtn.textContent = w.filters.webLabel || 'Web Engineering';
      const secBtn = document.querySelector('.filter-btn[data-filter="sec"]');
      if (secBtn) secBtn.textContent = w.filters.secLabel || 'Cybersecurity';
    }

    const grid = document.querySelector('#projects .work-grid');
    if (grid) {
      grid.textContent = '';
      visibleProjects.forEach((proj, idx) => {
        grid.appendChild(buildProjectCard(proj, idx, true));
      });
    }

    hydrateNextChapter(w.nextChapter);
  }

  function hydrateSecurity(data) {
    const s = data.security;
    if (!s) return;

    const heroSec = document.getElementById('security-overview');
    if (heroSec && s.hero) {
      setText('.page-hero-grid > div > .section-kicker', s.hero.kicker, heroSec);
      const h1 = heroSec.querySelector('.page-hero-title');
      if (h1) setAccentHeading(h1, s.hero.titleBefore, s.hero.titleAccent, s.hero.titleAfter);
      setText('.page-hero-meta .section-kicker', s.hero.metaKicker, heroSec);
      setText('.page-hero-meta .project-desc', s.hero.metaDesc, heroSec);
    }

    const banner = document.querySelector('.lab-banner');
    if (banner && s.banner) {
      const bImg = banner.querySelector('img');
      if (bImg && s.banner.image) {
        bImg.setAttribute('src', s.banner.image);
        if (s.banner.alt) bImg.setAttribute('alt', s.banner.alt);
      }
      setText('.project-plate-tag', s.banner.plateTag, banner);
      setText('.section-title', s.banner.title, banner);
      setText('.section-sub', s.banner.sub, banner);
    }

    const methSec = document.getElementById('methodology');
    if (methSec && s.pipelineHeader) {
      if (methSec.classList.contains('pinned-section')) {
        setText('.pinned-top-bar .section-kicker', s.pipelineHeader.kicker, methSec);
        const hText = `${s.pipelineHeader.titleMain || ''}${s.pipelineHeader.titleMuted || ''}`.trim();
        if (hText) setText('.pinned-heading', hText, methSec);
      } else {
        const hdr = methSec.querySelector('.section-header-row');
        if (hdr) {
          setText('.section-kicker', s.pipelineHeader.kicker, hdr);
          setAccentHeading(
            hdr.querySelector('.section-title'),
            s.pipelineHeader.titleMain,
            s.pipelineHeader.titleMuted,
            '',
            'text-muted'
          );
        }
      }
    }

    if (methSec && methSec.classList.contains('pinned-section') && Array.isArray(s.pipeline)) {
      const pSteps = Array.from(methSec.querySelectorAll('.pinned-step'));
      const pSlides = Array.from(methSec.querySelectorAll('.pinned-media-slide'));
      const pBtns = Array.from(methSec.querySelectorAll('.pinned-step-btn'));
      if (pSteps.length === s.pipeline.length && s.pipeline.length > 0) {
        s.pipeline.forEach((step, idx) => {
          setText('.pinned-step-tag', step.kicker || '', pSteps[idx]);
          setText('.pinned-step-title', step.title || '', pSteps[idx]);
          setText('.pinned-step-desc', step.desc || '', pSteps[idx]);
          if (pSlides[idx]) {
            setText('.pinned-visual-badge', `Stage ${String(idx + 1).padStart(2, '0')}`, pSlides[idx]);
            setText('.pinned-visual-metric', step.title || '', pSlides[idx]);
          }
          if (pBtns[idx]) {
            const labelSpan = pBtns[idx].querySelector('span:last-child');
            if (labelSpan) labelSpan.textContent = step.kicker || step.title || `Step ${idx + 1}`;
          }
        });
      } else if (s.pipeline.length > 0) {
        const copyStage = methSec.querySelector('.pinned-copy-stage');
        const mediaStage = methSec.querySelector('.pinned-media-stage');
        const navWrap = methSec.querySelector('.pinned-step-nav');
        if (copyStage && mediaStage && navWrap) {
          copyStage.textContent = '';
          mediaStage.textContent = '';
          navWrap.textContent = '';
          navWrap.style.setProperty('--pinned-cols', String(Math.min(s.pipeline.length, 4)));
          navWrap.setAttribute('data-cols', String(s.pipeline.length));
          s.pipeline.forEach((step, idx) => {
            const isFirst = idx === 0;
            const art = el('article', isFirst ? 'pinned-step is-step-active' : 'pinned-step');
            art.dataset.stepIndex = String(idx);
            art.setAttribute('role', 'tabpanel');
            art.id = `sec-pinned-panel-${idx}`;
            art.setAttribute('aria-labelledby', `sec-pinned-tab-${idx}`);
            art.appendChild(el('span', 'pinned-step-tag', step.kicker || ''));
            art.appendChild(el('h3', 'pinned-step-title', step.title || ''));
            art.appendChild(el('p', 'pinned-step-desc', step.desc || ''));
            copyStage.appendChild(art);

            const slide = el(
              'div',
              isFirst ? 'pinned-media-slide pinned-visual-slide is-slide-active' : 'pinned-media-slide pinned-visual-slide'
            );
            slide.dataset.stepIndex = String(idx);
            slide.appendChild(el('span', 'pinned-visual-badge', `Stage ${String(idx + 1).padStart(2, '0')}`));
            const vBody = el('div', 'pinned-visual-body');
            vBody.appendChild(el('div', 'pinned-visual-metric', step.title || ''));
            vBody.appendChild(el('p', 'pinned-visual-sub', step.desc || ''));
            slide.appendChild(vBody);
            mediaStage.appendChild(slide);

            const btn = el('button', isFirst ? 'pinned-step-btn is-active' : 'pinned-step-btn');
            btn.type = 'button';
            btn.id = `sec-pinned-tab-${idx}`;
            btn.dataset.stepTarget = String(idx);
            btn.setAttribute('role', 'tab');
            btn.setAttribute('aria-selected', String(isFirst));
            btn.setAttribute('aria-controls', `sec-pinned-panel-${idx}`);
            btn.appendChild(el('span', 'pinned-step-num', String(idx + 1)));
            btn.appendChild(el('span', '', step.kicker || `Step ${idx + 1}`));
            navWrap.appendChild(btn);
          });
          setText('.pinned-counter', `Step 1 of ${s.pipeline.length}`, methSec);
          methSec.dataset.pinnedDirty = '1';
        }
      }
    } else {
      const pipeGrid = document.querySelector('.pipeline-grid');
      if (pipeGrid && Array.isArray(s.pipeline)) {
        pipeGrid.textContent = '';
        s.pipeline.forEach((step, idx) => {
          const card = el('div', 'pipeline-step is-step-lit');
          card.setAttribute('data-reveal', 'up');
          card.setAttribute('data-delay', String(idx * 80));
          card.classList.add('is-revealed');
          card.appendChild(el('span', 'section-kicker is-revealed', step.kicker || ''));
          card.appendChild(el('h3', 'project-title', step.title || ''));
          card.appendChild(el('p', 'project-desc', step.desc || ''));
          pipeGrid.appendChild(card);
        });
      }
    }

    const advSec = document.getElementById('advisories');
    if (advSec && s.advisoriesHeader) {
      setText('.section-kicker', s.advisoriesHeader.kicker, advSec);
      setAccentHeading(
        advSec.querySelector('.section-title'),
        s.advisoriesHeader.titleMain,
        s.advisoriesHeader.titleMuted,
        '',
        'text-muted'
      );
      setText('.section-sub', s.advisoriesHeader.sub, advSec);
    }

    const advList = document.querySelector('.advisory-list');
    if (advList && Array.isArray(s.advisories)) {
      advList.textContent = '';
      s.advisories.forEach((adv) => {
        const isOpen = Boolean(adv.defaultOpen);
        const item = el('article', isOpen ? 'advisory-item is-open is-revealed' : 'advisory-item is-revealed');
        item.setAttribute('data-reveal', 'up-sm');

        const trig = el('button', 'advisory-trigger');
        trig.type = 'button';
        trig.setAttribute('aria-expanded', String(isOpen));

        const sevKey = String(adv.severity || 'medium').toLowerCase();
        const sevClass = sevKey === 'critical' ? 'sev-critical' : sevKey === 'high' ? 'sev-high' : 'sev-medium';
        trig.appendChild(el('span', `sev-tag ${sevClass}`, adv.sevLabel || sevKey.toUpperCase()));

        const titleSpan = el('span', 'project-title', adv.title || '');
        titleSpan.style.fontSize = '1.1rem';
        trig.appendChild(titleSpan);
        trig.appendChild(el('span', 'tech-tag advisory-year', adv.year || ''));
        trig.appendChild(el('span', 'tech-tag advisory-status text-verified', adv.status || 'Patched'));
        const icon = el('span', 'advisory-icon', '+');
        icon.setAttribute('aria-hidden', 'true');
        trig.appendChild(icon);
        item.appendChild(trig);

        const bodyWrap = el('div', 'advisory-body');
        const inner = el('div', 'advisory-inner');
        inner.appendChild(el('strong', '', 'Root Cause: '));
        inner.appendChild(document.createTextNode(adv.rootCause || ''));
        inner.appendChild(document.createElement('br'));
        inner.appendChild(el('strong', '', 'Remediation: '));
        inner.appendChild(document.createTextNode(adv.remediation || ''));
        bodyWrap.appendChild(inner);
        item.appendChild(bodyWrap);

        advList.appendChild(item);
      });
    }

    hydrateNextChapter(s.nextChapter);
  }

  function hydrateAbout(data) {
    const a = data.about;
    if (!a) return;

    const heroSec = document.getElementById('about-overview');
    if (heroSec && a.hero) {
      setText('.page-hero-grid > div > .section-kicker', a.hero.kicker, heroSec);
      const h1 = heroSec.querySelector('.page-hero-title');
      if (h1) setAccentHeading(h1, a.hero.titleBefore, a.hero.titleAccent, a.hero.titleAfter);
      setText('.page-hero-meta .section-kicker', a.hero.metaKicker, heroSec);
      setText('.page-hero-meta .project-desc', a.hero.metaDesc, heroSec);
    }

    const pImg = document.querySelector('.about-portrait-wrap img');
    if (pImg && a.portraitSrc) {
      pImg.setAttribute('src', a.portraitSrc);
      if (a.portraitAlt) pImg.setAttribute('alt', a.portraitAlt);
    }

    const profileCol = document.querySelector('#profile .about-grid > div:nth-child(2)');
    if (profileCol) {
      const storyBlock = document.getElementById('about-story') || profileCol.children[0];
      if (storyBlock && a.story) {
        setText('.section-kicker', a.story.kicker, storyBlock);
        setAccentHeading(
          storyBlock.querySelector('.section-title'),
          a.story.titleBefore,
          a.story.titleAccent,
          a.story.titleAfter
        );
        storyBlock.querySelectorAll('p.project-desc').forEach((p) => p.remove());
        (Array.isArray(a.story.paragraphs) ? a.story.paragraphs : []).forEach((txt, idx, arr) => {
          const p = el('p', 'project-desc is-revealed', txt);
          p.style.fontSize = '1.04rem';
          if (idx < arr.length - 1) p.style.marginBottom = '16px';
          p.setAttribute('data-reveal', 'up-sm');
          storyBlock.appendChild(p);
        });
      }

      const stackGrid = profileCol.querySelector('.cap-grid');
      if (stackGrid && Array.isArray(a.stacks)) {
        hydrateCapPanels(stackGrid, a.stacks);
        stackGrid.querySelectorAll('.cap-panel').forEach((p) => {
          p.style.padding = '26px';
        });
      }
    }

    const careerSec = document.getElementById('career-pinned');
    if (careerSec) {
      if (a.timelineKicker) setText('.pinned-top-bar .section-kicker', a.timelineKicker, careerSec);
      if (Array.isArray(a.timeline) && a.timeline.length > 0) {
        const cSteps = Array.from(careerSec.querySelectorAll('.pinned-step'));
        const cSlides = Array.from(careerSec.querySelectorAll('.pinned-media-slide'));
        const cBtns = Array.from(careerSec.querySelectorAll('.pinned-step-btn'));
        if (cSteps.length === a.timeline.length) {
          a.timeline.forEach((item, idx) => {
            setText('.pinned-step-tag', item.year || '', cSteps[idx]);
            setText('.pinned-step-title', item.title || '', cSteps[idx]);
            setText('.pinned-step-desc', item.desc || '', cSteps[idx]);
            if (cSlides[idx]) {
              setText('.pinned-visual-badge', item.year || '', cSlides[idx]);
            }
            if (cBtns[idx] && item.year) {
              const shortYear = String(item.year).replace(/to\s+present/i, 'Now').replace(/to\s+20(\d\d)/i, '$1').trim();
              const labelSpan = cBtns[idx].querySelector('span:last-child');
              if (labelSpan && shortYear) labelSpan.textContent = shortYear;
            }
          });
        } else {
          const copyStage = careerSec.querySelector('.pinned-copy-stage');
          const mediaStage = careerSec.querySelector('.pinned-media-stage');
          const navWrap = careerSec.querySelector('.pinned-step-nav');
          if (copyStage && mediaStage && navWrap) {
            copyStage.textContent = '';
            mediaStage.textContent = '';
            navWrap.textContent = '';
            navWrap.style.setProperty('--pinned-cols', String(Math.min(a.timeline.length, 4)));
            navWrap.setAttribute('data-cols', String(a.timeline.length));
            a.timeline.forEach((item, idx) => {
              const isFirst = idx === 0;
              const art = el('article', isFirst ? 'pinned-step is-step-active' : 'pinned-step');
              art.dataset.stepIndex = String(idx);
              art.setAttribute('role', 'tabpanel');
              art.id = `career-pinned-panel-${idx}`;
              art.setAttribute('aria-labelledby', `career-pinned-tab-${idx}`);
              art.appendChild(el('span', 'pinned-step-tag', item.year || ''));
              art.appendChild(el('h3', 'pinned-step-title', item.title || ''));
              art.appendChild(el('p', 'pinned-step-desc', item.desc || ''));
              copyStage.appendChild(art);

              const slide = el(
                'div',
                isFirst ? 'pinned-media-slide pinned-visual-slide is-slide-active' : 'pinned-media-slide pinned-visual-slide'
              );
              slide.dataset.stepIndex = String(idx);
              slide.appendChild(el('span', 'pinned-visual-badge', item.year || ''));
              const vBody = el('div', 'pinned-visual-body');
              vBody.appendChild(el('div', 'pinned-visual-metric', item.title || ''));
              vBody.appendChild(el('p', 'pinned-visual-sub', item.desc || ''));
              slide.appendChild(vBody);
              mediaStage.appendChild(slide);

              const btn = el('button', isFirst ? 'pinned-step-btn is-active' : 'pinned-step-btn');
              btn.type = 'button';
              btn.id = `career-pinned-tab-${idx}`;
              btn.dataset.stepTarget = String(idx);
              btn.setAttribute('role', 'tab');
              btn.setAttribute('aria-selected', String(isFirst));
              btn.setAttribute('aria-controls', `career-pinned-panel-${idx}`);
              btn.appendChild(el('span', 'pinned-step-num', String(idx + 1)));
              const shortYear = String(item.year || `Step ${idx + 1}`).replace(/to\s+present/i, 'Now').replace(/to\s+20(\d\d)/i, '$1').trim();
              btn.appendChild(el('span', '', shortYear));
              navWrap.appendChild(btn);
            });
            setText('.pinned-counter', `Step 1 of ${a.timeline.length}`, careerSec);
            careerSec.dataset.pinnedDirty = '1';
          }
        }
      }
    } else if (profileCol) {
      const timeBlock = profileCol.children[1];
      if (timeBlock) {
        if (a.timelineKicker) setText('.section-kicker', a.timelineKicker, timeBlock);
        const tl = timeBlock.querySelector('.timeline');
        if (tl && Array.isArray(a.timeline)) {
          tl.textContent = '';
          a.timeline.forEach((item) => {
            const row = el('div', 'timeline-item is-revealed is-step-lit');
            row.setAttribute('data-reveal', 'up');
            row.appendChild(el('span', 'timeline-year', item.year || ''));
            const content = el('div');
            const h3 = el('h3', 'project-title', item.title || '');
            h3.style.fontSize = '1.2rem';
            h3.style.marginBottom = '6px';
            content.appendChild(h3);
            content.appendChild(el('p', 'project-desc', item.desc || ''));
            row.appendChild(content);
            tl.appendChild(row);
          });
        }
      }
    }

    hydrateNextChapter(a.nextChapter);
  }

  function hydrateContact(data) {
    const c = data.contact;
    if (!c) return;

    const heroSec = document.getElementById('contact-overview');
    if (heroSec && c.hero) {
      setText('.page-hero-grid > div > .section-kicker', c.hero.kicker, heroSec);
      const h1 = heroSec.querySelector('.page-hero-title');
      if (h1) setAccentHeading(h1, c.hero.titleBefore, c.hero.titleAccent, c.hero.titleAfter);
      setText('.page-hero-meta .section-kicker', c.hero.metaKicker, heroSec);
      setText('.page-hero-meta .project-desc', c.hero.metaDesc, heroSec);
    }

    const panel = document.querySelector('#channels .contact-grid > .contact-panel:first-child');
    if (panel && c.channels) {
      setText('.section-kicker', c.channels.kicker, panel);
      setText('.project-title', c.channels.title, panel);
      setText('.project-desc', c.channels.desc, panel);

      const fields = panel.querySelectorAll('.field');
      if (fields[0]) {
        setText('label', c.channels.emailLabel, fields[0]);
        const mailA = fields[0].querySelector('a');
        if (mailA && c.channels.email) {
          mailA.textContent = c.channels.email;
          mailA.setAttribute('href', `mailto:${c.channels.email}`);
        }
      }
      if (fields[1]) {
        setText('label', c.channels.pgpLabel, fields[1]);
        const code = fields[1].querySelector('.pgp-code');
        if (code && c.channels.pgpKey) code.textContent = c.channels.pgpKey;
      }
      if (fields[2]) {
        setText('label', c.channels.profilesLabel, fields[2]);
        const linksWrap = fields[2].querySelector('div');
        if (linksWrap && Array.isArray(c.channels.profiles)) {
          const svgNS = 'http://www.w3.org/2000/svg';
          const detectSocialBrand = (label, url) => {
            const l = String(label || '').toLowerCase().trim();
            const u = String(url || '').toLowerCase();
            if (u.includes('github') || l.includes('github')) return 'github';
            if (u.includes('linkedin') || l.includes('linkedin')) return 'linkedin';
            if (u.includes('x.com') || u.includes('twitter') || l.includes('twitter') || /^x\b/.test(l)) return 'x';
            return 'default';
          };
          const buildSocialSvg = (brand) => {
            const svg = document.createElementNS(svgNS, 'svg');
            svg.setAttribute('viewBox', '0 0 24 24');
            if (brand === 'github') {
              svg.setAttribute('width', '17');
              svg.setAttribute('height', '17');
              svg.setAttribute('fill', 'currentColor');
              const p = document.createElementNS(svgNS, 'path');
              p.setAttribute('d', 'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.16 1.18a11.02 11.02 0 0 1 5.76 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z');
              svg.appendChild(p);
            } else if (brand === 'linkedin') {
              svg.setAttribute('width', '16');
              svg.setAttribute('height', '16');
              svg.setAttribute('fill', 'currentColor');
              const p = document.createElementNS(svgNS, 'path');
              p.setAttribute('d', 'M4.98 3.5a2.48 2.48 0 1 1 0 4.96 2.48 2.48 0 0 1 0-4.96ZM2.85 9.8h4.26V21H2.85V9.8Zm6.9 0h4.08v1.53h.06c.57-1.08 1.96-2.22 4.03-2.22 4.31 0 5.1 2.84 5.1 6.53V21h-4.25v-4.76c0-1.14-.02-2.6-1.59-2.6-1.59 0-1.83 1.24-1.83 2.52V21H9.75V9.8Z');
              svg.appendChild(p);
            } else if (brand === 'x') {
              svg.setAttribute('width', '15');
              svg.setAttribute('height', '15');
              svg.setAttribute('fill', 'currentColor');
              const p = document.createElementNS(svgNS, 'path');
              p.setAttribute('d', 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z');
              svg.appendChild(p);
            } else {
              svg.setAttribute('width', '15');
              svg.setAttribute('height', '15');
              svg.setAttribute('fill', 'none');
              svg.setAttribute('stroke', 'currentColor');
              svg.setAttribute('stroke-width', '1.8');
              svg.setAttribute('stroke-linecap', 'round');
              svg.setAttribute('stroke-linejoin', 'round');
              const c1 = document.createElementNS(svgNS, 'circle');
              c1.setAttribute('cx', '12');
              c1.setAttribute('cy', '12');
              c1.setAttribute('r', '9');
              const p1 = document.createElementNS(svgNS, 'path');
              p1.setAttribute('d', 'M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18');
              svg.appendChild(c1);
              svg.appendChild(p1);
            }
            return svg;
          };

          linksWrap.className = 'social-profiles';
          linksWrap.removeAttribute('style');
          linksWrap.textContent = '';
          c.channels.profiles.forEach((p) => {
            const brand = detectSocialBrand(p.label, p.url);
            const cleanLabel = String(p.label || '').replace(/\s*↗\s*$/, '').trim();
            const a = el('a', `social-btn social-btn--${brand}`);
            a.setAttribute('href', safeHref(p.url, 'https://github.com'));
            a.setAttribute('target', '_blank');
            a.setAttribute('rel', 'noopener noreferrer');

            const lead = el('span', 'social-btn-lead');
            const iconWrap = el('span', 'social-btn-icon');
            iconWrap.setAttribute('aria-hidden', 'true');
            iconWrap.appendChild(buildSocialSvg(brand));
            lead.appendChild(iconWrap);
            lead.appendChild(el('span', 'social-btn-label', cleanLabel));
            a.appendChild(lead);

            const arrowWrap = el('span', 'social-btn-arrow');
            arrowWrap.setAttribute('aria-hidden', 'true');
            const arrowSvg = document.createElementNS(svgNS, 'svg');
            arrowSvg.setAttribute('viewBox', '0 0 16 16');
            arrowSvg.setAttribute('width', '13');
            arrowSvg.setAttribute('height', '13');
            arrowSvg.setAttribute('fill', 'none');
            arrowSvg.setAttribute('stroke', 'currentColor');
            arrowSvg.setAttribute('stroke-width', '1.8');
            arrowSvg.setAttribute('stroke-linecap', 'round');
            arrowSvg.setAttribute('stroke-linejoin', 'round');
            const arrowPath = document.createElementNS(svgNS, 'path');
            arrowPath.setAttribute('d', 'M4.5 11.5L11.5 4.5M6 4.5h5.5V10');
            arrowSvg.appendChild(arrowPath);
            arrowWrap.appendChild(arrowSvg);
            a.appendChild(arrowWrap);

            linksWrap.appendChild(a);
          });
        }
      }
    }

    const form = document.getElementById('contact-form');
    if (form && c.form) {
      setText('.section-kicker', c.form.kicker, form);
      setText('.project-title', c.form.title, form);
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn && c.form.submitLabel) submitBtn.textContent = c.form.submitLabel;
      if (c.form.successMessage) form.dataset.successMessage = c.form.successMessage;

      const pillsWrap = form.querySelector('.scope-pills');
      if (pillsWrap && Array.isArray(c.form.scopes)) {
        pillsWrap.textContent = '';
        c.form.scopes.forEach((label, idx) => {
          const btn = el('button', idx === 0 ? 'scope-pill is-selected' : 'scope-pill', label);
          btn.type = 'button';
          pillsWrap.appendChild(btn);
        });
      }
    }

    hydrateNextChapter(c.nextChapter);
  }

  function hydrateProjectDetail(data) {
    const visible = (Array.isArray(data.projects) ? data.projects : []).filter(
      (p) => p.visible !== false
    );
    if (visible.length) {
      window.PORTFOLIO_PROJECTS = clone(visible);
    }
    if (typeof window.renderPortfolioProjectReport === 'function') {
      window.renderPortfolioProjectReport();
    }
  }

  function showPreviewPill() {
    if (document.getElementById('cms-preview-pill')) return;
    const pill = el('div', 'cms-preview-pill');
    pill.id = 'cms-preview-pill';
    pill.setAttribute(
      'style',
      'position:fixed;right:18px;bottom:18px;z-index:200;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:10px;background:#111113;color:#fafafa;font-family:"IBM Plex Mono",monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;box-shadow:0 16px 40px -12px rgba(17,17,19,0.4);'
    );
    pill.appendChild(el('span', '', 'Draft preview, unsaved'));
    const closeBtn = el('button', '', 'Exit');
    closeBtn.type = 'button';
    closeBtn.setAttribute(
      'style',
      'padding:4px 8px;border-radius:6px;background:rgba(255,255,255,0.14);color:#fff;font-size:10px;letter-spacing:0.06em;text-transform:uppercase;cursor:pointer;border:none;'
    );
    closeBtn.addEventListener('click', () => {
      const next = new URL(window.location.href);
      next.searchParams.delete('cms_preview');
      window.location.href = next.toString();
    });
    pill.appendChild(closeBtn);
    document.body.appendChild(pill);
  }

  let currentData = clone(defaults);
  const page = detectPage();

  function applyData(incoming) {
    currentData = deepMerge(defaults, incoming);
    hydrateGlobal(currentData.global);
    if (page === 'home') hydrateHome(currentData);
    else if (page === 'work') hydrateWork(currentData);
    else if (page === 'security') hydrateSecurity(currentData);
    else if (page === 'about') hydrateAbout(currentData);
    else if (page === 'contact') hydrateContact(currentData);
    else if (page === 'project') hydrateProjectDetail(currentData);
    window.dispatchEvent(new CustomEvent('ae:cms-updated', { detail: { page, data: currentData } }));
  }

  window.PORTFOLIO_CMS = {
    isPreview,
    getData: () => clone(currentData),
    apply: applyData,
  };

  if (isPreview) {
    let draft = null;
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) draft = JSON.parse(raw);
    } catch {
      draft = null;
    }
    if (draft) {
      applyData(draft);
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', showPreviewPill);
      } else {
        showPreviewPill();
      }
      return;
    }
  }

  // Fast first-paint from local cache
  let cachedVersion = 0;
  try {
    const rawCache = localStorage.getItem(CACHE_KEY);
    if (rawCache) {
      const parsed = JSON.parse(rawCache);
      if (parsed && parsed.data) {
        cachedVersion = Number(parsed.version) || 0;
        applyData(parsed.data);
      }
    }
  } catch {
    // ignore storage errors
  }

  // Background refresh from live Cloudflare D1 API
  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    fetch('/api/cms', { headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!payload || !payload.ok || !payload.exists || !payload.data) return;
        const incomingVer = Number(payload.version) || 0;
        const serialized = JSON.stringify({ version: incomingVer, data: payload.data });
        try {
          localStorage.setItem(CACHE_KEY, serialized);
        } catch {
          // ignore quota errors
        }
        if (incomingVer !== cachedVersion || cachedVersion === 0) {
          applyData(payload.data);
        }
      })
      .catch(() => {
        // Static HTML + defaults remain intact offline
      });
  }
})();
