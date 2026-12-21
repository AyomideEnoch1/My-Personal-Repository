/* ==========================================================================
   Ayomide Enoch Portfolio CMS — Canonical Default Content Schema
   Single source of truth mirroring the shipped static HTML & projects-data.js
   ========================================================================== */
(() => {
  'use strict';

  const CARD_META = {
    oja: {
      cardKicker: 'Multi-Vendor Commerce · 2026',
      cardTitle: 'Ọjà — Multi-Vendor Campus Marketplace',
      cardDesc:
        'Mobile-first multi-vendor marketplace built for Nigerian university campuses, uniting custom student storefronts, value-based Flutterwave escrow, and verified in-person handover protection across 68 pages and 115 API routes.',
      plateTag: 'FULL-STACK + ESCROW',
      cardImage: 'assets/project-oja.jpg',
      cardImageAlt: 'Ọjà Multi-Vendor Campus Marketplace',
      isUiMedia: true,
      tags: ['Next.js 14', 'TypeScript', 'Supabase', 'Flutterwave'],
      featured: true,
      visible: true,
    },
    'divine-fingers': {
      cardKicker: 'Healthcare Staffing · 2026',
      cardTitle: 'Divine Fingers — Healthcare Staffing Platform',
      cardDesc:
        'Enterprise Canadian healthcare staffing and dispatch platform featuring 132 API endpoints, geofenced EVV shift tracking, encrypted mail outbox workers, and 3-layer upload defense aligned with PHIPA/PIPEDA principles.',
      plateTag: 'HEALTHCARE + APPSEC',
      cardImage: 'assets/project-divine.jpg',
      cardImageAlt: 'Divine Fingers Health Care Services Inc. Platform',
      isUiMedia: true,
      tags: ['Node.js', 'Express', 'MySQL', 'Helmet / CSRF'],
      featured: true,
      visible: true,
    },
    bundaset: {
      cardKicker: 'EdTech & Edge CMS · 2026',
      cardTitle: 'Bundaset Junior School — School & Parent Portal',
      cardDesc:
        'Decoupled 3-tier school platform, live Admin CMS, and authenticated multi-child Parent Portal running on Cloudflare Workers + D1 SQLite with drop-in portability to Node.js, Docker, and PostgreSQL.',
      plateTag: 'EDGE + PARENT PORTAL',
      cardImage: 'assets/project-bundaset.jpg',
      cardImageAlt: 'Bundaset Junior School website interface',
      isUiMedia: true,
      tags: ['Cloudflare Workers', 'D1 / Postgres', 'Node.js', 'Parent Portal'],
      featured: true,
      visible: true,
    },
    'yomi-ajibodu': {
      cardKicker: 'Editorial Portfolio & CMS · 2026',
      cardTitle: 'Yomi Ajibodu, M.Ed. — Portfolio & Hardened PHP CMS',
      cardDesc:
        'Editorial 12-page portfolio and custom 12-module Content Studio powered by a zero-dependency PHP JSON API featuring bcrypt cost-11 auth, constant-time CSRF checks, IP rate limiting, and 20 rolling atomic backups.',
      plateTag: 'PORTFOLIO + PHP CMS',
      cardImage: 'assets/project-yomi.jpg',
      cardImageAlt: 'Yomi Ajibodu Curriculum and Learning Designer homepage interface',
      isUiMedia: true,
      tags: ['PHP 8', 'Custom CMS', 'CSRF / bcrypt', 'Bootstrap 5'],
      featured: true,
      visible: true,
    },
    aegispay: {
      cardKicker: 'Fintech Treasury · 2026',
      cardTitle: 'AegisPay — Zero-Trust Fintech Portal',
      cardDesc:
        'Real-time treasury platform featuring edge-rendered analytics, FIDO2 step-up authentication, and isolated signing workflows.',
      plateTag: 'WEB + APPSEC',
      cardImage: 'assets/project-fintech.jpg',
      cardImageAlt: 'AegisPay Fintech Portal',
      isUiMedia: false,
      tags: ['TypeScript', 'Next.js', 'WebAuthn', 'CSP Nonce'],
      featured: false,
      visible: true,
    },
    sentinel: {
      cardKicker: 'Perimeter Telemetry · 2026',
      cardTitle: 'Sentinel — Attack Surface Monitor',
      cardDesc:
        'Continuous attack-surface discovery engine alerting engineering teams within seconds of misconfigured headers or exposed endpoints.',
      plateTag: 'SECURITY TOOLING',
      cardImage: 'assets/project-vault.jpg',
      cardImageAlt: 'Sentinel Perimeter Telemetry',
      isUiMedia: false,
      tags: ['Go', 'TLS / DNS', 'SIEM'],
      featured: false,
      visible: true,
    },
    kinetix: {
      cardKicker: 'Motion Engineering · 2025',
      cardTitle: 'Kinetix — Motion UI System',
      cardDesc:
        'Lightweight 60fps scroll choreography and accessible component primitives powering expressive editorial web launches.',
      plateTag: 'DESIGN SYSTEM',
      cardImage: '',
      cardImageAlt: 'Kinetix Motion UI System',
      isUiMedia: false,
      tags: ['TypeScript', 'CSS Motion', 'WCAG AA'],
      featured: false,
      visible: true,
    },
    vanguard: {
      cardKicker: 'Auth Architecture · 2025',
      cardTitle: 'Vanguard — OAuth 2.1 & Session Gateway',
      cardDesc:
        'Multi-tenant identity broker mitigating token theft, CSRF, and session hijacking across distributed web microservices.',
      plateTag: 'IDENTITY & IAM',
      cardImage: 'assets/project-vanguard.jpg',
      cardImageAlt: 'Vanguard OAuth2 Identity Gateway',
      isUiMedia: false,
      tags: ['OAuth 2.1', 'PKCE', 'Redis', 'Node.js'],
      featured: false,
      visible: true,
    },
  };

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  const baseProjects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
  const enrichedProjects = baseProjects.map((proj) => {
    const meta = CARD_META[proj.id] || {
      cardKicker: proj.kicker || 'Case Study · 2026',
      cardTitle: proj.title || 'Untitled Project',
      cardDesc: proj.tagline || '',
      plateTag: 'CASE STUDY',
      cardImage: proj.gallery && proj.gallery[0] && proj.gallery[0].kind === 'image' ? proj.gallery[0].src : '',
      cardImageAlt: proj.title || 'Project Preview',
      isUiMedia: false,
      tags: [],
      featured: false,
      visible: true,
    };
    return {
      ...clone(proj),
      cardKicker: meta.cardKicker,
      cardTitle: meta.cardTitle,
      cardDesc: meta.cardDesc,
      plateTag: meta.plateTag,
      cardImage: meta.cardImage,
      cardImageAlt: meta.cardImageAlt,
      isUiMedia: meta.isUiMedia,
      tags: clone(meta.tags),
      featured: Boolean(meta.featured),
      visible: meta.visible !== false,
    };
  });

  window.PORTFOLIO_CMS_DEFAULTS = {
    global: {
      wordmark: 'ayomide',
      wordmarkAccent: '.',
      subbrand: '/ web & security',
      ctaLabel: "Let's Talk ↗",
      ctaHref: 'contact.html',
      footerText: '© 2026 AYOMIDE ENOCH — WEB DEVELOPER & CYBERSECURITY ANALYST',
      nav: [
        { key: 'home', label: 'Home', drawerLabel: 'Home', href: 'index.html', transitionLabel: '00 // HOME' },
        { key: 'work', label: 'Work', drawerLabel: 'Work', href: 'work.html', transitionLabel: '01 // SELECTED WORK' },
        { key: 'security', label: 'Security', drawerLabel: 'Security Lab', href: 'security.html', transitionLabel: '02 // SECURITY LAB' },
        { key: 'about', label: 'About', drawerLabel: 'About', href: 'about.html', transitionLabel: '03 // ABOUT' },
        { key: 'contact', label: 'Contact', drawerLabel: 'Contact', href: 'contact.html', transitionLabel: '04 // CONTACT' },
      ],
      preloader: {
        idName: 'AYOMIDE ENOCH',
        idSub: 'PORTFOLIO · EDITION 2026',
        wordLeft: 'AYOMIDE',
        wordRight: 'ENOCH',
        taglineLeft: 'FULL-STACK WEB ENGINEERING',
        taglineRight: 'CYBERSECURITY & APPSEC',
        portraitSrc: 'assets/hero-portrait.png',
        telemetry: [
          { key: 'SYS // ARCHITECTURE', val: 'OK', threshold: 20 },
          { key: 'SEC // ZERO-TRUST', val: 'VERIFIED', threshold: 55 },
          { key: 'UI  // MOTION ENGINE', val: 'READY', threshold: 85 },
        ],
      },
    },
    home: {
      hero: {
        eyebrow: 'Web Engineering & Cybersecurity',
        titleStart: 'Building ',
        titleMuted: 'resilient',
        titleEnd: 'web systems',
        titleDot: '.',
        lead:
          'Full-stack web developer and cybersecurity analyst crafting fast, expressive digital products—and hardening their architecture against real-world attacks.',
        primaryCtaLabel: 'Explore Work ↗',
        primaryCtaHref: 'work.html',
        secondaryCtaLabel: 'Security Lab',
        secondaryCtaHref: 'security.html',
        portraitSrc: 'assets/hero-portrait.png',
        portraitAlt: 'Ayomide Enoch — Web Developer and Cybersecurity Analyst',
        transitionBgSrc: 'assets/project-fintech.jpg',
        mobilePill: 'Web & Security',
        mobileName: 'Ayomide Enoch',
        plateCaptionLeft: 'AYOMIDE ENOCH // 2026',
        plateCaptionRight: 'SCROLL TO EXPAND',
        disciplines: [
          { label: 'Discipline 01', value: 'Full-Stack Web Engineering' },
          { label: 'Discipline 02', value: 'AppSec & Threat Analysis' },
        ],
      },
      chapterTwo: {
        kicker: '01 // DUAL DISCIPLINE',
        before: 'Crafting interfaces people ',
        accent: 'remember',
        after: ". Securing systems attackers can't break.",
        links: [
          { label: 'Full-Stack Architecture ↗', href: 'work.html', transitionLabel: '01 // SELECTED WORK' },
          { label: 'AppSec & Threat Analysis ↗', href: 'security.html', transitionLabel: '02 // SECURITY LAB' },
        ],
      },
      marquee: [
        'WEB ARCHITECTURE',
        'PENETRATION TESTING',
        'ZERO-TRUST SYSTEMS',
        'MOTION ENGINEERING',
        'THREAT MODELING',
      ],
      featured: {
        kicker: '01 / SELECTED WORK',
        titleMain: 'Built for speed.',
        titleMuted: 'Audited for resilience.',
        ctaLabel: 'All Case Studies ↗',
        ctaHref: 'work.html',
      },
      capabilities: {
        kicker: '02 / CAPABILITIES',
        titleMain: 'One engineer.',
        titleMuted: 'Two sides of the stack.',
        sub: 'Shipping expressive web applications alongside rigorous offensive and defensive security verification.',
        panels: [
          {
            index: '01 // WEB ENGINEERING',
            title: 'Frontend Craft & Systems Architecture',
            porcelain: false,
            rows: [
              { label: 'Interface & Motion', value: 'TypeScript · CSS · WebGL' },
              { label: 'Full-Stack Frameworks', value: 'Next.js · React · Node' },
              { label: 'Backend & Edge', value: 'Go · PostgreSQL · Redis' },
              { label: 'Performance', value: 'Core Web Vitals · SSR' },
            ],
          },
          {
            index: '02 // CYBERSECURITY ANALYSIS',
            title: 'AppSec Audits & Threat Modeling',
            porcelain: true,
            rows: [
              { label: 'Penetration Testing', value: 'OWASP Top 10 · APIs' },
              { label: 'Identity Hardening', value: 'OAuth 2.1 · PKCE · IAM' },
              { label: 'Browser Defense', value: 'CSP Nonce · Trusted Types' },
              { label: 'Detection', value: 'SIEM · Log Triage · CI/CD' },
            ],
          },
        ],
      },
      metrics: [
        { value: '24', suffix: '+', label: 'Production Systems & Audits' },
        { value: '14', suffix: 'ms', label: 'Median Edge Response' },
        { value: '40', suffix: '+', label: 'Vulnerabilities Patched' },
        { value: '100', suffix: '%', label: 'OWASP Hardened Delivery' },
      ],
      nextChapter: {
        kicker: 'NEXT CHAPTER · KEEP SCROLLING TO ENTER',
        title: '01 — Selected Work',
        href: 'work.html',
        transitionLabel: '01 // SELECTED WORK',
      },
    },
    work: {
      hero: {
        kicker: '01 / CASE STUDIES',
        titleBefore: 'Engineered to ',
        titleAccent: 'perform',
        titleAfter: '. Built to withstand.',
        metaKicker: 'ARCHIVE · 2024–2026',
        metaDesc:
          'Every engagement pairs high-craft web engineering with documented security verification. Open any project to explore its full UI gallery, system architecture, security implementation, and tech stack.',
      },
      filters: {
        allLabel: 'All Projects',
        webLabel: 'Web Engineering',
        secLabel: 'Cybersecurity',
      },
      nextChapter: {
        kicker: 'NEXT CHAPTER · KEEP SCROLLING TO ENTER',
        title: '02 — Security Lab',
        href: 'security.html',
        transitionLabel: '02 // SECURITY LAB',
      },
    },
    projects: enrichedProjects,
    security: {
      hero: {
        kicker: '02 / OFFENSIVE & DEFENSIVE LAB',
        titleBefore: 'Find the crack ',
        titleAccent: 'before',
        titleAfter: ' they do.',
        metaKicker: 'SCOPE // APPSEC & SOC',
        metaDesc:
          'Web application penetration testing pipeline, threat modeling standards, and responsible vulnerability disclosures.',
      },
      banner: {
        image: 'assets/project-vault.jpg',
        alt: 'Zero-Trust Security Vault Core',
        plateTag: 'ZERO-TRUST VERIFICATION',
        title: 'Defense-in-Depth Architecture',
        sub: 'Every web surface is stress-tested against OWASP Top 10, business-logic abuse, authentication bypasses, and supply-chain drift.',
      },
      pipelineHeader: {
        kicker: 'METHODOLOGY',
        titleMain: '4-Stage ',
        titleMuted: 'Audit Pipeline',
      },
      pipeline: [
        { kicker: '01 // RECON', title: 'Attack Surface Map', desc: 'Enumerate subdomains, API schemas, third-party scripts, and trust boundaries.' },
        { kicker: '02 // EXPLOIT', title: 'Manual & Logic Testing', desc: 'Probe IDOR, SSRF, JWT flaws, race conditions, and DOM-based XSS vectors.' },
        { kicker: '03 // HARDEN', title: 'Patch & Policy', desc: 'Deliver exact code diffs, strict CSP headers, and least-privilege IAM policies.' },
        { kicker: '04 // MONITOR', title: 'Continuous Telemetry', desc: 'Regression checks in CI/CD plus SIEM alerting for anomalous payload patterns.' },
      ],
      advisoriesHeader: {
        kicker: 'RESPONSIBLE DISCLOSURES',
        titleMain: 'Selected ',
        titleMuted: 'Security Advisories',
        sub: 'Select any advisory row to inspect root cause and remediation.',
      },
      advisories: [
        {
          id: 'adv-1',
          severity: 'critical',
          sevLabel: 'CRIT · 9.1',
          title: 'Multi-Tenant IDOR & Invoice Export Bypass',
          year: '2026',
          status: 'PATCHED ✓',
          rootCause:
            'GraphQL resolver verified session authentication but omitted tenant-ownership assertion on nested PDF export mutations.',
          remediation:
            'Enforced row-level policy middleware and signed short-lived object URLs scoped to tenant claims.',
          defaultOpen: true,
        },
        {
          id: 'adv-2',
          severity: 'high',
          sevLabel: 'HIGH · 7.8',
          title: 'OAuth Redirect URI Whitelist Prefix Bypass',
          year: '2025',
          status: 'PATCHED ✓',
          rootCause:
            'Loose substring matching on callback domains permitted subdomain-takeover token leakage.',
          remediation:
            'Replaced with exact-match URI allowlisting and mandatory PKCE S256 verification.',
          defaultOpen: false,
        },
        {
          id: 'adv-3',
          severity: 'medium',
          sevLabel: 'MED · 6.4',
          title: 'Stored DOM XSS via Unsanitized Markdown Preview',
          year: '2025',
          status: 'PATCHED ✓',
          rootCause:
            'Client-side markdown renderer allowed crafted `javascript:` URI payloads inside SVG anchor tags.',
          remediation:
            'Integrated strict DOMPurify profile, Trusted Types enforcement, and nonce-locked CSP.',
          defaultOpen: false,
        },
      ],
      nextChapter: {
        kicker: 'NEXT CHAPTER · KEEP SCROLLING TO ENTER',
        title: '03 — About',
        href: 'about.html',
        transitionLabel: '03 // ABOUT',
      },
    },
    about: {
      hero: {
        kicker: '03 / PROFILE & PHILOSOPHY',
        titleBefore: 'Builder by instinct. ',
        titleAccent: 'Defender',
        titleAfter: ' by craft.',
        metaKicker: 'BASE // GLOBAL REMOTE',
        metaDesc:
          'Designing and engineering web products that feel effortless to use—while thinking like an adversary to keep data, sessions, and infrastructure airtight.',
      },
      portraitSrc: 'assets/hero-portrait.png',
      portraitAlt: 'Portrait of Ayomide Enoch',
      story: {
        kicker: 'THE DUAL LENS',
        titleBefore: 'Why ',
        titleAccent: 'both',
        titleAfter: ' Web & Security?',
        paragraphs: [
          'Too often, web teams treat aesthetics and security as competing priorities—shipping sleek interfaces backed by fragile auth flows, or locking systems down until they feel lifeless.',
          'Working across both disciplines lets me build expressive, animated web experiences with clean architectural boundaries, zero-trust API contracts, and verified resilience built directly into the foundation.',
        ],
      },
      timelineKicker: 'EXPERIENCE & MILESTONES',
      timeline: [
        {
          year: '2025 — PRESENT',
          title: 'Independent Web Engineer & AppSec Analyst',
          desc: 'Architecting full-stack web platforms, design systems, and performing pre-launch security audits for fintech and SaaS teams.',
        },
        {
          year: '2023 — 2025',
          title: 'Full-Stack Developer & Security Champion',
          desc: 'Led frontend architecture migrations to TypeScript/Next.js while cutting critical OWASP findings across CI/CD pipelines.',
        },
        {
          year: '2021 — 2023',
          title: 'Web Systems & Threat Research',
          desc: 'Built high-speed web applications alongside hands-on CTF labs, network analysis, and vulnerability triage.',
        },
      ],
      stacks: [
        {
          index: 'ENGINEERING STACK',
          porcelain: false,
          rows: [
            { label: 'Frontend', value: 'TypeScript · Next.js' },
            { label: 'Backend', value: 'Node.js · Go' },
            { label: 'Data', value: 'PostgreSQL · Redis' },
          ],
        },
        {
          index: 'SECURITY TOOLKIT',
          porcelain: true,
          rows: [
            { label: 'Testing', value: 'Burp Suite Pro · ZAP' },
            { label: 'Scanning', value: 'Nuclei · Semgrep' },
            { label: 'Defense', value: 'CSP · IAM · SIEM' },
          ],
        },
      ],
      nextChapter: {
        kicker: 'NEXT CHAPTER · KEEP SCROLLING TO ENTER',
        title: '04 — Contact',
        href: 'contact.html',
        transitionLabel: '04 // CONTACT',
      },
    },
    contact: {
      hero: {
        kicker: '04 / SECURE CHANNEL',
        titleBefore: "Let's build something ",
        titleAccent: 'worth',
        titleAfter: ' defending.',
        metaKicker: 'AVAILABILITY // Q1–Q2 2026',
        metaDesc:
          'Open for full-stack web builds, creative engineering, and web/API security engagements. Average response time: under 24 hours.',
      },
      channels: {
        kicker: 'DIRECT TRANSMISSION',
        title: 'Channels & Encryption',
        desc: 'Prefer encrypted disclosures or direct outreach? Reach me via email or verify with my PGP fingerprint below.',
        emailLabel: 'DIRECT EMAIL',
        email: 'hello@ayomide.dev',
        pgpLabel: 'PGP KEY FINGERPRINT (SENSITIVE AUDITS)',
        pgpKey: '8F4C 92B1 D30E 441A 7C12  E09B 55D8 3A11 6F04 9A21',
        profilesLabel: 'PROFILES',
        profiles: [
          { label: 'GitHub ↗', url: 'https://github.com' },
          { label: 'LinkedIn ↗', url: 'https://linkedin.com' },
          { label: 'X / Twitter ↗', url: 'https://x.com' },
        ],
      },
      form: {
        kicker: 'PROJECT / AUDIT BRIEF',
        title: 'Select Scope',
        submitLabel: 'Send Transmission ↗',
        successMessage: 'TRANSMISSION VERIFIED — MESSAGE RECEIVED. I WILL RESPOND WITHIN 24 HOURS.',
        scopes: [
          'Full-Stack Web Build',
          'AppSec / Pentest Audit',
          'UI & Motion Engineering',
          'Auth / IAM Hardening',
        ],
      },
      nextChapter: {
        kicker: 'NEXT CHAPTER · KEEP SCROLLING TO ENTER',
        title: '00 — Home',
        href: 'index.html',
        transitionLabel: '00 // HOME',
      },
    },
  };
})();
