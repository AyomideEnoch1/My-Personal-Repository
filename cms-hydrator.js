/* ==========================================================================
   Ayomide Enoch Portfolio CMS — Universal Live Frontend Hydrator
   Connects every page, section, tag, badge, and card to Cloudflare D1 CMS
   Zero innerHTML calls — strictly XSS-safe DOM APIs
   ========================================================================== */
(() => {
  'use strict';

  const CACHE_KEY = 'ae_cms_cache_v1';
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
    mediaLink.setAttribute('data-transition-label', proj.transitionLabel || `CASE // ${(proj.shortTitle || proj.id).toUpperCase()}`);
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
    if (proj.plateTag) {
      media.appendChild(el('span', 'project-plate-tag', proj.plateTag));
    }
    card.appendChild(media);

    const body = el('div', 'project-body');
    const kicker = el('span', 'project-kicker', proj.cardKicker || proj.kicker || '');
    kicker.setAttribute('data-reveal', 'up-sm');
    kicker.classList.add('is-revealed');
    body.appendChild(kicker);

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

    const reportLink = el('a', 'btn btn-outline', isWorkPage ? 'View Full Report ↗' : 'View Report ↗');
    reportLink.setAttribute('href', `project.html?id=${encodeURIComponent(proj.id)}`);
    reportLink.setAttribute('data-transition-label', proj.transitionLabel || `CASE // ${(proj.shortTitle || proj.id).toUpperCase()}`);

    if (proj.liveUrl) {
      const actions = el('div', 'project-actions');
      const liveLink = el('a', 'btn btn-primary', 'Live Site ↗');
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
      cta.textContent = g.ctaLabel || "Let's Talk ↗";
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
          const star = el('span', 'marquee-star', '✦');
          track.appendChild(star);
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
        trig.appendChild(el('span', 'tech-tag advisory-status text-verified', adv.status || 'PATCHED ✓'));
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
      const storyBlock = profileCol.children[0];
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

      const stackGrid = profileCol.querySelector('.cap-grid');
      if (stackGrid && Array.isArray(a.stacks)) {
        hydrateCapPanels(stackGrid, a.stacks);
        stackGrid.querySelectorAll('.cap-panel').forEach((p) => {
          p.style.padding = '26px';
        });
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
          mailA.textContent = `${c.channels.email} ↗`;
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
          linksWrap.textContent = '';
          c.channels.profiles.forEach((p) => {
            const a = el('a', 'btn btn-outline', p.label || '');
            a.setAttribute('href', safeHref(p.url, 'https://github.com'));
            a.setAttribute('target', '_blank');
            a.setAttribute('rel', 'noopener noreferrer');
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
    pill.appendChild(el('span', '', 'DRAFT PREVIEW · UNSAVED'));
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
