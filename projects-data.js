window.PORTFOLIO_PROJECTS = [
  {
    id: 'oja',
    index: '01',
    title: 'Ọjà — Multi-Vendor Campus Marketplace',
    shortTitle: 'Ọjà',
    transitionLabel: 'CASE // ỌJÀ',
    kicker: 'CASE STUDY 01 / MULTI-VENDOR COMMERCE · 2026',
    status: 'COMPLETED · PRODUCTION',
    category: 'web sec',
    liveUrl: 'https://www.xn--j-sfa590u.com',
    liveLabel: 'ọjà.com',
    tagline:
      'Mobile-first multi-vendor campus marketplace engineered for Nigerian university ecosystems, uniting custom student storefronts, value-based Flutterwave v3 escrow, and cryptographically verified physical handover protection.',
    meta: [
      { label: 'Role', value: 'Full-Stack & AppSec Engineer' },
      { label: 'Year', value: '2026' },
      { label: 'Discipline', value: 'Web Engineering × Escrow Security' },
      { label: 'Status', value: 'Completed / Production Ready' },
      { label: 'Scale', value: '68 Pages · 115 APIs · 49 Models' },
    ],
    metrics: [
      { value: '68', suffix: '', label: 'App Router Pages' },
      { value: '115', suffix: '', label: 'API Endpoints' },
      { value: '49', suffix: '', label: 'Prisma Models' },
      { value: '11', suffix: '', label: 'Edge Functions' },
    ],
    gallery: [
      {
        title: 'Homepage & Campaign Hero',
        route: 'ọjà.com/',
        badge: 'LIVE SCREENSHOT',
        caption:
          'Primary storefront landing view featuring announcement bar, verified vendor navigation, campaign hero banner, and quick category discovery across partner university campuses.',
        kind: 'image',
        src: 'assets/project-oja.jpg',
        alt: 'Ọjà Multi-Vendor Campus Marketplace homepage interface',
        fit: 'ui',
      },
      {
        title: 'Marketplace Catalog & Campus Filters',
        route: 'ọjà.com/shop',
        badge: 'UI PREVIEW',
        caption:
          'Multi-axis discovery workspace pairing sticky horizontal category pills with campus selectors (UNILAG, UI, OAU), condition filters, Naira price bounds, and sponsored ad placements.',
        kind: 'mockup',
        mockup: {
          layout: 'catalog',
          brand: 'ọjà · /shop',
          nav: ['All Campuses', 'UNILAG', 'UI Ibadan', 'OAU Ife'],
          heading: 'Campus Marketplace Feed',
          subheading: 'Filtered by verified student & guest vendors with active escrow badges.',
          filters: ['All Categories', 'Electronics', 'Textbooks', 'Hostel Gear', 'Fashion'],
          items: [
            { title: 'ThinkPad X1 Carbon Gen 9', meta: 'TechHub UI · Used (Like New)', tag: 'MANDATORY ESCROW', value: '₦485,000' },
            { title: 'Engineering Math Vol. 4', meta: 'Campus Book Den · New', tag: 'DIRECT SETTLEMENT', value: '₦4,200' },
            { title: 'Studio Monitor Headphones', meta: 'Acoustics OAU · Used (Good)', tag: 'ESCROW OPTIONAL', value: '₦18,500' },
            { title: 'Dorm Desk Lamp + USB Hub', meta: 'HostelMart UNILAG · New', tag: 'ESCROW OPTIONAL', value: '₦12,000' },
          ],
        },
      },
      {
        title: 'Escrow Checkout & 6-Digit Handover',
        route: 'ọjà.com/checkout',
        badge: 'UI PREVIEW',
        caption:
          'Dynamic checkout interface displaying real-time value-band escrow fee calculations in integer kobo alongside the AES-256-GCM encrypted 6-digit pickup verification code.',
        kind: 'mockup',
        mockup: {
          layout: 'checkout',
          brand: 'ọjà · /checkout',
          nav: ['1. Order Bag', '2. Protection Mode', '3. Payment', '4. Handover'],
          heading: 'Value-Based Escrow Summary',
          subheading: 'Order total triggers mandatory escrow protection and meetup pickup verification.',
          panel: {
            title: 'Payment & Protection Breakdown',
            rows: [
              { k: 'Subtotal (1 Item)', v: '₦485,000' },
              { k: 'Escrow Protection (2% Band)', v: '₦5,000 (Cap)' },
              { k: 'Platform Commission (Seller Side)', v: '5.0%' },
              { k: 'Inspection Window', v: '48h Post-Handover' },
              { k: 'Payable Total', v: '₦490,000' },
            ],
            code: '4 9 2 8 1 7',
            action: 'Verify Physical Handover Code →',
          },
        },
      },
      {
        title: 'Vendor Portal & Storefront Customizer',
        route: 'ọjà.com/dashboard',
        badge: 'UI PREVIEW',
        caption:
          'Multi-layout vendor studio enabling merchants to switch between Grid, List, Showcase, and Lookbook templates, track escrow balances, and launch Flat-Rate, CPC, or CPM ad campaigns.',
        kind: 'mockup',
        mockup: {
          layout: 'dashboard',
          brand: 'ọjà · /dashboard',
          nav: ['Overview', 'Inventory', 'Orders', 'Customize', 'Ads Studio'],
          heading: 'Vendor Operations Console',
          subheading: 'Active layout: Showcase · Tier 4 Verified Student Vendor',
          kpis: [
            { label: 'Held in Escrow', value: '₦142,500', note: '3 active deliveries' },
            { label: 'Released (30d)', value: '₦618,000', note: 'Flutterwave settled' },
            { label: 'Storefront Views', value: '12,480', note: 'CPC Campaign Active' },
          ],
          items: [
            { title: 'Storefront Layout Mode', meta: 'Grid / List / Showcase / Lookbook', tag: 'ACTIVE: SHOWCASE', value: 'Live' },
            { title: 'Pending Meetup Handover #OJ-8841', meta: 'Safe Zone: UNILAG New Hall', tag: 'AWAITING 6-DIGIT CODE', value: '₦32,000' },
            { title: 'Sponsored Slot (CPC)', meta: 'Shop Category Header Placement', tag: 'RUNNING', value: '4.8% CTR' },
          ],
        },
      },
    ],
    overview: {
      challenge:
        'Peer-to-peer university commerce typically relies on unverified chat threads and upfront bank transfers, leaving student buyers exposed to non-delivery scams, off-platform payment lures, and dispute ambiguity while legitimate student sellers lack structured storefronts, advertising reach, and timely settlements.',
      solution:
        'Architected Ọjà on Next.js 14 App Router and Supabase PostgreSQL with an integer-kobo Flutterwave v3 escrow engine, cryptographically sealed 6-digit physical handover verification, customizable 4-layout vendor storefronts, ambassador referral tracking, and a complete moderation CMS.',
      objectives: [
        'Eliminate payment fraud in high-risk campus categories via mandatory rule-based escrow holds',
        'Bind payout release strictly to verified physical handover plus a 48–72 hour buyer inspection window',
        'Empower student vendors with customizable brand themes, 4 storefront layouts, and CPC/CPM/Flat-Rate ads',
        'Guarantee balanced accounting through an immutable append-only financial escrow ledger',
      ],
    },
    architecture: {
      summary:
        'Monorepo-style Next.js 14 App Router architecture backed by Prisma ORM, PostgreSQL on Supabase (with SQLite local parity), 11 Deno Supabase Edge Functions, and scheduled Vercel cron workers pinned to fra1.',
      layers: [
        { tag: 'LAYER 01', name: 'Next.js 14 Client & SSR', detail: '68 App Router pages, Tailwind CSS, TanStack React Query, Zustand/Context cart state' },
        { tag: 'LAYER 02', name: 'API & Edge Middleware', detail: '115 REST endpoints, Zod schema validation, JWT role routing, sliding-window rate limits' },
        { tag: 'LAYER 03', name: 'Supabase Edge Functions', detail: '11 Deno workers for checkout quotes, webhooks, handover verification & transfers' },
        { tag: 'LAYER 04', name: 'Prisma & Append Ledger', detail: '49 relational models on PostgreSQL + immutable escrow_ledger & SQLite local mode' },
      ],
      subsystems: [
        {
          tag: 'FINANCIAL ENGINE',
          title: 'Integer-Kobo Escrow & Ledger',
          detail:
            'Every monetary calculation runs in integer kobo with snapshotted fee rules per order and an append-only escrow_ledger recording escrow_in, commission, escrow_out, and refund_out entries.',
        },
        {
          tag: 'COMMERCE & ADS',
          title: 'Vendor-Segregated Catalog & Ad Engine',
          detail:
            'Cart and checkout automatically partition items per vendor while injecting Flat-Rate, CPC, and CPM sponsored ad inventory into live /shop discovery slots.',
        },
        {
          tag: 'COMMUNICATION',
          title: 'Resend, React Email & Web Push',
          detail:
            'Automated transactional emails built with @react-email/components paired with VAPID web-push notifications for handover codes, disputes, and payout alerts.',
        },
        {
          tag: 'AUTOMATION',
          title: 'Scheduled Cron Reconciliation',
          detail:
            'Protected Vercel crons (/api/cron/new-arrivals and /api/escrow/cron-auto-release) dispatch digest alerts and verify Flutterwave merchant balances before releasing eligible funds.',
        },
      ],
      flowTitle: 'Escrow & Physical Handover Lifecycle',
      flowSteps: [
        { step: '01', title: 'Quote & Risk Evaluation', detail: 'Evaluates order value bands (< ₦5k, ₦5k–₦19.9k, >= ₦20k) plus forced overrides (guest seller, < Tier 4, restricted categories).' },
        { step: '02', title: 'Flutterwave Hold & Ledger', detail: 'Webhook re-verifies transaction via API, logs idempotent event ID, credits escrow_in ledger, and moves order to paid_held.' },
        { step: '03', title: 'AES-256-GCM Handover Code', detail: 'Generates 6-digit OTP stored as sha256Hash|aesEncryptedPayload; only the authenticated buyer views the plaintext code.' },
        { step: '04', title: 'Campus Meetup Verification', detail: 'Seller enters the 6-digit code in person (5-attempt lockout protection), stamping delivered_at and starting the 48h/72h clock.' },
        { step: '05', title: 'Inspection & Auto-Release', detail: 'Unless a buyer dispute freezes payout, cron reconciliation verifies merchant balance, deducts 5% commission, and settles net proceeds.' },
      ],
    },
    security: {
      summary:
        'Defense-in-depth spans transport, payment integrity, physical handover cryptography, anti-abuse filtering, and role-based access enforcement across five distinct platform personas.',
      controls: [
        {
          domain: 'HANDOVER CRYPTOGRAPHY',
          title: 'AES-256-GCM + SHA-256 OTP',
          detail:
            'Six-digit physical handover codes are encrypted at rest with random 12-byte GCM IVs and verified via SHA-256 hash comparison behind a hard 5-attempt brute-force lock.',
        },
        {
          domain: 'PAYMENT INTEGRITY',
          title: 'Idempotent Webhook & Risk Overrides',
          detail:
            'Flutterwave webhooks validate secret hash headers, deduplicate via webhook_events, re-query Flutterwave transaction status, and enforce escrow on high-risk categories and new sellers.',
        },
        {
          domain: 'ANTI-ABUSE & MODERATION',
          title: 'Review & Chat Scam Shield',
          detail:
            'Automated regex and heuristic validation blocks off-platform bank transfer requests, Nigerian phone numbers, URLs, and profanity in user reviews before persistence.',
        },
        {
          domain: 'TRAFFIC & AUTH PROTECTION',
          title: 'Rate Limiting, bcrypt & RBAC',
          detail:
            'Sliding-window per-IP rate limiting caps egress bursts alongside bcrypt credential hashing, HTTP-only JWT cookies, and role-segregated routes.',
        },
      ],
      matrix: [
        { area: 'Session & Identity', implementation: 'bcryptjs (cost 10) + HMAC JWT HTTP-only cookies + Supabase Auth', threat: 'Credential stuffing & session leakage' },
        { area: 'Physical Delivery', implementation: '6-digit code via AES-256-GCM + SHA-256 + 5-attempt lock', threat: 'Premature seller payout & false delivery claims' },
        { area: 'Webhook & Payouts', implementation: 'verif-hash verification + event_id deduplication + balance check', threat: 'Replay attacks & double disbursement' },
        { area: 'Abuse & Scraping', implementation: 'Sliding-window IP limiter + regex off-platform payment filter', threat: 'Bot egress spikes & fee-bypass scams' },
      ],
    },
    stack: [
      {
        group: 'Frontend & UI',
        items: [
          { name: 'Next.js 14', detail: 'App Router & SSR' },
          { name: 'TypeScript', detail: 'End-to-end strict types' },
          { name: 'Tailwind CSS', detail: 'Mobile-first design tokens' },
          { name: 'TanStack Query', detail: 'Client cache & synchronization' },
        ],
      },
      {
        group: 'Backend & Edge',
        items: [
          { name: 'Route Handlers', detail: '115 typed API endpoints' },
          { name: 'Supabase Edge', detail: '11 Deno serverless workers' },
          { name: 'Zod + RHF', detail: 'Strict payload validation' },
          { name: 'Vercel Crons', detail: 'Scheduled fra1 jobs' },
        ],
      },
      {
        group: 'Database & Storage',
        items: [
          { name: 'Prisma ORM', detail: '49 relational data models' },
          { name: 'PostgreSQL', detail: 'Supabase production DB' },
          { name: 'SQLite Mode', detail: 'Zero-config local dev DB' },
          { name: 'Supabase Storage', detail: 'Media & student ID buckets' },
        ],
      },
      {
        group: 'Payments & Messaging',
        items: [
          { name: 'Flutterwave v3', detail: 'Payments, escrow & transfers' },
          { name: 'Resend + React Email', detail: 'Transactional templates' },
          { name: 'Web Push (VAPID)', detail: 'Real-time order alerts' },
          { name: 'QRCode React', detail: 'Order & store scan passes' },
        ],
      },
    ],
    features: {
      modules: [
        {
          tag: 'MARKETPLACE',
          title: 'Multi-Campus Discovery & Storefronts',
          bullets: [
            'Segmented browsing across UNILAG, UI, and OAU campuses',
            'Dual-thumb price sliders, condition badges, and 3D GLB previews',
            'Vendor-customizable Grid, List, Showcase, and Lookbook store layouts',
          ],
        },
        {
          tag: 'MONETIZATION',
          title: 'Ads Engine, Coupons & Ambassadors',
          bullets: [
            'Flat-Rate, CPC, and CPM ad models rendered in live /shop placements',
            'Time-bound vendor activation coupons with automatic state release',
            'Campus Ambassador onboarding, referral attribution, and equity modeling',
          ],
        },
        {
          tag: 'GOVERNANCE',
          title: 'Admin CMS & Dispute Resolution',
          bullets: [
            'Homepage & custom page visual CMS editors backed by platform settings',
            'Real-time vendor verification, strike management, and product moderation',
            'Dispute queue allowing partial or full refunds against frozen escrow funds',
          ],
        },
      ],
      roles: [
        { role: 'BUYER', scope: 'Storefront, Bag & Escrow', capabilities: 'Cross-campus browsing, escrow toggle on eligible tiers, encrypted 6-digit pickup code access, dispute filing.' },
        { role: 'VENDOR', scope: 'Inventory & Ads Studio', capabilities: '4 storefront layouts, inventory & stock control, in-person code verification, CPC/CPM campaigns, net payouts.' },
        { role: 'AMBASSADOR', scope: 'Growth & Referrals', capabilities: 'Referral link generation, signup attribution tracking, tiered reward approval queue.' },
        { role: 'ADMIN / SUPERADMIN', scope: 'Governance & CMS', capabilities: 'Vendor onboarding approvals, escrow freeze/override, coupon campaigns, equity & analytics dashboards.' },
      ],
    },
    outcomes: {
      summary:
        'Delivered a complete, production-ready multi-vendor commerce and escrow ecosystem validated by automated integration assertions covering quote bands, cryptography, brute-force lockouts, dispute freezes, ledger balancing, and concurrent release safety.',
      highlights: [
        '68 App Router pages, 115 API endpoints, 49 Prisma models, and 11 Edge Functions engineered cleanly',
        'Verified balanced double-entry escrow ledger equation with 0.00 floating-point rounding drift via integer kobo',
        '93-assertion escrow test suite validating delivery cryptography, webhook idempotency, and race-condition locks',
      ],
    },
  },
  {
    id: 'divine-fingers',
    index: '02',
    title: 'Divine Fingers — Healthcare Staffing Platform',
    shortTitle: 'Divine Fingers',
    transitionLabel: 'CASE // DIVINE FINGERS',
    kicker: 'CASE STUDY 02 / HEALTHCARE STAFFING · 2026',
    status: 'COMPLETED · PRODUCTION',
    category: 'web sec',
    liveUrl: 'https://divinefingershealthcareservice.ca',
    liveLabel: 'divinefingershealthcareservice.ca',
    tagline:
      'Enterprise Canadian healthcare staffing and clinical dispatch platform built with Node.js, Express, and TLS-encrypted Aiven MySQL — uniting bulk surge staffing intake, geofenced EVV shift punches, encrypted mail workers, and technical safeguards aligned with PHIPA/PIPEDA principles.',
    meta: [
      { label: 'Role', value: 'Full-Stack & Security Engineer' },
      { label: 'Year', value: '2026' },
      { label: 'Region', value: 'Canada (On-Demand Staffing)' },
      { label: 'Discipline', value: 'Web Engineering × AppSec' },
      { label: 'Scale', value: '15 Pages · 132 APIs · 21 Tables' },
    ],
    metrics: [
      { value: '132', suffix: '', label: 'REST API Endpoints' },
      { value: '21', suffix: '', label: 'MySQL Tables' },
      { value: '15', suffix: '', label: 'Web & Portal Views' },
      { value: '7', suffix: '', label: 'Security Test Suites' },
    ],
    gallery: [
      {
        title: 'Public Landing & Clinical Staffing Hero',
        route: 'divinefingershealthcareservice.ca/',
        badge: 'LIVE SCREENSHOT',
        caption:
          'Primary bilingual-ready clinical staffing storefront featuring rapid facility staff requests, clinical roster onboarding, shift alert subscription, and 24/7 clinical dispatch access.',
        kind: 'image',
        src: 'assets/project-divine.jpg',
        alt: 'Divine Fingers Health Care Services Inc. homepage interface',
        fit: 'ui',
      },
      {
        title: 'Operations & Dispatch Console',
        route: 'divinefingershealthcareservice.ca/admin',
        badge: 'UI PREVIEW',
        caption:
          'Nine live database-backed operational modules served from a private admin directory — managing surge staffing requests, staff rosters, facility rate cards, compliance credentials, mail desk, and audit trails with zero mock fixtures.',
        kind: 'mockup',
        mockup: {
          layout: 'dashboard',
          brand: 'DIVINE FINGERS // ADMIN',
          nav: ['Dispatch', 'Roster', 'Rate Cards', 'Credentials', 'Mail Desk'],
          heading: 'Clinical Staffing & Dispatch Command',
          subheading: 'Live Aiven MySQL store · Double-submit CSRF + RBAC enforced',
          kpis: [
            { label: 'Backend Endpoints', value: '132', note: '11 Express route modules' },
            { label: 'Normalized Tables', value: '21', note: 'MySQL over TLS CA cert' },
            { label: 'Security Suites', value: '7 Suites', note: 'OTP, ZIP, Mailer, Uploads' },
          ],
          items: [
            { title: 'Bulk Surge Staffing Queue', meta: 'Facility intake -> instant rate card lookup & dispatch assignment', tag: 'REQUESTS:DISPATCH', value: 'Live DB' },
            { title: 'Clinician Roster & Compliance', meta: 'Unique staff codes, credential expiry alerts & status lifecycle', tag: 'ROSTER:MANAGE', value: 'Audited' },
            { title: 'Encrypted Outbox Mail Desk', meta: 'Resend & Brevo HTTPS adapters with suppression hash index', tag: 'OUTBOX WORKER', value: 'Encrypted' },
          ],
        },
      },
      {
        title: 'EVV Shift Clock & Credential Portal',
        route: 'divinefingershealthcareservice.ca/portal',
        badge: 'UI PREVIEW',
        caption:
          'Authenticated clinician and client workspace for claiming open shifts, logging geofenced Electronic Visit Verification (EVV) punches, and syncing timecard status.',
        kind: 'mockup',
        mockup: {
          layout: 'checkout',
          brand: 'DIVINE FINGERS // PORTAL',
          nav: ['Open Shifts', 'My Roster', 'EVV Clock', 'Credentials'],
          heading: 'Geofenced EVV Shift Station',
          subheading: 'Embedded shiftLifecycleRunner monitors upcoming and active clinical shifts.',
          panel: {
            title: 'Active Clinical Shift Record',
            rows: [
              { k: 'Shift Lifecycle State', v: 'CLAIMED -> CLOCKED_IN' },
              { k: 'Verification Rail', v: 'Geofenced EVV Punch' },
              { k: 'Auth Isolation', v: 'Distinct User JWT Cookie' },
              { k: 'Compliance Docs', v: 'Private Out-of-Webroot Vault' },
              { k: 'Open Shift Visibility', v: 'Claimed Status Filtered' },
            ],
            code: 'EVV PUNCH VERIFIED · TLS',
            action: 'Sync Shift Timecard ->',
          },
        },
      },
      {
        title: 'Hardened Upload & Audit Ledger',
        route: 'divinefingershealthcareservice.ca/api/documents',
        badge: 'UI PREVIEW',
        caption:
          'Three-layer file upload verification pipeline protecting candidate resumes, clinical credentials, and facility contracts alongside immutable database audit logs.',
        kind: 'mockup',
        mockup: {
          layout: 'table',
          brand: 'DIVINE FINGERS // SECURITY',
          nav: ['Upload Vault', 'ZIP Defense', 'Audit Logs'],
          heading: 'Defense-in-Depth Safeguards',
          subheading: 'Technical safeguards aligned with PHIPA/PIPEDA principles.',
          items: [
            { title: '3-Layer Resume & Document Validation', meta: 'Extension allowlist + MIME check + magic-byte content sniffing', tag: 'LAYER 1–3', value: 'UUID Stored' },
            { title: 'Archive Extraction Guard (safeExtractZip)', meta: 'Rejects Zip-Slip traversal, symlinks, > 100 entries & > 100:1 bombs', tag: 'HARDENED', value: '50MB Cap' },
            { title: 'Double-Submit CSRF Check', meta: 'df_csrf_token compared via crypto.timingSafeEqual() against header', tag: 'CSRF GUARD', value: 'Constant-Time' },
            { title: 'Immutable Audit & Archive Ledger', meta: 'Tracks every dispatch, document retrieval, and outbox delivery', tag: 'AUDIT LOG', value: 'Logged' },
          ],
        },
      },
    ],
    overview: {
      challenge:
        'Healthcare staffing agencies coordinating travelling nurses and on-demand clinicians across Ontario and Canada face urgent turnaround demands while handling sensitive resumes, clinical licenses, facility contracts, and shift records where spoofed uploads, leaked admin portals, or inconsistent email delivery create severe operational risk.',
      solution:
        'Built an end-to-end Node.js, Express, and TLS-secured MySQL platform encompassing 15 public and portal views, 132 API endpoints across 11 route modules, a private RBAC-protected Admin Console with 9 live DB-backed modules, a geofenced EVV shift lifecycle daemon, an encrypted outbox worker, and defense-in-depth upload and authentication safeguards.',
      objectives: [
        'Replace static mock-filled templates with 9 live Aiven MySQL operational modules and honest empty states',
        'Enforce strict key separation between administrator and clinician/client JWT sessions at production startup',
        'Inspect resumes, credentials, and archive uploads with magic-byte sniffing, UUID private paths, and Zip-Slip guards',
        'Ensure hiring notices, OTP resets, and shift dispatches deliver reliably via an encrypted outbox queue and webhook tracker',
      ],
    },
    architecture: {
      summary:
        'Unified Node.js & Express backend serving 15 public and portal views alongside a private admin console, running embedded shift lifecycle and encrypted outbox mail workers backed by TLS-encrypted Aiven MySQL.',
      layers: [
        { tag: 'LAYER 01', name: '15 Web & Portal Views', detail: 'Public staffing site, bulk surge order intake, clinician/client portal, unified login, private admin console' },
        { tag: 'LAYER 02', name: 'Express API & Security', detail: '11 route modules (132 endpoints), Helmet headers, Zod schemas, timing-safe CSRF, granular RBAC' },
        { tag: 'LAYER 03', name: 'Workers & Mail Engine', detail: 'Embedded shiftLifecycleRunner daemon + encrypted mailWorker with Resend & Brevo HTTPS adapters' },
        { tag: 'LAYER 04', name: 'Aiven MySQL & Private Vault', detail: '21 normalized tables over TLS CA cert, parameterized mysql2 queries, out-of-webroot uploads vault' },
      ],
      subsystems: [
        {
          tag: 'SHIFT LIFECYCLE',
          title: 'EVV Dispatch & Open-Shift Engine',
          detail:
            'Tracks staffing requests from facility submission to roster matching, filters claimed open shifts cleanly per clinician, and records geofenced EVV clock-in/out punches.',
        },
        {
          tag: 'ENCRYPTED MAIL DESK',
          title: 'Outbox Worker & Suppression Hashes',
          detail:
            'Encrypts queued mail payloads at rest with OUTBOX_ENC_KEY, routes outbound traffic through Resend or Brevo HTTPS drivers, and indexes suppressions via SHA-256 email hashes.',
        },
        {
          tag: 'DOCUMENT VAULT',
          title: '3-Layer Upload & Zip Defense',
          detail:
            'Validates extensions, declared MIME types, and binary magic headers; stores files with UUID names outside the webroot behind authenticated routes; blocks Zip-Slip and zip-bombs.',
        },
        {
          tag: 'ADMIN CONSOLE',
          title: 'Private RBAC Operations Suite',
          detail:
            'Served from a non-public backend directory with 13+ permission scopes (requests:dispatch, roster:manage, facilities:manage, audit:view) and live CSV/PDF reporting.',
        },
      ],
      flowTitle: 'Clinical Staffing & Dispatch Lifecycle',
      flowSteps: [
        { step: '01', title: 'Facility Request Intake', detail: 'Zod-validated single or bulk surge staffing forms queue under IP rate limits and dispatch alerts.' },
        { step: '02', title: 'Rate Card & Roster Match', detail: 'Ops admins pair approved facility rate cards with credentialed clinicians carrying unique roster codes.' },
        { step: '03', title: 'Open Shift Claim & Mail', detail: 'Eligible staff claim open shifts while encrypted outbox workers dispatch onboarding credentials or alerts.' },
        { step: '04', title: 'Geofenced EVV Punch', detail: 'Clinicians punch in/out on the portal EVV station as shiftLifecycleRunner transitions active shift states.' },
        { step: '05', title: 'Immutable Audit & Sync', detail: 'Facility hours, compliance documents, and dispatch changes commit cleanly to MySQL audit tables.' },
      ],
    },
    security: {
      summary:
        'Implements layered technical safeguards aligned with PHIPA/PIPEDA principles (while documenting formal privacy officer designation and legal retention policy as a separate non-technical milestone), backed by 7 automated test suites.',
      controls: [
        {
          domain: 'AUTHENTICATION & KEYS',
          title: 'Fail-Closed Dual JWT Secrets',
          detail:
            'Production startup aborts if JWT_ADMIN_SECRET or JWT_USER_SECRET is under 32 chars or shared; sessions use httpOnly, Secure, SameSite=Strict cookies, bcrypt (cost 12), and 15-min lockouts after 5 failures.',
        },
        {
          domain: 'CSRF & RBAC',
          title: 'Timing-Safe Double-Submit CSRF',
          detail:
            'Admin state mutations verify X-CSRF-Token against the df_csrf_token cookie via crypto.timingSafeEqual() paired with 13+ granular RBAC permissions and superadmin gates.',
        },
        {
          domain: 'UPLOAD & ARCHIVE SAFETY',
          title: 'Magic-Byte Sniffing & Zip Guard',
          detail:
            'Three-layer validation inspects file extensions, MIME types, and magic bytes before writing UUID filenames outside the webroot; safeExtractZip rejects symlinks, path traversal, and > 100:1 zip-bombs.',
        },
        {
          domain: 'QUERY & PRIVACY HYGIENE',
          title: 'Parameterized SQL & Encrypted Outbox',
          detail:
            'All MySQL queries use parameterized mysql2/promise statements with zero dynamic SQL, Helmet security headers, proxy-aware rate limiting, and SHA-256 email suppression indexing.',
        },
      ],
      matrix: [
        { area: 'Session & CSRF', implementation: 'httpOnly SameSite=Strict JWT + timingSafeEqual double-submit cookie', threat: 'XSS token theft & cross-site admin forgery' },
        { area: 'File & Archive Uploads', implementation: 'Extension + MIME + magic bytes + UUID outside webroot + zip-slip guard', threat: 'Webshell upload, path traversal & zip-bombs' },
        { area: 'SQL Injection & Input', implementation: 'Strict Zod payload validation + parameterized mysql2/promise queries', threat: 'Relational injection & malformed schema input' },
        { area: 'Account Takeover & Reset', implementation: 'bcrypt (12 rounds), 5-attempt lockout, user-only email OTP/reset delivery', threat: 'Credential stuffing & exposed reset links' },
      ],
    },
    stack: [
      {
        group: 'Frontend & Portals',
        items: [
          { name: 'HTML5 / CSS3 / JS', detail: '15 modular public & portal views' },
          { name: 'Private Admin UI', detail: '9 live DB-backed ops modules' },
          { name: 'QR & EVV Station', detail: 'Shift clock & credential portal' },
        ],
      },
      {
        group: 'Backend & Workers',
        items: [
          { name: 'Node.js + Express', detail: '11 route modules · 132 endpoints' },
          { name: 'Shift Lifecycle Daemon', detail: 'Embedded transition runner' },
          { name: 'Outbox Mail Worker', detail: 'Resend & Brevo HTTPS adapters' },
        ],
      },
      {
        group: 'Database & Storage',
        items: [
          { name: 'MySQL (Aiven TLS)', detail: '21 normalized tables over ca.pem' },
          { name: 'mysql2/promise', detail: 'Strict parameterized pool' },
          { name: 'Private Upload Vault', detail: 'Resumes, credentials & contracts' },
        ],
      },
      {
        group: 'Security & Testing',
        items: [
          { name: 'Helmet + CORS + CSRF', detail: 'Timing-safe headers & nonces' },
          { name: 'Zod + Multer + AdmZip', detail: '3-layer upload & zip guards' },
          { name: 'Node Test Runner', detail: '7 security & E2E suites' },
        ],
      },
    ],
    features: {
      modules: [
        {
          tag: 'DISPATCH & EVV',
          title: 'Surge Staffing & Shift Lifecycle',
          bullets: [
            'Single and bulk emergency staffing request intake for healthcare facilities',
            'Automated facility rate card matching and clinician roster assignment',
            'Open-shift claiming with duplicate-claim filtering and EVV punch verification',
          ],
        },
        {
          tag: 'ATS & CREDENTIALS',
          title: 'Hiring Pipeline & Compliance Vault',
          bullets: [
            'Candidate application intake with 3-layer resume inspection (10MB cap)',
            'Unique roster code provisioning and automated hired credential emails',
            'Clinician document vault for certifications, avatars, and signed contracts',
          ],
        },
        {
          tag: 'MAIL & AUDIT',
          title: 'Encrypted Mail Desk & Governance',
          bullets: [
            'Versioned email templates, inbound webhook handling, and suppression lists',
            'Live telemetry, audit logs, and CSV export strictly backed by MySQL data',
            'Deployment support across Render, Aiven MySQL, Cloudflare, and Hostinger',
          ],
        },
      ],
      roles: [
        { role: 'FACILITY CLIENT', scope: 'Staffing Orders & Portal', capabilities: 'Submit single or bulk clinical requests, inspect assigned shift fulfillment and invoices.' },
        { role: 'CLINICIAN / STAFF', scope: 'Shifts & Credentials', capabilities: 'Claim open shifts, execute EVV punches, upload compliance credentials, reset passwords securely.' },
        { role: 'ADMIN / SUPERADMIN', scope: 'Private Ops Console', capabilities: 'Dispatch requests, manage rosters/rate cards, review resumes, run mail desk and audit logs.' },
      ],
    },
    outcomes: {
      summary:
        'Transformed an agency prototype into an audited, mock-free production healthcare staffing platform featuring 132 verified API endpoints, strict authentication isolation, hardened file handling, and 7 automated security test suites.',
      highlights: [
        '15 views, 11 route modules, 132 REST endpoints, and 21 MySQL tables wired end-to-end with zero mock fixtures',
        '7 automated test suites covering admin OTP auth, avatar security, file resolution, mailer security, hiring E2E, and ZIP defenses',
        'Fail-closed JWT startup guards, timing-safe double-submit CSRF, and 3-layer magic-byte upload inspection deployed cleanly',
      ],
    },
  },
  {
    id: 'aegispay',
    index: '03',
    title: 'AegisPay — Zero-Trust Treasury Portal',
    shortTitle: 'AegisPay',
    transitionLabel: 'CASE // AEGISPAY',
    kicker: 'CASE STUDY 03 / FINTECH ARCHITECTURE · 2026',
    status: 'COMPLETED · AUDITED',
    category: 'web sec',
    liveUrl: null,
    liveLabel: null,
    tagline:
      'Multi-currency corporate treasury platform combining sub-15ms edge-streamed analytics with hardware FIDO2 Passkey step-up signing, strict CSP-nonce isolation, and OWASP ASVS L2 compliance.',
    meta: [
      { label: 'Role', value: 'Lead Frontend & AppSec Architect' },
      { label: 'Year', value: '2026' },
      { label: 'Discipline', value: 'Web Engineering × AppSec' },
      { label: 'Compliance', value: 'OWASP ASVS Level 2' },
      { label: 'Latency', value: '14ms Median Edge TTFB' },
    ],
    metrics: [
      { value: '14', suffix: 'ms', label: 'Median Edge TTFB' },
      { value: '100', suffix: '', label: 'Lighthouse Performance' },
      { value: '0', suffix: '', label: 'CLS Layout Shift' },
      { value: '2', suffix: '', label: 'WebAuthn Factors' },
    ],
    gallery: [
      {
        title: 'Treasury Architecture Hero Plate',
        route: 'aegispay.app/',
        badge: 'VISUAL PLATE',
        caption:
          'Conceptual visual plate representing isolated signing vaults and multi-currency liquidity corridors.',
        kind: 'image',
        src: 'assets/project-fintech.jpg',
        alt: 'AegisPay architectural glass and titanium visual plate',
        fit: 'cover',
      },
      {
        title: 'Multi-Currency Liquidity Cockpit',
        route: 'aegispay.app/treasury',
        badge: 'UI PREVIEW',
        caption:
          'Edge-streamed treasury overview tracking real-time FX balances, pending dual-custody wire approvals, and policy thresholds.',
        kind: 'mockup',
        mockup: {
          layout: 'dashboard',
          brand: 'AEGISPAY // TREASURY',
          nav: ['Balances', 'Transfers', 'Signers', 'Policies', 'Audit Log'],
          heading: 'Global Liquidity & FX Corridors',
          subheading: 'Edge RSC stream active · 14ms TTFB · CSP Nonce Enforced',
          kpis: [
            { label: 'USD Operating Vault', value: '$4,280,910', note: 'Dual-signature required' },
            { label: 'EUR SEPA Reserve', value: '€1,940,000', note: 'Auto-rebalanced' },
            { label: 'GBP Clearing Pool', value: '£865,400', note: 'Instant Faster Payments' },
          ],
          items: [
            { title: 'Wire #TX-9042 · AWS EMEA', meta: 'Initiated by Treasury Ops · Policy Tier 2', tag: 'AWAITING FIDO2 STEP-UP', value: '$148,500' },
            { title: 'FX Hedge Swap USD → EUR', meta: 'Executed via Institutional Liquidity Desk', tag: 'SETTLED · IDEMPOTENT', value: '$500,000' },
            { title: 'Supplier Batch #B-419', meta: '18 Verified Beneficiaries', tag: 'APPROVED (2/2 SIGNERS)', value: '€92,300' },
          ],
        },
      },
      {
        title: 'FIDO2 Hardware Passkey Step-Up',
        route: 'aegispay.app/sign/tx-9042',
        badge: 'UI PREVIEW',
        caption:
          'Zero-trust transaction signing drawer binding cryptographic WebAuthn assertions to an idempotent transfer payload hash.',
        kind: 'mockup',
        mockup: {
          layout: 'checkout',
          brand: 'AEGISPAY // SIGNER',
          nav: ['Payload Review', 'Policy Check', 'Hardware Key', 'Broadcast'],
          heading: 'Out-of-Band Transfer Authorization',
          subheading: 'Origin-bound WebAuthn challenge prevents MITM and session replay.',
          panel: {
            title: 'Cryptographic Transfer Manifest',
            rows: [
              { k: 'Transfer Reference', v: 'TX-9042-LIVE' },
              { k: 'Idempotency Key', v: 'idem_8f31c902a14d' },
              { k: 'Beneficiary Verification', v: 'IBAN Match · Signed' },
              { k: 'CSP Execution Context', v: 'strict-dynamic + nonce' },
              { k: 'Transfer Amount', v: '$148,500.00 USD' },
            ],
            code: 'FIDO2 · YUBIKEY ASSERTION',
            action: 'Touch Authenticator to Sign →',
          },
        },
      },
      {
        title: 'Immutable Signing & Policy Audit',
        route: 'aegispay.app/security/audit',
        badge: 'UI PREVIEW',
        caption:
          'Tamper-evident ledger capturing key attestations, geolocation anomalies, and strict CSP violation telemetry.',
        kind: 'mockup',
        mockup: {
          layout: 'table',
          brand: 'AEGISPAY // AUDIT LOG',
          nav: ['Events', 'CSP Reports', 'Key Registry'],
          heading: 'Security Event & Key Attestation Stream',
          subheading: 'Signed audit trail retained for compliance inspection.',
          items: [
            { title: 'WEBAUTHN_ASSERT_OK', meta: 'Signer: CFO Hardware Key #02 · Origin verified', tag: 'PASS', value: '12ms' },
            { title: 'IDEMPOTENCY_DEDUP_HIT', meta: 'Duplicate wire retry suppressed safely', tag: 'GUARDED', value: 'HTTP 409' },
            { title: 'CSP_NONCE_ROTATED', meta: 'Per-request 128-bit cryptographic nonce issued', tag: 'ACTIVE', value: '200 OK' },
            { title: 'POLICY_THRESHOLD_CHECK', meta: 'Transfers > $50k routed to 2-of-3 quorum', tag: 'ENFORCED', value: 'Tier 2' },
          ],
        },
      },
    ],
    overview: {
      challenge:
        'High-value corporate treasury portals often suffer sluggish client-side hydration waterfalls alongside weak bearer-session authorization where a single XSS vector or stolen cookie can initiate irreversible financial wires.',
      solution:
        'Built a streaming Next.js App Router treasury application backed by typed RPC contracts, per-request CSP nonces, idempotent mutation keys, and mandatory FIDO2 WebAuthn hardware re-authentication on every fund movement.',
      objectives: [
        'Achieve sub-15ms edge TTFB and 100 Lighthouse Performance without layout shifts',
        'Bind transfer mutations to cryptographic FIDO2 WebAuthn origin challenges',
        'Eliminate inline script injection risks with strict nonce-based Content-Security-Policy',
        'Guarantee zero duplicate settlements via atomic server-side idempotency keys',
      ],
    },
    architecture: {
      summary:
        'Edge middleware generates per-request CSP nonces and validates device posture before React Server Components stream regional FX state and ledger slices over typed RPC boundaries.',
      layers: [
        { tag: 'LAYER 01', name: 'Edge Security Proxy', detail: 'Per-request CSP nonce injection, HSTS, geo-velocity checks, token validation' },
        { tag: 'LAYER 02', name: 'Streaming RSC Shell', detail: 'Incremental React Suspense telemetry with zero layout shift (CLS 0)' },
        { tag: 'LAYER 03', name: 'Typed RPC & Quorum', detail: 'End-to-end schema contracts, idempotency lock table, dual-approval workflows' },
        { tag: 'LAYER 04', name: 'Settlement & KMS', detail: 'WebAuthn challenge verifier, HSM signing adapter, append-only ledger' },
      ],
      subsystems: [
        { tag: 'CRYPTOGRAPHY', title: 'WebAuthn Assertion Binding', detail: 'Server challenges hash beneficiary account, currency, and exact cent amount into the FIDO2 signature payload.' },
        { tag: 'PERFORMANCE', title: 'Zero-Waterfall Edge Streaming', detail: 'Parallel RSC queries stream treasury KPIs immediately while secondary ledgers hydrate progressively.' },
        { tag: 'RELIABILITY', title: 'Atomic Idempotency Guards', detail: 'Every transfer request carries a UUIDv7 idempotency key preventing double-execution on flaky networks.' },
        { tag: 'HARDENING', title: 'Strict Nonce CSP Engine', detail: 'Blocks inline scripts and unauthorized third-party origins with real-time report-to telemetry.' },
      ],
      flowTitle: 'Zero-Trust Wire Execution Pipeline',
      flowSteps: [
        { step: '01', title: 'Edge Request & Nonce', detail: 'Middleware issues a fresh 128-bit CSP nonce and validates active session claims before rendering.' },
        { step: '02', title: 'Draft & Policy Check', detail: 'RPC validates FX bounds, beneficiary allowlists, and flags transactions needing secondary quorum.' },
        { step: '03', title: 'FIDO2 Challenge', detail: 'Hardware passkey signs the canonical transaction digest anchored to the exact HTTPS origin.' },
        { step: '04', title: 'Idempotent Settlement', detail: 'Ledger locks funds atomically, executes settlement rail, and emits immutable audit receipts.' },
      ],
    },
    security: {
      summary:
        'Verified against OWASP ASVS Level 2 controls, isolating browser execution contexts from sensitive signing primitives.',
      controls: [
        { domain: 'AUTHENTICATION', title: 'FIDO2 Hardware Step-Up', detail: 'Phishing-resistant public-key step-up mandatory for wire releases, beneficiary edits, and API key creation.' },
        { domain: 'BROWSER SANDBOX', title: 'strict-dynamic CSP Nonces', detail: 'Eliminates unsafe-inline and unsafe-eval across the entire treasury UI surface.' },
        { domain: 'MUTATION SAFETY', title: 'Idempotency & Replay Locks', detail: 'Single-use cryptographic challenges paired with atomic database idempotency constraints.' },
        { domain: 'AUDITABILITY', title: 'Immutable Compliance Ledger', detail: 'Structured security event logs linking every transfer to key attestation metadata.' },
      ],
      matrix: [
        { area: 'XSS & Script Injection', implementation: 'Per-request CSP nonce + strict-dynamic + zero unsafe sinks', threat: 'Malicious script DOM hijacking' },
        { area: 'Session Hijacking', implementation: 'Phishing-resistant WebAuthn step-up on state-changing routes', threat: 'Stolen session replay for wires' },
        { area: 'Duplicate Wires', implementation: 'Client UUIDv7 + unique Postgres idempotency constraint', threat: 'Network retry double-spend' },
        { area: 'CSRF / Cross-Origin', implementation: 'SameSite=Strict cookies + Fetch Metadata Sec-Fetch-Site validation', threat: 'Cross-site request forgery' },
      ],
    },
    stack: [
      {
        group: 'Frontend & Runtime',
        items: [
          { name: 'Next.js App Router', detail: 'RSC streaming architecture' },
          { name: 'TypeScript', detail: 'Strict discriminated unions' },
          { name: 'Tailwind CSS', detail: 'Zero-runtime atomic styles' },
        ],
      },
      {
        group: 'Security & Auth',
        items: [
          { name: 'WebAuthn / FIDO2', detail: 'Hardware passkey step-up' },
          { name: 'Edge CSP Nonces', detail: 'Dynamic header injection' },
          { name: 'OWASP ASVS L2', detail: 'Verification baseline' },
        ],
      },
      {
        group: 'API & Persistence',
        items: [
          { name: 'Typed RPC', detail: 'Validated contract boundary' },
          { name: 'PostgreSQL', detail: 'Serializable ledger locks' },
          { name: 'Edge Middleware', detail: '14ms median TTFB' },
        ],
      },
    ],
    features: {
      modules: [
        {
          tag: 'TREASURY',
          title: 'Multi-Currency Liquidity Desk',
          bullets: ['Real-time USD, EUR, and GBP reserve visibility', 'Automated policy routing above threshold caps', 'Instant IBAN & beneficiary allowlist checks'],
        },
        {
          tag: 'APPROVALS',
          title: '2-of-3 Quorum Signing',
          bullets: ['Sequential hardware key attestations', 'Tamper-evident manifest digest preview', 'Complete signer IP & device audit trail'],
        },
      ],
      roles: [
        { role: 'TREASURY OPS', scope: 'Drafting & Monitoring', capabilities: 'Inspect balances, stage batch payouts, monitor FX corridors.' },
        { role: 'APPROVER / CFO', scope: 'FIDO2 Quorum Signer', capabilities: 'Authorize Tier 2 high-value transfers via hardware passkeys.' },
        { role: 'AUDITOR', scope: 'Read-Only Compliance', capabilities: 'Inspect cryptographically signed audit logs and CSP violation reports.' },
      ],
    },
    outcomes: {
      summary:
        'Combined institutional-grade browser security with top-percentile web performance, clearing OWASP ASVS L2 verification with zero layout shift and 14ms median edge delivery.',
      highlights: [
        '14ms median edge TTFB and 100 Lighthouse Performance score verified',
        'Phishing-resistant FIDO2 step-up enforced across 100% of external wire mutations',
        'Zero unsafe-inline exceptions under automated CSP telemetry audits',
      ],
    },
  },
  {
    id: 'sentinel',
    index: '04',
    title: 'Sentinel — Attack Surface Monitor',
    shortTitle: 'Sentinel',
    transitionLabel: 'CASE // SENTINEL',
    kicker: 'CASE STUDY 04 / SECURITY TOOLING · 2026',
    status: 'COMPLETED · ACTIVE LAB',
    category: 'sec',
    liveUrl: null,
    liveLabel: null,
    tagline:
      'Continuous external reconnaissance and attack-surface telemetry engine built in Go, alerting engineering teams within seconds of shadow subdomains, TLS certificate drift, misconfigured headers, or exposed API secrets.',
    meta: [
      { label: 'Role', value: 'Security Systems Engineer' },
      { label: 'Year', value: '2026' },
      { label: 'Discipline', value: 'Cybersecurity × SIEM' },
      { label: 'Mode', value: 'Passive & Non-Intrusive Recon' },
      { label: 'Engine', value: 'Concurrent Go + WebSockets' },
    ],
    metrics: [
      { value: '12', suffix: 's', label: 'Mean Alert Latency' },
      { value: '100', suffix: '%', label: 'Zero-Credential Passive Recon' },
      { value: '24', suffix: '/7', label: 'TLS & DNS Drift Polling' },
      { value: '6', suffix: '', label: 'Header & Secret Detectors' },
    ],
    gallery: [
      {
        title: 'Security Vault Core Plate',
        route: 'sentinel.lab/',
        badge: 'VISUAL PLATE',
        caption:
          'Visual plate representing layered external perimeter inspection and zero-trust telemetry ingestion.',
        kind: 'image',
        src: 'assets/project-vault.jpg',
        alt: 'Sentinel interlocking smoked-glass perimeter vault plate',
        fit: 'cover',
      },
      {
        title: 'Live Attack Surface Telemetry',
        route: 'sentinel.lab/telemetry',
        badge: 'UI PREVIEW',
        caption:
          'Real-time WebSocket command console surfacing newly resolved DNS assets, expiring certificates, and header regressions.',
        kind: 'mockup',
        mockup: {
          layout: 'dashboard',
          brand: 'SENTINEL // TELEMETRY',
          nav: ['Surface Map', 'Drift Alerts', 'TLS Matrix', 'Webhooks'],
          heading: 'External Perimeter Posture',
          subheading: 'Go worker pool active · 12s alert SLA · Zero active exploitation',
          kpis: [
            { label: 'Monitored Domains', value: '148', note: 'Across 4 cloud edge zones' },
            { label: 'Open Drift Findings', value: '03', note: '2 Low · 1 Medium' },
            { label: 'Header Compliance', value: '98.4%', note: 'CSP / HSTS / XFO' },
          ],
          items: [
            { title: 'staging-api.edge.internal', meta: 'New A-record detected via CT log monitor', tag: 'NEW ASSET', value: '14s ago' },
            { title: 'cdn-assets.prod.domain', meta: 'Missing Strict-Transport-Security max-age', tag: 'HEADER DRIFT', value: 'MEDIUM' },
            { title: 'auth.partner-portal.io', meta: 'TLS 1.3 leaf expires in 14 days', tag: 'CERT EXPIRY', value: 'RENEWAL QUEUED' },
          ],
        },
      },
      {
        title: 'Drift & Header Diff Queue',
        route: 'sentinel.lab/alerts',
        badge: 'UI PREVIEW',
        caption:
          'Deduplicated finding queue prioritizing shadow endpoints, CNAME dangling candidates, and permissive CORS origins.',
        kind: 'mockup',
        mockup: {
          layout: 'table',
          brand: 'SENTINEL // ALERTS',
          nav: ['Critical', 'Headers', 'DNS/CT', 'Suppressed'],
          heading: 'Prioritized Drift Queue',
          subheading: 'PostgreSQL time-series diff against last verified baseline.',
          items: [
            { title: 'Permissive CORS Origin Reflect', meta: 'GET /api/v1/profile echoed arbitrary Origin header', tag: 'HIGH', value: 'Dispatched' },
            { title: 'Missing CSP Frame-Ancestors', meta: 'Legacy /embed route dropped clickjacking policy', tag: 'MEDIUM', value: 'Acknowledged' },
            { title: 'Exposed Source Map Artifact', meta: 'Public .js.map discovered on staging CDN bucket', tag: 'LOW', value: 'Resolved' },
            { title: 'CT Log Subdomain Discovery', meta: 'dev-pay-v2 issued Let’s Encrypt certificate', tag: 'INFO', value: 'Baselined' },
          ],
        },
      },
      {
        title: 'TLS & Security Header Inspector',
        route: 'sentinel.lab/inspector',
        badge: 'UI PREVIEW',
        caption:
          'Side-by-side baseline comparison showing exact cipher suite, SAN list, and HTTP security header posture for any endpoint.',
        kind: 'mockup',
        mockup: {
          layout: 'split',
          brand: 'SENTINEL // INSPECTOR',
          nav: ['Snapshot Diff', 'Webhook HMAC'],
          heading: 'Baseline vs Observed Diff',
          subheading: 'Automated check verifying production edge parity after deployment.',
          items: [
            { title: 'TLS Protocol & Cipher', meta: 'Expected: TLS 1.3 AEAD_AES_256_GCM', tag: 'MATCH', value: 'Verified' },
            { title: 'Content-Security-Policy', meta: 'Expected: default-src \'self\'; object-src \'none\'', tag: 'DRIFT', value: 'Diff Found' },
            { title: 'Webhook Signing Payload', meta: 'HMAC-SHA256 encrypted JSON alert payload', tag: 'SIGNED', value: '200 OK' },
          ],
        },
      },
    ],
    overview: {
      challenge:
        'Fast-moving deployment pipelines routinely introduce shadow subdomains, accidentally drop security headers during proxy refactors, or expose staging buckets weeks before scheduled annual penetration tests.',
      solution:
        'Engineered Sentinel in Go with bounded worker pools that perform continuous zero-credential passive reconnaissance, diffing DNS, CT logs, TLS chains, and response headers against known baselines and streaming alerts via WebSockets and signed SIEM webhooks.',
      objectives: [
        'Detect external DNS, CT-log, TLS, and HTTP header drift within seconds of deployment',
        'Operate strictly as zero-credential passive recon without intrusive payload fuzzing',
        'Persist historical baselines in PostgreSQL time-series tables for regression diffs',
        'Deliver encrypted, HMAC-signed webhook alerts scoped cleanly to role-based workspaces',
      ],
    },
    architecture: {
      summary:
        'High-concurrency Go scanner workers feed a deduplicating diff engine backed by PostgreSQL time-series tables, streaming live posture telemetry over WebSockets and encrypted SIEM webhooks.',
      layers: [
        { tag: 'LAYER 01', name: 'Go Worker Pool', detail: 'Rate-bounded concurrent DNS, CT log, TLS handshake & header probes' },
        { tag: 'LAYER 02', name: 'Baseline Diff Engine', detail: 'Fingerprints asset deltas to suppress noise and isolate real regressions' },
        { tag: 'LAYER 03', name: 'PostgreSQL Time-Series', detail: 'Stores immutable historical snapshots and RBAC audit trails' },
        { tag: 'LAYER 04', name: 'WebSocket & SIEM Hooks', detail: 'Real-time UI telemetry + HMAC-encrypted PagerDuty/Slack/SIEM dispatch' },
      ],
      subsystems: [
        { tag: 'CONCURRENCY', title: 'Adaptive Rate-Bounded Scanners', detail: 'Token-bucket schedulers prevent self-DoS against customer edges while keeping probe latency low.' },
        { tag: 'TELEMETRY', title: 'Event-Driven WebSocket Stream', detail: 'Pushes verified surface changes straight to active SecOps browser consoles without polling.' },
        { tag: 'DETECTION', title: 'Header & Secret Signature Rules', detail: 'Checks HSTS, CSP, CORS reflection, dangling CNAMEs, and exposed build-map artifacts.' },
        { tag: 'ALERTING', title: 'Encrypted SIEM Webhooks', detail: 'Outlines exact regression diff with HMAC signature verification and replay timestamps.' },
      ],
      flowTitle: 'Continuous Drift Detection Pipeline',
      flowSteps: [
        { step: '01', title: 'Passive Discovery', detail: 'Ingests Certificate Transparency logs and authorized apex DNS zones.' },
        { step: '02', title: 'Lightweight Probe', detail: 'Collects TLS chain metadata, cipher posture, and HTTP response headers within strict rate budgets.' },
        { step: '03', title: 'Delta Comparison', detail: 'Compares snapshot hashes against stored PostgreSQL baselines to detect drift or new assets.' },
        { step: '04', title: 'Signed Dispatch', detail: 'Streams telemetry to WebSocket dashboard and dispatches encrypted SIEM webhook alerts.' },
      ],
    },
    security: {
      summary:
        'Designed with minimal privilege: Sentinel inspects only public perimeter metadata without storing target production credentials.',
      controls: [
        { domain: 'LEAST PRIVILEGE', title: 'Zero-Credential Passive Recon', detail: 'Operates entirely on public DNS, TLS, CT, and HTTP metadata — zero target secrets needed.' },
        { domain: 'WEBHOOK SECURITY', title: 'Encrypted HMAC Alerting', detail: 'Alerts are signed with rotating HMAC-SHA256 secrets and timestamp tolerances to block spoofing.' },
        { domain: 'WORKSPACE ISOLATION', title: 'Role-Scoped Audit Trails', detail: 'Every baseline update, mute rule, and alert acknowledgment is logged per workspace role.' },
        { domain: 'SSRF PREVENTION', title: 'Egress IP Allowlist Filters', detail: 'Scanner probes reject private RFC1918, loopback, and cloud metadata IP ranges before dialing.' },
      ],
      matrix: [
        { area: 'Internal Network SSRF', implementation: 'Strict CIDR blocklist on resolved DNS IPs before HTTP/TLS dial', threat: 'Cloud metadata probing via custom targets' },
        { area: 'Alert Spoofing', implementation: 'HMAC-SHA256 webhook signatures + 5-min replay window', threat: 'Forged incident alerts' },
        { area: 'Scanner Flood', implementation: 'Per-domain token bucket & backoff concurrency limits', threat: 'Unintended target edge exhaustion' },
        { area: 'Multi-Tenant Access', implementation: 'RBAC-scoped asset ownership & immutable audit logs', threat: 'Cross-team telemetry leakage' },
      ],
    },
    stack: [
      {
        group: 'Core Engine',
        items: [
          { name: 'Go', detail: 'Concurrent goroutine scanners' },
          { name: 'net/http & crypto/tls', detail: 'Zero-bloat handshake probes' },
          { name: 'WebSockets', detail: 'Live posture streaming' },
        ],
      },
      {
        group: 'Storage & SIEM',
        items: [
          { name: 'PostgreSQL', detail: 'Time-series asset snapshots' },
          { name: 'HMAC Webhooks', detail: 'Encrypted SIEM dispatch' },
          { name: 'RBAC Audit Log', detail: 'Scoped governance records' },
        ],
      },
      {
        group: 'Detectors',
        items: [
          { name: 'DNS / CT Logs', detail: 'Shadow asset discovery' },
          { name: 'TLS Drift', detail: 'Expiry & weak cipher checks' },
          { name: 'Header Linter', detail: 'CSP, HSTS & CORS verification' },
        ],
      },
    ],
    features: {
      modules: [
        {
          tag: 'DISCOVERY',
          title: 'CT Log & Subdomain Telemetry',
          bullets: ['Tracks newly issued certificates in near real time', 'Flags dangling DNS CNAMEs before subdomain takeover', 'Maintains diffable inventory per environment'],
        },
        {
          tag: 'VERIFICATION',
          title: 'Header & Policy Regression Alerts',
          bullets: ['Continuous checks on CSP, HSTS, Frame-Ancestors, and CORS', 'Flags accidental source map or debug endpoint exposure', 'One-click baseline approval workflow'],
        },
      ],
      roles: [
        { role: 'SECOPS ANALYST', scope: 'Triage & Baselines', capabilities: 'Inspect perimeter findings, approve legitimate assets, trigger re-scans.' },
        { role: 'PLATFORM ADMIN', scope: 'Scopes & Webhooks', capabilities: 'Register authorized apex domains, configure encrypted SIEM webhook targets.' },
        { role: 'VIEWER', scope: 'Read-Only Posture', capabilities: 'Review domain health scores and resolved drift history.' },
      ],
    },
    outcomes: {
      summary:
        'Shrank external attack-surface detection windows from quarterly manual reviews down to continuous sub-15-second baseline alerts.',
      highlights: [
        '12-second mean alert latency for new DNS/TLS or header regressions',
        'Zero intrusive scanning footprint through strictly passive and rate-bounded probes',
        'Clean historical diff logs accelerating post-incident root-cause verification',
      ],
    },
  },
  {
    id: 'kinetix',
    index: '05',
    title: 'Kinetix — Motion UI System',
    shortTitle: 'Kinetix',
    transitionLabel: 'CASE // KINETIX',
    kicker: 'CASE STUDY 05 / DESIGN SYSTEM · 2025',
    status: 'COMPLETED · OPEN SPEC',
    category: 'web',
    liveUrl: null,
    liveLabel: null,
    tagline:
      'Zero-dependency Vanilla TypeScript scroll choreography and accessible component primitives engineered for 60fps editorial web launches with strict Trusted Types safety and full WCAG AA reduced-motion parity.',
    meta: [
      { label: 'Role', value: 'Design Systems & UI Engineer' },
      { label: 'Year', value: '2025' },
      { label: 'Discipline', value: 'Frontend Engineering' },
      { label: 'Runtime Footprint', value: '4.8 KB Gzipped · Zero Deps' },
      { label: 'Accessibility', value: 'WCAG 2.1 AA Compliant' },
    ],
    metrics: [
      { value: '60', suffix: 'fps', label: 'Compositor Frame Lock' },
      { value: '4.8', suffix: 'KB', label: 'Gzipped Core Runtime' },
      { value: '0', suffix: '', label: 'External Dependencies' },
      { value: '100', suffix: '%', label: 'Reduced Motion Parity' },
    ],
    gallery: [
      {
        title: 'Motion Tokens & Easing Curves',
        route: 'kinetix.ui/tokens',
        badge: 'UI PREVIEW',
        caption:
          'Design-token registry pairing CSS Custom Properties with compositor-safe transform/opacity curves and spring-lerp constants.',
        kind: 'mockup',
        mockup: {
          layout: 'tokens',
          brand: 'KINETIX // DESIGN SYSTEM',
          nav: ['Motion Tokens', 'Primitives', 'Choreography', 'A11y Matrix'],
          heading: 'Compositor-Safe Motion Grammar',
          subheading: 'Every primitive animates exclusively via transform and opacity on GPU layers.',
          kpis: [
            { label: '--ease-expo', value: '0.16, 1, 0.3, 1', note: 'Editorial reveal curve' },
            { label: '--ease-curtain', value: '0.77, 0, 0.175, 1', note: 'Full-bleed shutter wipe' },
            { label: 'Frame Budget', value: '< 4.2ms', note: 'Zero layout thrashing' },
          ],
          items: [
            { title: 'kx-reveal (Intersection + RAF fallback)', meta: 'Staggered offset entrance without clip traps', tag: 'CORE', value: '0.9 KB' },
            { title: 'kx-sticky-expand (Scroll-Linked Stage)', meta: 'Smooth lerp frame expansion on desktop & mobile', tag: 'HERO', value: '1.6 KB' },
            { title: 'kx-curtain (Bidirectional View Wipe)', meta: 'Up/down directional page handoff engine', tag: 'ROUTER', value: '1.2 KB' },
          ],
        },
      },
      {
        title: 'Accessible Primitive Gallery',
        route: 'kinetix.ui/primitives',
        badge: 'UI PREVIEW',
        caption:
          'Keyboard-navigable accordions, segmented filters, focus-trapped drawers, and buttons built with DOM-safe node builders.',
        kind: 'mockup',
        mockup: {
          layout: 'catalog',
          brand: 'KINETIX // PRIMITIVES',
          nav: ['All', 'Navigation', 'Overlays', 'Feedback'],
          heading: 'Zero-Sink Component Primitives',
          subheading: 'Strict Trusted Types compliance — textContent & DocumentFragment only.',
          filters: ['Disclosure', 'Segmented Bar', 'Focus Drawer', 'Scroll Ring'],
          items: [
            { title: 'Accordion Disclosure', meta: 'aria-expanded + smooth CSS grid-row interpolation', tag: 'WCAG AA', value: '420 B' },
            { title: 'Focus-Trapped Dialog', meta: 'ESC / backdrop dismissal + scroll lock restore', tag: 'WCAG AA', value: '680 B' },
            { title: 'Circular Scroll Indicator', meta: 'SVG dashoffset ring + dark-surface inversion', tag: '60 FPS', value: '510 B' },
            { title: 'Segmented Filter Group', meta: 'Instant category state + reveal re-scheduler', tag: 'RESPONSIVE', value: '390 B' },
          ],
        },
      },
      {
        title: '60fps Scroll Choreography Lab',
        route: 'kinetix.ui/lab',
        badge: 'UI PREVIEW',
        caption:
          'Live interpolation telemetry reading container bounds once per frame to prevent synchronous layout reflows.',
        kind: 'mockup',
        mockup: {
          layout: 'split',
          brand: 'KINETIX // TELEMETRY',
          nav: ['Frame Profiler', 'Reduced Motion'],
          heading: 'Read-Then-Write Frame Loop',
          subheading: 'Batches getBoundingClientRect() reads ahead of style writes.',
          items: [
            { title: 'Layout Shift (CLS)', meta: 'Pinned container pre-reserves aspect height', tag: 'PASS', value: '0.000' },
            { title: 'Long Task Count', meta: 'Zero main-thread stalls over 50ms during scroll', tag: 'PASS', value: '0 Tasks' },
            { title: 'Reduced Motion Mode', meta: 'Collapses lerp immediately when OS preference is set', tag: 'WCAG 2.3.3', value: '100%' },
          ],
        },
      },
      {
        title: 'DOM Security & Accessibility Audit',
        route: 'kinetix.ui/audit',
        badge: 'UI PREVIEW',
        caption:
          'Automated CI matrix verifying zero innerHTML sinks, contrast ratios >= 4.5:1, and full keyboard traversal.',
        kind: 'mockup',
        mockup: {
          layout: 'table',
          brand: 'KINETIX // CI MATRIX',
          nav: ['Trusted Types', 'Contrast', 'Keyboard'],
          heading: 'Automated Quality Gates',
          subheading: 'Enforced on every component release.',
          items: [
            { title: 'Trusted Types Policy', meta: 'Zero innerHTML, outerHTML, or document.write calls', tag: 'VERIFIED', value: '0 Sinks' },
            { title: 'Contrast Ratio (Light Surface)', meta: '#111113 ink on #fafafa gallery canvas (18.4:1)', tag: 'AAA', value: '18.4:1' },
            { title: 'Keyboard Operability', meta: 'Full Tab, Enter, Space, Arrow, and Escape parity', tag: 'WCAG AA', value: '100%' },
            { title: 'Zero-JS Progressive Fallback', meta: 'All elements remain readable without runtime class', tag: 'RESILIENT', value: 'PASS' },
          ],
        },
      },
    ],
    overview: {
      challenge:
        'Editorial sites often bundle heavy 80KB+ animation libraries that introduce hydration stalls, layout thrashing on mobile browsers, unsafe DOM string injection patterns, and disorienting motion for reduced-motion users.',
      solution:
        'Designed Kinetix as a 4.8KB zero-dependency Vanilla TypeScript and CSS Custom Property system featuring GPU-only animations, read-then-write frame scheduling, progressive enhancement, and strict Trusted Types compliance.',
      objectives: [
        'Lock scroll-linked choreography cleanly to 60fps across desktop and mobile viewports',
        'Eliminate third-party animation bundle bloat with a 4.8KB Vanilla TypeScript core',
        'Prevent DOM XSS classes via strict Trusted Types compatibility and zero innerHTML sinks',
        'Guarantee full usability without JS and full parity under prefers-reduced-motion',
      ],
    },
    architecture: {
      summary:
        'Clean separation between CSS Custom Property motion curves and a tiny TypeScript frame scheduler that observes intersections and synchronizes scroll-linked transforms.',
      layers: [
        { tag: 'LAYER 01', name: 'CSS Motion Tokens', detail: 'Easing curves, durations, and state classes animated on compositor layers' },
        { tag: 'LAYER 02', name: 'Intersection & Fallback', detail: 'IntersectionObserver paired with immediate viewport and scroll fallbacks' },
        { tag: 'LAYER 03', name: 'RAF Lerp Scheduler', detail: 'Batches geometry reads before transform writes with convergence snapping' },
        { tag: 'LAYER 04', name: 'A11y & DOM Adapter', detail: 'ARIA state management, focus restoration, and zero-innerHTML node helpers' },
      ],
      subsystems: [
        { tag: 'CORE RUNTIME', title: 'Batched Scroll Interpolator', detail: 'Damped linear interpolation converges cleanly to exact target values with automatic settle detection.' },
        { tag: 'PROGRESSIVE UI', title: 'Graceful No-JS Resilience', detail: 'Hidden reveal states apply only when runtime readiness attaches a root marker class.' },
        { tag: 'ACCESSIBILITY', title: 'Motion & Focus Respect', detail: 'Automatically disables curtain wipes and lerp delays when prefers-reduced-motion is active.' },
        { tag: 'HARDENING', title: 'Trusted Types Cleanliness', detail: 'Constructs SVG rings and banners strictly via createElementNS and textContent.' },
      ],
      flowTitle: 'Frame-Synchronized Choreography Cycle',
      flowSteps: [
        { step: '01', title: 'Token Resolution', detail: 'Reads responsive breakpoint padding and prefers-reduced-motion media query.' },
        { step: '02', title: 'Visibility Sweep', detail: 'Reveals in-viewport and above-fold nodes immediately without waiting on observer lag.' },
        { step: '03', title: 'Lerp Tick', detail: 'Computes normalized scroll ratio and applies GPU translate3d / scale matrices.' },
        { step: '04', title: 'Clean Settle', detail: 'Releases will-change memory hints and clears temporary stagger delays once settled.' },
      ],
    },
    security: {
      summary:
        'Frontend engineering security focused on DOM XSS elimination, Trusted Types readiness, and safe dependency hygiene.',
      controls: [
        { domain: 'DOM SAFETY', title: 'Zero innerHTML Sinks', detail: 'All dynamic DOM trees use createElement, createElementNS, and textContent exclusively.' },
        { domain: 'SUPPLY CHAIN', title: 'Zero Runtime Dependencies', detail: 'Eliminates transitive npm supply-chain risk for client-facing UI infrastructure.' },
        { domain: 'CSP COMPATIBLE', title: 'Trusted Types & Clean Styles', detail: 'Requires zero inline script strings or eval; compatible with strict CSP nonces.' },
        { domain: 'ACCESSIBILITY', title: 'WCAG AA Verification', detail: 'Keyboard focus management, screen-reader landmarks, and high-contrast token pairs.' },
      ],
      matrix: [
        { area: 'DOM-Based XSS', implementation: 'Trusted Types safe builders; no HTML string concatenation', threat: 'Client-side script injection' },
        { area: 'Third-Party Bloat / Supply Chain', implementation: 'Zero external runtime packages', threat: 'Malicious dependency compromise' },
        { area: 'Vestibular Accessibility', implementation: 'Instant reduced-motion override in CSS & JS', threat: 'Motion sickness & barrier to access' },
        { area: 'Visual Trap Risk', implementation: 'Progressive .js-reveal class + fallback sweeps', threat: 'Permanent invisible UI states' },
      ],
    },
    stack: [
      {
        group: 'Core Language',
        items: [
          { name: 'Vanilla TypeScript', detail: 'Zero framework lock-in' },
          { name: 'CSS Custom Properties', detail: 'Themed motion tokens' },
          { name: 'SVG / ARIA', detail: 'Vector rings & semantics' },
        ],
      },
      {
        group: 'Browser APIs',
        items: [
          { name: 'IntersectionObserver', detail: 'Threshold-0 reveal triggers' },
          { name: 'requestAnimationFrame', detail: '60fps frame scheduling' },
          { name: 'MatchMedia', detail: 'Reduced-motion & pointer hooks' },
        ],
      },
      {
        group: 'Quality & Security',
        items: [
          { name: 'Trusted Types', detail: 'Safe DOM construction' },
          { name: 'WCAG 2.1 AA', detail: 'Contrast & keyboard checks' },
          { name: 'ES Modules', detail: 'Tree-shakeable 4.8KB output' },
        ],
      },
    ],
    features: {
      modules: [
        {
          tag: 'MOTION',
          title: 'Pinned Hero & Curtain Transitions',
          bullets: ['Sticky portrait/media expansion synced to scroll depth', 'Bidirectional page curtain transitions on overscroll', 'Circular SVG progress ring adapting to dark/light surfaces'],
        },
        {
          tag: 'COMPONENTS',
          title: 'Editorial Building Blocks',
          bullets: ['Segmented filter bars and category cards', 'Accessible accordions and modal lightboxes', 'Responsive grids scaling smoothly from 360px to 1440px+'],
        },
      ],
      roles: [
        { role: 'PRODUCT TEAM', scope: 'Token Adoption', capabilities: 'Drop-in CSS tokens and lightweight primitives without React version lock-in.' },
        { role: 'END USER', scope: 'Accessible UX', capabilities: 'Fluid 60fps interaction or instant static clarity under reduced motion.' },
      ],
    },
    outcomes: {
      summary:
        'Proven across production editorial launches including the choreography engine powering this portfolio, maintaining crisp 60fps responsiveness on mobile and desktop without external dependencies.',
      highlights: [
        'Zero external runtime dependencies (~4.8KB gzipped footprint)',
        '100% compositor-driven transforms maintaining smooth scroll on mid-range mobile devices',
        'Zero innerHTML sinks passing strict Trusted Types audits',
      ],
    },
  },
  {
    id: 'vanguard',
    index: '06',
    title: 'Vanguard — OAuth 2.1 & Session Gateway',
    shortTitle: 'Vanguard',
    transitionLabel: 'CASE // VANGUARD',
    kicker: 'CASE STUDY 06 / IDENTITY & IAM · 2025',
    status: 'COMPLETED · HARDENED',
    category: 'web sec',
    liveUrl: null,
    liveLabel: null,
    tagline:
      'Multi-tenant identity broker and session gateway built on Node.js Fastify and Redis, mitigating refresh-token theft, CSRF, and session hijacking across distributed microservices with sub-10ms edge introspection.',
    meta: [
      { label: 'Role', value: 'IAM & Backend Security Engineer' },
      { label: 'Year', value: '2025' },
      { label: 'Discipline', value: 'IAM × Backend Security' },
      { label: 'Standard', value: 'OAuth 2.1 Draft + PKCE' },
      { label: 'Latency', value: '< 10ms Token Introspection' },
    ],
    metrics: [
      { value: '9', suffix: 'ms', label: 'Edge Introspection p95' },
      { value: '100', suffix: '%', label: 'Mandatory S256 PKCE' },
      { value: '1', suffix: 'use', label: 'Refresh Rotation Policy' },
      { value: '0', suffix: '', label: 'Exposed JWT Secrets' },
    ],
    gallery: [
      {
        title: 'Identity Architecture Editorial Plate',
        route: 'vanguard.iam/',
        badge: 'VISUAL PLATE',
        caption:
          'Visual plate representing multi-tenant cryptographic session brokering and device-bound identity isolation.',
        kind: 'image',
        src: 'assets/project-vanguard.jpg',
        alt: 'Vanguard IAM Gateway editorial visual plate',
        fit: 'cover',
      },
      {
        title: 'Gateway Session Control Plane',
        route: 'vanguard.iam/console',
        badge: 'UI PREVIEW',
        caption:
          'Tenant control plane monitoring active OAuth 2.1 grants, refresh-token rotation families, and automatic reuse revocations.',
        kind: 'mockup',
        mockup: {
          layout: 'dashboard',
          brand: 'VANGUARD // IAM BROKER',
          nav: ['Tenants', 'Clients', 'Sessions', 'Revocations'],
          heading: 'Multi-Tenant Auth Telemetry',
          subheading: 'Fastify cluster + Redis Lua scripts · 9ms p95 introspection',
          kpis: [
            { label: 'Active Session Families', value: '18,420', note: 'Redis Ephemeral Store' },
            { label: 'Reuse Revocations (30d)', value: '14', note: 'Auto-terminated cleanly' },
            { label: 'Introspection p95', value: '8.7ms', note: 'Edge PoP cached JWKS' },
          ],
          items: [
            { title: 'Tenant: Acme Cloud Console', meta: 'PKCE S256 Enforced · Strict Redirect URI Match', tag: 'ACTIVE', value: '9,120 Users' },
            { title: 'Family #fam_441c Revoked', meta: 'Old refresh token replayed — entire token chain invalidated', tag: 'REUSE BLOCKED', value: '2ms Lock' },
            { title: 'Cookie Jar Partitioning', meta: '__Host- prefix + HttpOnly + SameSite=Lax/Strict', tag: 'ENFORCED', value: 'HTTPS Only' },
          ],
        },
      },
      {
        title: 'OAuth 2.1 + PKCE Exchange Trace',
        route: 'vanguard.iam/flows/pkce',
        badge: 'UI PREVIEW',
        caption:
          'Step-by-step protocol inspection verifying mandatory code_challenge=S256, exact redirect URI matching, and sender-constrained refresh grants.',
        kind: 'mockup',
        mockup: {
          layout: 'split',
          brand: 'VANGUARD // PROTOCOL',
          nav: ['Authorize Trace', 'Token Rotation'],
          heading: 'OAuth 2.1 Hardened Flow',
          subheading: 'Implicit grant and ROPC disabled globally across all tenants.',
          items: [
            { title: '1. Authorization Request', meta: 'Requires state + code_challenge_method=S256', tag: 'VALIDATED', value: 'Strict URI' },
            { title: '2. Code Exchange (POST /token)', meta: 'Verifies SHA-256(code_verifier) atomically in Redis', tag: 'ONE-TIME USE', value: '4ms' },
            { title: '3. Refresh Rotation + Anomaly Check', meta: 'Compares ASN/device fingerprint & revokes family on reuse', tag: 'ROTATED', value: 'Chain v4' },
          ],
        },
      },
      {
        title: 'Tenant Policy & Session Revocation',
        route: 'vanguard.iam/sessions',
        badge: 'UI PREVIEW',
        caption:
          'Instant security response matrix allowing admins or automated anomaly scorers to terminate compromised session trees immediately.',
        kind: 'mockup',
        mockup: {
          layout: 'table',
          brand: 'VANGUARD // SESSIONS',
          nav: ['Active Grants', 'Anomalies', 'JWKS Keys'],
          heading: 'Session Risk & Revocation Matrix',
          subheading: 'Instant propagation across downstream Fastify & microservice gateways.',
          items: [
            { title: 'ses_992a · Chrome / Windows', meta: 'Device fingerprint match · Token Gen #3', tag: 'HEALTHY', value: 'Score 0.04' },
            { title: 'ses_410f · Unknown CLI Agent', meta: 'IP ASN shift + refresh delay anomaly detected', tag: 'CHALLENGED', value: 'Score 0.78' },
            { title: 'ses_104b · Legacy Mobile App', meta: 'Token reuse triggered immediate family kill switch', tag: 'REVOKED', value: 'Killed' },
            { title: 'jwks_2025_q4', meta: 'EdDSA Ed25519 signing key · Auto-rotation ready', tag: 'PRIMARY', value: 'Valid 45d' },
          ],
        },
      },
    ],
    overview: {
      challenge:
        'Distributed microservices often rely on long-lived stateless JWTs that cannot be revoked quickly after device compromise, alongside legacy OAuth flows vulnerable to authorization code interception and refresh token replay.',
      solution:
        'Built Vanguard on Fastify and Redis as a drop-in OAuth 2.1 identity gateway enforcing mandatory S256 PKCE, atomic single-use refresh token rotation with family-wide reuse revocation, device anomaly scoring, and sub-10ms session introspection.',
      objectives: [
        'Eliminate legacy insecure OAuth 2.0 grants in favor of strict OAuth 2.1 + S256 PKCE',
        'Detect stolen refresh token replay within milliseconds and revoke the entire session tree',
        'Isolate browser sessions behind __Host- HTTP-only SameSite cookies rather than localStorage',
        'Deliver sub-10ms token introspection across microservices backed by atomic Redis Lua scripts',
      ],
    },
    architecture: {
      summary:
        'Stateless Fastify workers at the edge backed by an atomic Redis session family store, decoupling short-lived EdDSA access tokens from revocable server-side session state.',
      layers: [
        { tag: 'LAYER 01', name: 'Edge BFF & Cookie Proxy', detail: 'Issues __Host- HttpOnly cookies, strips raw bearer tokens from browsers' },
        { tag: 'LAYER 02', name: 'Fastify OAuth 2.1 Core', detail: 'Strict PKCE S256 verifier, exact redirect matching, EdDSA JWKS signer' },
        { tag: 'LAYER 03', name: 'Redis Atomic Session Store', detail: 'Lua-scripted refresh rotation, reuse detection & instant family revocation' },
        { tag: 'LAYER 04', name: 'Anomaly & Audit Sink', detail: 'Scores device/IP entropy drift and streams revocation events to downstream APIs' },
      ],
      subsystems: [
        { tag: 'PROTOCOL', title: 'Strict OAuth 2.1 Enforcement', detail: 'Disables implicit flow, ROPC, and wildcard redirect URIs; requires S256 PKCE on every client.' },
        { tag: 'TOKEN ROTATION', title: 'Reuse Detection Kill Switch', detail: 'Replaying any previously rotated refresh token immediately invalidates every active descendant token.' },
        { tag: 'ISOLATION', title: 'BFF Cookie Boundary', detail: 'Tokens never touch browser JS storage — encrypted session handles stay in SameSite HTTP-only cookies.' },
        { tag: 'LATENCY', title: 'Sub-10ms Introspection', detail: 'Pipelined Redis lookups and local JWKS verification keep service-to-service auth overhead negligible.' },
      ],
      flowTitle: 'Refresh Rotation & Reuse Detection Flow',
      flowSteps: [
        { step: '01', title: 'S256 Authorization', detail: 'Client initiates authorize with exact redirect URI and SHA-256 code_challenge.' },
        { step: '02', title: 'Atomic Code Burn', detail: 'Redis deletes authorization code on first use and spawns a tracked token family.' },
        { step: '03', title: 'Rotated Refresh', detail: 'Each refresh issues a new token generation while marking the prior token as spent.' },
        { step: '04', title: 'Reuse Revocation', detail: 'If a spent token returns, a Redis Lua script kills the entire family and notifies security.' },
      ],
    },
    security: {
      summary:
        'Built specifically to neutralize the top real-world OAuth and session-management failure modes across distributed web apps.',
      controls: [
        { domain: 'OAUTH 2.1 + PKCE', title: 'Code Interception Defense', detail: 'Mandatory S256 PKCE + exact string comparison on redirect URIs closes open-redirect and code-theft vectors.' },
        { domain: 'REFRESH FAMILY', title: 'Atomic Replay Kill Switch', detail: 'Detects dual-use race conditions or stolen refresh tokens immediately via atomic Redis Lua state transitions.' },
        { domain: 'COOKIE ISOLATION', title: 'Zero localStorage Tokens', detail: '__Host- prefix, Secure, HttpOnly, and SameSite isolation protect credentials from XSS exfiltration.' },
        { domain: 'ANOMALY ENGINE', title: 'Fingerprint Drift Scoring', detail: 'Flags sudden ASN jumps or user-agent mismatches for forced re-authentication.' },
      ],
      matrix: [
        { area: 'Authorization Code Theft', implementation: 'Mandatory PKCE S256 + exact redirect_uri equality', threat: 'Malicious app or redirect interception' },
        { area: 'Refresh Token Theft', implementation: 'Single-use rotation + whole-family revocation on replay', threat: 'Silent long-term session persistence' },
        { area: 'XSS Token Extraction', implementation: 'BFF pattern with __Host- HttpOnly Secure cookies', threat: 'JavaScript stealing bearer tokens' },
        { area: 'JWT Algorithm Confusion', implementation: 'Pinned EdDSA (Ed25519) asymmetric signing + kid allowlist', threat: 'alg=none / HMAC key-confusion bypass' },
      ],
    },
    stack: [
      {
        group: 'Gateway Runtime',
        items: [
          { name: 'Node.js + Fastify', detail: 'Low-overhead schema routing' },
          { name: 'TypeScript', detail: 'Typed protocol state machines' },
          { name: 'Jose / EdDSA', detail: 'Ed25519 asymmetric JWTs' },
        ],
      },
      {
        group: 'Session & Caching',
        items: [
          { name: 'Redis + Lua', detail: 'Atomic rotation & revocation' },
          { name: 'PostgreSQL', detail: 'Multi-tenant client registry' },
          { name: 'Edge JWKS Cache', detail: '< 10ms verification PoP' },
        ],
      },
      {
        group: 'Standards & Ops',
        items: [
          { name: 'OAuth 2.1 + PKCE', detail: 'S256 mandatory profile' },
          { name: 'SameSite Cookies', detail: '__Host- isolated handles' },
          { name: 'Structured SIEM Logs', detail: 'Anomaly & kill-switch events' },
        ],
      },
    ],
    features: {
      modules: [
        {
          tag: 'IDENTITY BROKER',
          title: 'Multi-Tenant Client Governance',
          bullets: ['Per-tenant signing key rotation with zero downtime', 'Strict redirect URI and allowed-scope policies', 'Scoped API machine-to-machine client credentials'],
        },
        {
          tag: 'SESSION SECURITY',
          title: 'Real-Time Revocation Console',
          bullets: ['Inspect active user devices and ASN posture', 'One-click global logout across all connected microservices', 'Automated webhook notifications on reuse detection'],
        },
      ],
      roles: [
        { role: 'END USER', scope: 'Session Owner', capabilities: 'Authenticate via PKCE BFF, inspect active devices, revoke lost devices.' },
        { role: 'TENANT ADMIN', scope: 'Client Configuration', capabilities: 'Register OAuth clients, enforce MFA/PKCE rules, audit sign-in anomalies.' },
        { role: 'MICROSERVICE', scope: 'Resource Server', capabilities: 'Verify short-lived EdDSA tokens locally via cached JWKS or 9ms Redis check.' },
      ],
    },
    outcomes: {
      summary:
        'Delivered a unified, high-throughput authentication gateway eliminating insecure legacy OAuth flows while keeping service-to-service session validation under 10ms.',
      highlights: [
        'Sub-10ms p95 token introspection across distributed Fastify workers',
        '100% enforcement of OAuth 2.1 S256 PKCE and atomic single-use refresh rotation',
        'Eliminated browser token exposure by isolating credentials inside __Host- HTTP-only cookies',
      ],
    },
  },
];
