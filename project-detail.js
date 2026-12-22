(() => {
  'use strict';

  let activeLightboxRender = null;
  let activeLightboxClose = null;
  let activeLightboxPrev = null;
  let activeLightboxNext = null;
  let lightboxListenersBound = false;

  function renderProjectReport() {
  const projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
  const root = document.getElementById('project-root');
  if (!root || projects.length === 0) return;
  root.textContent = '';

  const params = new URLSearchParams(window.location.search);
  const requestedId = (params.get('id') || '').trim().toLowerCase();
  let currentIndex = projects.findIndex((p) => p.id.toLowerCase() === requestedId);
  if (currentIndex === -1) currentIndex = 0;

  const project = projects[currentIndex];
  const nextProject = projects[(currentIndex + 1) % projects.length];

  document.title = `${project.title} | Ayomide Enoch`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', project.tagline);

  const transitionLabel = document.getElementById('transition-label');
  if (transitionLabel) transitionLabel.textContent = project.transitionLabel;

  const nextPortal = document.getElementById('next-page-portal');
  const nextTitleEl = document.getElementById('next-project-title');
  const nextFooter = document.getElementById('next-chapter');
  if (nextPortal) {
    nextPortal.setAttribute('href', `project.html?id=${encodeURIComponent(nextProject.id)}`);
    nextPortal.dataset.transitionLabel = nextProject.transitionLabel;
  }
  if (nextTitleEl) {
    nextTitleEl.textContent = nextProject.title;
  }
  if (nextFooter) {
    nextFooter.dataset.guideLabel = `Next: ${nextProject.shortTitle}`;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function makeSectionHeader(kickerText, titleText, subText) {
    const row = el('div', 'section-header-row');
    const left = el('div');
    left.appendChild(el('span', 'section-kicker', kickerText));
    left.firstChild.setAttribute('data-reveal', 'up-sm');
    left.firstChild.setAttribute('data-delay', '0');

    const h2 = el('h2', 'section-title', titleText);
    h2.setAttribute('data-reveal', 'mask');
    h2.setAttribute('data-delay', '70');
    left.appendChild(h2);
    row.appendChild(left);

    if (subText) {
      const p = el('p', 'section-sub', subText);
      p.setAttribute('data-reveal', 'up-sm');
      p.setAttribute('data-delay', '130');
      row.appendChild(p);
    }
    return row;
  }

  function buildMockup(m, isExpanded) {
    const mock = el('div', isExpanded ? 'ui-mock ui-mock--expanded' : 'ui-mock');
    if (!m) return mock;

    const topBar = el('div', 'ui-mock-topbar');
    topBar.appendChild(el('span', 'ui-mock-brand', m.brand || 'APP'));
    const navWrap = el('div', 'ui-mock-nav');
    (m.nav || []).forEach((label, idx) => {
      navWrap.appendChild(el('span', idx === 0 ? 'ui-mock-pill is-active' : 'ui-mock-pill', label));
    });
    topBar.appendChild(navWrap);
    mock.appendChild(topBar);

    const head = el('div', 'ui-mock-head');
    head.appendChild(el('div', 'ui-mock-heading', m.heading || ''));
    if (m.subheading) head.appendChild(el('div', 'ui-mock-sub', m.subheading));
    mock.appendChild(head);

    if (Array.isArray(m.filters) && m.filters.length) {
      const filterRow = el('div', 'ui-mock-filters');
      m.filters.forEach((f, idx) => {
        filterRow.appendChild(el('span', idx === 0 ? 'ui-mock-chip is-active' : 'ui-mock-chip', f));
      });
      mock.appendChild(filterRow);
    }

    if (Array.isArray(m.kpis) && m.kpis.length) {
      const kpiGrid = el('div', 'ui-mock-kpis');
      m.kpis.forEach((kpi) => {
        const card = el('div', 'ui-mock-kpi');
        card.appendChild(el('span', 'ui-mock-kpi-label', kpi.label));
        card.appendChild(el('strong', 'ui-mock-kpi-val', kpi.value));
        if (kpi.note) card.appendChild(el('span', 'ui-mock-kpi-note', kpi.note));
        kpiGrid.appendChild(card);
      });
      mock.appendChild(kpiGrid);
    }

    if (m.layout === 'checkout' && m.panel) {
      const panel = el('div', 'ui-mock-panel');
      panel.appendChild(el('div', 'ui-mock-panel-title', m.panel.title));
      const rows = el('div', 'ui-mock-rows');
      (m.panel.rows || []).forEach((r) => {
        const row = el('div', 'ui-mock-row');
        row.appendChild(el('span', 'ui-mock-row-k', r.k));
        row.appendChild(el('strong', 'ui-mock-row-v', r.v));
        rows.appendChild(row);
      });
      panel.appendChild(rows);
      if (m.panel.code) {
        const otpBox = el('div', 'ui-mock-otp');
        otpBox.appendChild(el('span', 'ui-mock-otp-label', 'VERIFICATION TOKEN'));
        otpBox.appendChild(el('span', 'ui-mock-otp-code', m.panel.code));
        panel.appendChild(otpBox);
      }
      if (m.panel.action) {
        panel.appendChild(el('div', 'ui-mock-cta', m.panel.action));
      }
      mock.appendChild(panel);
      return mock;
    }

    if (Array.isArray(m.items) && m.items.length) {
      const listClass =
        m.layout === 'catalog'
          ? 'ui-mock-items ui-mock-items--grid'
          : m.layout === 'table' || m.layout === 'split'
            ? 'ui-mock-items ui-mock-items--rows'
            : 'ui-mock-items';
      const itemsWrap = el('div', listClass);
      m.items.forEach((item) => {
        const card = el('div', 'ui-mock-item');
        const main = el('div', 'ui-mock-item-main');
        if (item.tag) main.appendChild(el('span', 'ui-mock-tag', item.tag));
        main.appendChild(el('div', 'ui-mock-item-title', item.title));
        if (item.meta) main.appendChild(el('div', 'ui-mock-item-meta', item.meta));
        card.appendChild(main);
        if (item.value) card.appendChild(el('span', 'ui-mock-item-val', item.value));
        itemsWrap.appendChild(card);
      });
      mock.appendChild(itemsWrap);
    }

    return mock;
  }

  /* ========================================================================
     1. REPORT HERO & OVERVIEW METADATA
     ======================================================================== */
  const heroSec = el('section', 'page-hero report-hero');
  heroSec.id = 'report-overview';
  heroSec.dataset.guideLabel = 'Overview';

  const heroContainer = el('div', 'container');

  const backLink = el('a', 'report-back-link', 'Back to Projects');
  backLink.setAttribute('href', 'work.html');
  backLink.setAttribute('data-transition-label', 'Work');
  backLink.setAttribute('data-reveal', 'up-sm');
  backLink.setAttribute('data-delay', '0');
  heroContainer.appendChild(backLink);

  const heroTop = el('div', 'report-hero-top');
  heroTop.setAttribute('data-reveal', 'up-sm');
  heroTop.setAttribute('data-delay', '40');
  heroTop.appendChild(el('span', 'section-kicker', project.kicker));
  heroTop.appendChild(el('span', 'report-status', project.status));
  heroContainer.appendChild(heroTop);

  const heroTitle = el('h1', 'page-hero-title report-hero-title', project.title);
  heroTitle.setAttribute('data-reveal', 'mask');
  heroTitle.setAttribute('data-delay', '90');
  heroContainer.appendChild(heroTitle);

  const heroLead = el('p', 'report-lead', project.tagline);
  heroLead.setAttribute('data-reveal', 'up-sm');
  heroLead.setAttribute('data-delay', '150');
  heroContainer.appendChild(heroLead);

  if (project.liveUrl) {
    const heroActions = el('div', 'report-hero-actions');
    heroActions.setAttribute('data-reveal', 'up-sm');
    heroActions.setAttribute('data-delay', '180');

    const liveBtn = el('a', 'btn btn-primary', 'Visit Live Site');
    liveBtn.setAttribute('href', project.liveUrl);
    liveBtn.setAttribute('target', '_blank');
    liveBtn.setAttribute('rel', 'noopener noreferrer');
    liveBtn.setAttribute('aria-label', `Visit ${project.shortTitle} live website (opens in a new tab)`);
    heroActions.appendChild(liveBtn);

    if (project.liveLabel) {
      heroActions.appendChild(el('span', 'report-live-domain', `Live: ${project.liveLabel}`));
    }
    heroContainer.appendChild(heroActions);
  }

  const metaGrid = el('div', 'report-meta-grid');
  metaGrid.setAttribute('data-reveal', 'up-sm');
  metaGrid.setAttribute('data-delay', '210');
  project.meta.forEach((m) => {
    const cell = el('div', 'report-meta-cell');
    cell.appendChild(el('span', 'report-meta-label', m.label));
    cell.appendChild(el('span', 'report-meta-val', m.value));
    metaGrid.appendChild(cell);
  });
  heroContainer.appendChild(metaGrid);

  if (Array.isArray(project.metrics) && project.metrics.length) {
    const metricsStrip = el('div', 'metrics-strip report-metrics-strip');
    project.metrics.forEach((metric, idx) => {
      const item = el('div', 'metric-item');
      item.setAttribute('data-reveal', 'up');
      item.setAttribute('data-delay', String(idx * 70));

      const valDiv = el('div', 'metric-val');
      valDiv.appendChild(document.createTextNode(metric.value));
      if (metric.suffix) {
        valDiv.appendChild(el('span', '', metric.suffix));
      }
      item.appendChild(valDiv);
      item.appendChild(el('div', 'metric-label', metric.label));
      metricsStrip.appendChild(item);
    });
    heroContainer.appendChild(metricsStrip);
  }

  heroSec.appendChild(heroContainer);
  root.appendChild(heroSec);

  /* ========================================================================
     2. STICKY SECTION INDEX (TOC)
     ======================================================================== */
  const tocBar = el('nav', 'report-toc');
  tocBar.setAttribute('aria-label', 'Project report sections');
  const tocInner = el('div', 'container report-toc-inner');
  [
    { href: '#ui-gallery', label: 'UI Gallery' },
    { href: '#brief', label: 'Challenge & Solution' },
    { href: '#architecture', label: 'System Architecture' },
    { href: '#security', label: 'Security Implementation' },
    { href: '#stack', label: 'Tech Stack' },
    { href: '#features', label: 'Modules & Roles' },
    { href: '#outcomes', label: 'Outcomes' },
  ].forEach((link) => {
    const a = el('a', 'report-toc-link', link.label);
    a.setAttribute('href', link.href);
    a.setAttribute('data-transition-label', link.label);
    tocInner.appendChild(a);
  });
  tocBar.appendChild(tocInner);
  root.appendChild(tocBar);

  /* ========================================================================
     3. UI GALLERY & LIGHTBOX
     ======================================================================== */
  const gallerySec = el('section', 'section-pad report-section');
  gallerySec.id = 'ui-gallery';
  gallerySec.dataset.guideLabel = 'UI Gallery';
  const galleryCont = el('div', 'container');
  galleryCont.appendChild(
    makeSectionHeader(
      'Interface Preview',
      'User Interface & Visual Surfaces',
      'Select any screen frame to inspect it in full-width lightbox mode.'
    )
  );

  const lightbox = document.getElementById('ui-lightbox');
  const lbBadge = document.getElementById('lightbox-badge');
  const lbTitle = document.getElementById('lightbox-title');
  const lbCounter = document.getElementById('lightbox-counter');
  const lbStage = document.getElementById('lightbox-stage');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');
  const lbClose = document.getElementById('lightbox-close');

  const galleryItems = Array.isArray(project.gallery) ? project.gallery : [];
  let activeSlide = 0;

  function renderLightboxSlide(index) {
    if (!galleryItems.length || !lbStage) return;
    activeSlide = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[activeSlide];

    if (lbBadge) lbBadge.textContent = `${item.badge}, ${item.route}`;
    if (lbTitle) lbTitle.textContent = item.title;
    if (lbCounter) {
      lbCounter.textContent = `${String(activeSlide + 1).padStart(2, '0')} / ${String(galleryItems.length).padStart(2, '0')}`;
    }
    if (lbCaption) lbCaption.textContent = item.caption;

    lbStage.textContent = '';
    const frame = el('div', 'browser-frame browser-frame--lightbox');
    const bar = el('div', 'browser-bar');
    bar.appendChild(el('span', 'browser-route', item.route));
    bar.appendChild(el('span', 'browser-badge', item.badge));
    frame.appendChild(bar);

    if (item.kind === 'image') {
      const wrap = el('div', 'lightbox-media-wrap');
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.alt || item.title;
      img.className = 'lightbox-img';
      wrap.appendChild(img);
      frame.appendChild(wrap);
    } else {
      frame.appendChild(buildMockup(item.mockup, true));
    }
    lbStage.appendChild(frame);
  }

  function openLightbox(index) {
    if (!lightbox) return;
    renderLightboxSlide(index);
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  activeLightboxRender = renderLightboxSlide;
  activeLightboxClose = closeLightbox;
  activeLightboxPrev = () => renderLightboxSlide(activeSlide - 1);
  activeLightboxNext = () => renderLightboxSlide(activeSlide + 1);

  if (!lightboxListenersBound) {
    lightboxListenersBound = true;
    if (lbPrev) lbPrev.addEventListener('click', () => activeLightboxPrev && activeLightboxPrev());
    if (lbNext) lbNext.addEventListener('click', () => activeLightboxNext && activeLightboxNext());
    if (lbClose) lbClose.addEventListener('click', () => activeLightboxClose && activeLightboxClose());
    if (lightbox) {
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox && activeLightboxClose) activeLightboxClose();
      });
      window.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape' && activeLightboxClose) activeLightboxClose();
        if (e.key === 'ArrowLeft' && activeLightboxPrev) activeLightboxPrev();
        if (e.key === 'ArrowRight' && activeLightboxNext) activeLightboxNext();
      });
    }
  }

  function buildGalleryCard(item, idx, isPrimary) {
    const card = el('article', isPrimary ? 'gallery-card gallery-card--primary' : 'gallery-card');
    card.setAttribute('data-reveal', 'scale');
    card.setAttribute('data-delay', isPrimary ? '0' : String((idx - 1) * 90));

    const trigger = el('button', 'browser-frame-trigger');
    trigger.type = 'button';
    trigger.setAttribute('aria-label', `Expand ${item.title}`);
    trigger.addEventListener('click', () => openLightbox(idx));

    const frame = el('div', 'browser-frame');
    const bar = el('div', 'browser-bar');
    bar.appendChild(el('span', 'browser-route', item.route));
    const rightMeta = el('div', 'browser-bar-right');
    rightMeta.appendChild(el('span', 'browser-badge', item.badge));
    rightMeta.appendChild(el('span', 'browser-expand', 'Expand'));
    bar.appendChild(rightMeta);
    frame.appendChild(bar);

    const viewport = el('div', isPrimary ? 'browser-body browser-body--primary' : 'browser-body');
    if (item.kind === 'image') {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.alt || item.title;
      img.className = item.fit === 'ui' ? 'browser-img browser-img--ui' : 'browser-img browser-img--cover';
      viewport.appendChild(img);
    } else {
      viewport.appendChild(buildMockup(item.mockup, false));
    }
    frame.appendChild(viewport);
    trigger.appendChild(frame);
    card.appendChild(trigger);

    const captionWrap = el('div', 'gallery-card-meta');
    if (isPrimary && project.liveUrl) {
      const metaHead = el('div', 'gallery-card-head');
      metaHead.appendChild(el('h3', 'gallery-card-title', item.title));
      const liveLink = el('a', 'gallery-live-link', 'Open Live Site');
      liveLink.setAttribute('href', project.liveUrl);
      liveLink.setAttribute('target', '_blank');
      liveLink.setAttribute('rel', 'noopener noreferrer');
      metaHead.appendChild(liveLink);
      captionWrap.appendChild(metaHead);
    } else {
      captionWrap.appendChild(el('h3', 'gallery-card-title', item.title));
    }
    captionWrap.appendChild(el('p', 'project-desc', item.caption));
    card.appendChild(captionWrap);

    return card;
  }

  if (galleryItems.length) {
    const stack = el('div', 'ui-gallery-stack');
    stack.appendChild(buildGalleryCard(galleryItems[0], 0, true));

    if (galleryItems.length > 1) {
      const subGrid = el('div', 'ui-gallery-grid');
      galleryItems.slice(1).forEach((item, offset) => {
        subGrid.appendChild(buildGalleryCard(item, offset + 1, false));
      });
      stack.appendChild(subGrid);
    }
    galleryCont.appendChild(stack);
  }
  gallerySec.appendChild(galleryCont);
  root.appendChild(gallerySec);

  /* ========================================================================
     4. CHALLENGE, SOLUTION & OBJECTIVES
     ======================================================================== */
  const briefSec = el('section', 'section-pad section-border-top report-section');
  briefSec.id = 'brief';
  briefSec.dataset.guideLabel = 'Brief';
  const briefCont = el('div', 'container');
  briefCont.appendChild(
    makeSectionHeader('Problem & Approach', 'Engineering Scope & Objectives')
  );

  const briefGrid = el('div', 'cap-grid');
  const challengePanel = el('div', 'cap-panel');
  challengePanel.setAttribute('data-reveal', 'left');
  challengePanel.setAttribute('data-delay', '0');
  const chHead = el('div', 'cap-header');
  chHead.appendChild(el('span', 'cap-index', 'The Challenge'));
  challengePanel.appendChild(chHead);
  challengePanel.appendChild(el('h3', 'cap-title', 'Problem Context'));
  challengePanel.appendChild(el('p', 'cap-desc', project.overview.challenge));
  briefGrid.appendChild(challengePanel);

  const solutionPanel = el('div', 'cap-panel cap-panel--porcelain');
  solutionPanel.setAttribute('data-reveal', 'right');
  solutionPanel.setAttribute('data-delay', '90');
  const solHead = el('div', 'cap-header');
  solHead.appendChild(el('span', 'cap-index', 'The Solution'));
  solutionPanel.appendChild(solHead);
  solutionPanel.appendChild(el('h3', 'cap-title', 'Implemented Architecture'));
  solutionPanel.appendChild(el('p', 'cap-desc', project.overview.solution));
  briefGrid.appendChild(solutionPanel);
  briefCont.appendChild(briefGrid);

  if (Array.isArray(project.overview.objectives) && project.overview.objectives.length) {
    const objGrid = el('div', 'objectives-grid');
    project.overview.objectives.forEach((obj, idx) => {
      const card = el('div', 'objective-card');
      card.setAttribute('data-reveal', 'up-sm');
      card.setAttribute('data-delay', String(idx * 70));
      card.appendChild(el('span', 'objective-num', String(idx + 1).padStart(2, '0')));
      card.appendChild(el('p', 'objective-text', obj));
      objGrid.appendChild(card);
    });
    briefCont.appendChild(objGrid);
  }
  briefSec.appendChild(briefCont);
  root.appendChild(briefSec);

  /* ========================================================================
     5. SYSTEM ARCHITECTURE & LIFECYCLE
     ======================================================================== */
  const archSec = el('section', 'section-pad section-border-top report-section');
  archSec.id = 'architecture';
  archSec.dataset.guideLabel = 'Architecture';
  const archCont = el('div', 'container');
  archCont.appendChild(
    makeSectionHeader('System Architecture', 'Topology, Data & Execution Flow', project.architecture.summary)
  );

  if (Array.isArray(project.architecture.layers) && project.architecture.layers.length) {
    const diagram = el('div', 'arch-diagram');
    project.architecture.layers.forEach((layer, idx) => {
      const node = el('div', 'arch-node');
      node.setAttribute('data-reveal', 'up-sm');
      node.setAttribute('data-delay', String(idx * 70));
      node.appendChild(el('span', 'arch-node-tag', layer.tag));
      node.appendChild(el('h3', 'arch-node-title', layer.name));
      node.appendChild(el('p', 'arch-node-desc', layer.detail));
      diagram.appendChild(node);

      if (idx < project.architecture.layers.length - 1) {
        const arrow = el('span', 'arch-arrow', '');
        arrow.setAttribute('aria-hidden', 'true');
        diagram.appendChild(arrow);
      }
    });
    archCont.appendChild(diagram);
  }

  if (Array.isArray(project.architecture.subsystems) && project.architecture.subsystems.length) {
    const subGrid = el('div', 'arch-grid');
    project.architecture.subsystems.forEach((sub, idx) => {
      const card = el('article', 'spec-card');
      card.setAttribute('data-reveal', 'up');
      card.setAttribute('data-delay', String(idx * 80));
      card.appendChild(el('span', 'section-kicker', sub.tag));
      card.appendChild(el('h3', 'spec-card-title', sub.title));
      card.appendChild(el('p', 'project-desc', sub.detail));
      subGrid.appendChild(card);
    });
    archCont.appendChild(subGrid);
  }

  archSec.appendChild(archCont);
  root.appendChild(archSec);

  if (Array.isArray(project.architecture.flowSteps) && project.architecture.flowSteps.length) {
    const flowSteps = project.architecture.flowSteps;
    const layers = Array.isArray(project.architecture.layers) ? project.architecture.layers : [];
    const lifecycleSec = el('section', 'pinned-section section-border-top');
    lifecycleSec.id = 'lifecycle-pinned';
    lifecycleSec.setAttribute('aria-label', project.architecture.flowTitle || 'Request Lifecycle');
    lifecycleSec.dataset.guideLabel = 'Lifecycle';

    const vp = el('div', 'pinned-viewport');
    const shell = el('div', 'container pinned-shell');

    const topBar = el('div', 'pinned-top-bar');
    const topLeft = el('div');
    topLeft.appendChild(el('span', 'section-kicker', 'Execution Flow'));
    topLeft.appendChild(el('h2', 'pinned-heading', project.architecture.flowTitle || 'Request Lifecycle'));
    topBar.appendChild(topLeft);
    const counter = el('span', 'pinned-counter', `Step 1 of ${flowSteps.length}`);
    counter.setAttribute('aria-live', 'polite');
    topBar.appendChild(counter);
    shell.appendChild(topBar);

    const grid = el('div', 'pinned-grid');
    const copyStage = el('div', 'pinned-copy-stage');
    const mediaStage = el('div', 'pinned-media-stage');
    mediaStage.setAttribute('aria-hidden', 'true');

    const navCols = Math.min(flowSteps.length, 4);
    const navWrap = el('div', 'pinned-step-nav');
    navWrap.setAttribute('role', 'tablist');
    navWrap.setAttribute('aria-label', 'Lifecycle steps');
    navWrap.style.setProperty('--pinned-cols', String(navCols));
    navWrap.setAttribute('data-cols', String(flowSteps.length));

    flowSteps.forEach((step, idx) => {
      const stepNum = step.step || String(idx + 1).padStart(2, '0');
      const isFirst = idx === 0;
      const layerCtx = layers[idx % Math.max(layers.length, 1)] || null;

      const art = el('article', isFirst ? 'pinned-step is-step-active' : 'pinned-step');
      art.dataset.stepIndex = String(idx);
      art.setAttribute('role', 'tabpanel');
      art.id = `lifecycle-panel-${idx}`;
      art.setAttribute('aria-labelledby', `lifecycle-tab-${idx}`);
      art.appendChild(el('span', 'pinned-step-tag', `Step ${stepNum}`));
      art.appendChild(el('h3', 'pinned-step-title', step.title || ''));
      art.appendChild(el('p', 'pinned-step-desc', step.detail || ''));

      const specs = el('ul', 'pinned-spec-list');
      specs.appendChild(el('li', '', `System: ${project.shortTitle || project.title}`));
      if (layerCtx && layerCtx.name) {
        specs.appendChild(el('li', '', `Layer: ${layerCtx.name}`));
      }
      if (project.categoryLabel) {
        specs.appendChild(el('li', '', `Discipline: ${project.categoryLabel}`));
      }
      art.appendChild(specs);
      copyStage.appendChild(art);

      const slide = el(
        'div',
        isFirst ? 'pinned-media-slide pinned-visual-slide is-slide-active' : 'pinned-media-slide pinned-visual-slide'
      );
      slide.dataset.stepIndex = String(idx);
      slide.appendChild(el('span', 'pinned-visual-badge', `Stage ${stepNum}`));

      const vBody = el('div', 'pinned-visual-body');
      vBody.appendChild(el('div', 'pinned-visual-metric', step.title || ''));
      vBody.appendChild(el('p', 'pinned-visual-sub', project.shortTitle || project.title || ''));
      slide.appendChild(vBody);

      const vRows = el('div', 'pinned-visual-rows');
      const row1 = el('div', 'pinned-visual-row');
      row1.appendChild(el('span', '', 'Step'));
      row1.appendChild(el('span', '', `${idx + 1} of ${flowSteps.length}`));
      vRows.appendChild(row1);
      if (layerCtx && layerCtx.name) {
        const row2 = el('div', 'pinned-visual-row');
        row2.appendChild(el('span', '', 'Layer'));
        row2.appendChild(el('span', '', layerCtx.name));
        vRows.appendChild(row2);
      }
      if (project.year) {
        const row3 = el('div', 'pinned-visual-row');
        row3.appendChild(el('span', '', 'Release'));
        row3.appendChild(el('span', '', project.year));
        vRows.appendChild(row3);
      }
      slide.appendChild(vRows);
      mediaStage.appendChild(slide);

      const btn = el('button', isFirst ? 'pinned-step-btn is-active' : 'pinned-step-btn');
      btn.type = 'button';
      btn.id = `lifecycle-tab-${idx}`;
      btn.dataset.stepTarget = String(idx);
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(isFirst));
      btn.setAttribute('aria-controls', `lifecycle-panel-${idx}`);
      btn.appendChild(el('span', 'pinned-step-num', String(idx + 1)));
      const words = String(step.title || '').trim().split(/\s+/).filter(Boolean);
      const shortLabel = words.slice(0, words.length > 2 ? 1 : 2).join(' ') || `Step ${idx + 1}`;
      btn.appendChild(el('span', '', shortLabel));
      navWrap.appendChild(btn);
    });

    grid.appendChild(copyStage);
    grid.appendChild(mediaStage);
    shell.appendChild(grid);

    const controls = el('div', 'pinned-controls');
    const track = el('div', 'pinned-progress-track');
    track.setAttribute('aria-hidden', 'true');
    track.appendChild(el('div', 'pinned-progress-fill'));
    controls.appendChild(track);
    controls.appendChild(navWrap);
    shell.appendChild(controls);

    vp.appendChild(shell);
    lifecycleSec.appendChild(vp);
    root.appendChild(lifecycleSec);
  }

  /* ========================================================================
     6. SECURITY IMPLEMENTATION & VERIFICATION MATRIX
     ======================================================================== */
  const secSec = el('section', 'section-pad section-border-top report-section');
  secSec.id = 'security';
  secSec.dataset.guideLabel = 'Security';
  const secCont = el('div', 'container');
  secCont.appendChild(
    makeSectionHeader('Security Hardening', 'Security Implementation & Threat Mitigations', project.security.summary)
  );

  if (Array.isArray(project.security.controls) && project.security.controls.length) {
    const secGrid = el('div', 'security-grid');
    project.security.controls.forEach((ctrl, idx) => {
      const card = el('article', 'spec-card');
      card.setAttribute('data-reveal', 'up');
      card.setAttribute('data-delay', String(idx * 80));
      card.appendChild(el('span', 'section-kicker text-verified', ctrl.domain));
      card.appendChild(el('h3', 'spec-card-title', ctrl.title));
      card.appendChild(el('p', 'project-desc', ctrl.detail));
      secGrid.appendChild(card);
    });
    secCont.appendChild(secGrid);
  }

  if (Array.isArray(project.security.matrix) && project.security.matrix.length) {
    const tableWrap = el('div', 'table-scroll');
    tableWrap.setAttribute('data-reveal', 'up');
    tableWrap.setAttribute('data-delay', '100');
    const table = el('table', 'spec-table');
    const thead = el('thead');
    const headRow = el('tr');
    ['Control Domain', 'Implemented Safeguard', 'Mitigated Threat'].forEach((h) => {
      headRow.appendChild(el('th', '', h));
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = el('tbody');
    project.security.matrix.forEach((row) => {
      const tr = el('tr');
      tr.appendChild(el('td', 'spec-table-strong', row.area));
      tr.appendChild(el('td', '', row.implementation));
      tr.appendChild(el('td', '', row.threat));
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    secCont.appendChild(tableWrap);
  }

  secSec.appendChild(secCont);
  root.appendChild(secSec);

  /* ========================================================================
     7. TECH STACK INVENTORY
     ======================================================================== */
  const stackSec = el('section', 'section-pad section-border-top report-section');
  stackSec.id = 'stack';
  stackSec.dataset.guideLabel = 'Tech Stack';
  const stackCont = el('div', 'container');
  stackCont.appendChild(
    makeSectionHeader('Technology Inventory', 'Full Stack Breakdown')
  );

  const stackGrid = el('div', 'stack-grid');
  (project.stack || []).forEach((grp, idx) => {
    const card = el('div', idx % 2 === 1 ? 'cap-panel cap-panel--porcelain stack-panel' : 'cap-panel stack-panel');
    card.setAttribute('data-reveal', 'up');
    card.setAttribute('data-delay', String(idx * 70));
    const head = el('div', 'cap-header');
    head.appendChild(el('span', 'cap-index', grp.group));
    card.appendChild(head);

    const ul = el('ul', 'cap-list');
    (grp.items || []).forEach((it) => {
      const li = document.createElement('li');
      li.appendChild(el('span', '', it.name));
      li.appendChild(el('span', '', it.detail));
      ul.appendChild(li);
    });
    card.appendChild(ul);
    stackGrid.appendChild(card);
  });
  stackCont.appendChild(stackGrid);
  stackSec.appendChild(stackCont);
  root.appendChild(stackSec);

  /* ========================================================================
     8. FUNCTIONAL MODULES & ROLES
     ======================================================================== */
  const featSec = el('section', 'section-pad section-border-top report-section');
  featSec.id = 'features';
  featSec.dataset.guideLabel = 'Features';
  const featCont = el('div', 'container');
  featCont.appendChild(
    makeSectionHeader('Capabilities & Access', 'Functional Modules & Role Matrix')
  );

  if (Array.isArray(project.features.modules) && project.features.modules.length) {
    const modGrid = el('div', 'feature-grid');
    project.features.modules.forEach((mod, idx) => {
      const card = el('article', 'spec-card');
      card.setAttribute('data-reveal', 'up');
      card.setAttribute('data-delay', String(idx * 80));
      card.appendChild(el('span', 'section-kicker', mod.tag));
      card.appendChild(el('h3', 'spec-card-title', mod.title));
      const ul = el('ul', 'feature-bullets');
      (mod.bullets || []).forEach((b) => {
        ul.appendChild(el('li', '', b));
      });
      card.appendChild(ul);
      modGrid.appendChild(card);
    });
    featCont.appendChild(modGrid);
  }

  if (Array.isArray(project.features.roles) && project.features.roles.length) {
    const rolesWrap = el('div', 'table-scroll');
    rolesWrap.setAttribute('data-reveal', 'up');
    rolesWrap.setAttribute('data-delay', '100');
    const rTable = el('table', 'spec-table');
    const rHead = el('thead');
    const rHeadRow = el('tr');
    ['Role / Persona', 'Owned Surface', 'Verified Capabilities'].forEach((h) => {
      rHeadRow.appendChild(el('th', '', h));
    });
    rHead.appendChild(rHeadRow);
    rTable.appendChild(rHead);

    const rBody = el('tbody');
    project.features.roles.forEach((r) => {
      const tr = el('tr');
      tr.appendChild(el('td', 'spec-table-strong', r.role));
      tr.appendChild(el('td', '', r.scope));
      tr.appendChild(el('td', '', r.capabilities));
      rBody.appendChild(tr);
    });
    rTable.appendChild(rBody);
    rolesWrap.appendChild(rTable);
    featCont.appendChild(rolesWrap);
  }
  featSec.appendChild(featCont);
  root.appendChild(featSec);

  /* ========================================================================
     9. VERIFICATION OUTCOMES & ACTION BAR
     ======================================================================== */
  const outSec = el('section', 'section-pad section-border-top report-section');
  outSec.id = 'outcomes';
  outSec.dataset.guideLabel = 'Outcomes';
  const outCont = el('div', 'container');
  outCont.appendChild(
    makeSectionHeader('Delivery & Outcomes', 'Verification Results & Impact')
  );

  const outPanel = el('div', 'outcomes-panel');
  outPanel.setAttribute('data-reveal', 'scale');
  outPanel.setAttribute('data-delay', '60');
  outPanel.appendChild(el('p', 'report-lead', project.outcomes.summary));

  const hlList = el('ul', 'feature-bullets outcomes-list');
  (project.outcomes.highlights || []).forEach((h) => {
    hlList.appendChild(el('li', '', h));
  });
  outPanel.appendChild(hlList);

  const ctaRow = el('div', 'report-cta-row');
  if (project.liveUrl) {
    const liveOutcomeBtn = el('a', 'btn btn-primary', 'Visit Live Site');
    liveOutcomeBtn.setAttribute('href', project.liveUrl);
    liveOutcomeBtn.setAttribute('target', '_blank');
    liveOutcomeBtn.setAttribute('rel', 'noopener noreferrer');
    ctaRow.appendChild(liveOutcomeBtn);
  }

  const talkBtn = el(
    'a',
    project.liveUrl ? 'btn btn-outline' : 'btn btn-primary',
    'Discuss a Similar Architecture'
  );
  talkBtn.setAttribute('href', 'contact.html');
  talkBtn.setAttribute('data-transition-label', 'Contact');
  ctaRow.appendChild(talkBtn);

  const allBtn = el('a', 'btn btn-outline', 'All Case Studies');
  allBtn.setAttribute('href', 'work.html');
  allBtn.setAttribute('data-transition-label', 'Work');
  ctaRow.appendChild(allBtn);

  outPanel.appendChild(ctaRow);
  outCont.appendChild(outPanel);
  outSec.appendChild(outCont);
  root.appendChild(outSec);
  if (root.querySelectorAll) {
    root.querySelectorAll('[data-reveal]').forEach((node) => node.classList.add('is-revealed'));
  }
  }

  window.renderPortfolioProjectReport = renderProjectReport;
  renderProjectReport();
})();
