/* ==========================================================================
   Ayomide Enoch Portfolio Studio CMS — Admin Dashboard Controller
   Backed by Cloudflare Pages Functions + D1 (/api/*)
   Zero innerHTML calls — strictly XSS-safe DOM APIs
   ========================================================================== */
(() => {
  'use strict';

  const DRAFT_KEY = 'ae_cms_draft';
  const CACHE_KEY = 'ae_cms_cache_v1';
  const BUILTIN_ASSETS = [
    { id: 'hero-portrait.png', filename: 'hero-portrait.png', url: 'assets/hero-portrait.png', builtin: true },
    { id: 'project-oja.jpg', filename: 'project-oja.jpg', url: 'assets/project-oja.jpg', builtin: true },
    { id: 'project-divine.jpg', filename: 'project-divine.jpg', url: 'assets/project-divine.jpg', builtin: true },
    { id: 'project-bundaset.jpg', filename: 'project-bundaset.jpg', url: 'assets/project-bundaset.jpg', builtin: true },
    { id: 'project-yomi.jpg', filename: 'project-yomi.jpg', url: 'assets/project-yomi.jpg', builtin: true },
    { id: 'project-fintech.jpg', filename: 'project-fintech.jpg', url: 'assets/project-fintech.jpg', builtin: true },
    { id: 'project-vault.jpg', filename: 'project-vault.jpg', url: 'assets/project-vault.jpg', builtin: true },
    { id: 'project-vanguard.jpg', filename: 'project-vanguard.jpg', url: 'assets/project-vanguard.jpg', builtin: true },
  ];

  const defaults = window.PORTFOLIO_CMS_DEFAULTS;
  if (!defaults) return;

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function isPlainObject(v) {
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  }

  function deepMerge(base, over) {
    if (Array.isArray(base)) return Array.isArray(over) ? clone(over) : clone(base);
    if (!isPlainObject(base)) return over === undefined ? base : over;
    const out = {};
    Object.keys(base).forEach((k) => {
      out[k] = over && Object.prototype.hasOwnProperty.call(over, k)
        ? deepMerge(base[k], over[k])
        : clone(base[k]);
    });
    if (isPlainObject(over)) {
      Object.keys(over).forEach((k) => {
        if (!Object.prototype.hasOwnProperty.call(out, k)) out[k] = clone(over[k]);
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

  function formatBytes(n) {
    const num = Number(n) || 0;
    if (num < 1024) return `${num} B`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
    return `${(num / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDate(raw) {
    if (!raw) return '—';
    const d = new Date(raw.includes('T') ? raw : `${raw.replace(' ', 'T')}Z`);
    if (Number.isNaN(d.getTime())) return String(raw);
    return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function slugify(str) {
    return (
      String(str || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 36) || `project-${Date.now().toString(36)}`
    );
  }

  const state = {
    mode: 'live', // 'live' | 'local'
    authMode: 'login', // 'setup' | 'login'
    csrfToken: null,
    user: null,
    version: 0,
    updatedAt: null,
    data: clone(defaults),
    savedSnapshot: JSON.stringify(defaults),
    revisions: [],
    media: [],
    inquiries: [],
    activeTab: 'overview',
    activeProjectId: defaults.projects[0] ? defaults.projects[0].id : '',
    projectSubTab: 'card',
    projectFilter: '',
    inboxFilter: 'All',
    activeInquiryId: '',
  };

  /* ── DOM References ─────────────────────────────────────────────────────── */
  const authScreen = document.getElementById('auth-screen');
  const authTitle = document.getElementById('auth-title');
  const authSub = document.getElementById('auth-sub');
  const authAlert = document.getElementById('auth-alert');
  const authForm = document.getElementById('auth-form');
  const authNameField = document.getElementById('auth-name-field');
  const authName = document.getElementById('auth-name');
  const authEmail = document.getElementById('auth-email');
  const authPassword = document.getElementById('auth-password');
  const authTogglePw = document.getElementById('auth-toggle-pw');
  const pwStrength = document.getElementById('pw-strength');
  const pwStrengthFill = document.getElementById('pw-strength-fill');
  const pwStrengthLabel = document.getElementById('pw-strength-label');
  const authConfirmField = document.getElementById('auth-confirm-field');
  const authConfirm = document.getElementById('auth-confirm');
  const authSubmit = document.getElementById('auth-submit');
  const authLocalBox = document.getElementById('auth-local-box');
  const enterLocalBtn = document.getElementById('enter-local-btn');

  const cmsApp = document.getElementById('cms-app');
  const cmsSidebar = document.getElementById('cms-sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  const sidebarNav = document.getElementById('sidebar-nav');
  const sidebarUserName = document.getElementById('sidebar-user-name');
  const sidebarUserEmail = document.getElementById('sidebar-user-email');
  const topbarKicker = document.getElementById('topbar-kicker');
  const topbarTitle = document.getElementById('topbar-title');
  const saveStateChip = document.getElementById('save-state-chip');
  const discardBtn = document.getElementById('discard-btn');
  const publishBtn = document.getElementById('publish-btn');
  const modeBanner = document.getElementById('mode-banner');
  const cmsStage = document.getElementById('cms-stage');

  const cmdModal = document.getElementById('cmd-modal');
  const cmdInput = document.getElementById('cmd-input');
  const cmdResults = document.getElementById('cmd-results');
  const mediaModal = document.getElementById('media-modal');
  const mediaModalBody = document.getElementById('media-modal-body');
  const confirmModal = document.getElementById('confirm-modal');
  const confirmTitle = document.getElementById('confirm-title');
  const confirmText = document.getElementById('confirm-text');
  const confirmCancel = document.getElementById('confirm-cancel');
  const confirmOk = document.getElementById('confirm-ok');
  const toastStack = document.getElementById('toast-stack');

  /* ── Feedback Helpers ───────────────────────────────────────────────────── */
  function toast(message, isError = false) {
    const t = el('div', isError ? 'toast is-error' : 'toast', message);
    toastStack.appendChild(t);
    setTimeout(() => t.remove(), 3400);
  }

  let confirmCallback = null;
  function openConfirm(title, text, onOk, okLabel = 'Confirm') {
    confirmTitle.textContent = title;
    confirmText.textContent = text;
    confirmOk.textContent = okLabel;
    confirmCallback = onOk;
    confirmModal.hidden = false;
  }

  confirmCancel.addEventListener('click', () => {
    confirmModal.hidden = true;
    confirmCallback = null;
  });
  confirmOk.addEventListener('click', () => {
    const cb = confirmCallback;
    confirmModal.hidden = true;
    confirmCallback = null;
    if (cb) cb();
  });
  confirmModal.addEventListener('click', (e) => {
    if (e.target === confirmModal) {
      confirmModal.hidden = true;
      confirmCallback = null;
    }
  });

  function isDirty() {
    return JSON.stringify(state.data) !== state.savedSnapshot;
  }

  function updateDirtyUI() {
    const dirty = isDirty();
    if (dirty) {
      saveStateChip.textContent = 'UNSAVED CHANGES';
      saveStateChip.classList.add('is-dirty');
      discardBtn.hidden = false;
      publishBtn.disabled = false;
      publishBtn.textContent = state.mode === 'live' ? 'Publish Live' : 'Export JSON';
    } else {
      saveStateChip.textContent = state.mode === 'live' ? `LIVE · v${state.version || 1}` : 'LOCAL PREVIEW';
      saveStateChip.classList.remove('is-dirty');
      discardBtn.hidden = true;
      publishBtn.disabled = state.mode === 'live';
      publishBtn.textContent = state.mode === 'live' ? 'Publish Live' : 'Export JSON';
    }
  }

  function markChanged() {
    updateDirtyUI();
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(state.data));
    } catch {
      // ignore
    }
  }

  window.addEventListener('beforeunload', (e) => {
    if (state.mode === 'live' && isDirty()) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  /* ── API Helper ─────────────────────────────────────────────────────────── */
  async function api(path, options = {}) {
    const headers = { Accept: 'application/json', ...(options.headers || {}) };
    if (options.body && typeof options.body !== 'string') {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }
    if (options.method && options.method !== 'GET' && state.csrfToken) {
      headers['X-CSRF-Token'] = state.csrfToken;
    }
    const res = await fetch(path, { credentials: 'same-origin', ...options, headers });
    const payload = await res.json().catch(() => null);
    if (!res.ok) {
      const err = new Error((payload && payload.error) || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return payload;
  }

  /* ── Auth Flow ──────────────────────────────────────────────────────────── */
  function showAuthAlert(msg) {
    authAlert.textContent = msg;
    authAlert.hidden = !msg;
  }

  function renderAuthMode(mode) {
    state.authMode = mode;
    showAuthAlert('');
    authForm.hidden = false;
    authLocalBox.hidden = true;

    if (mode === 'setup') {
      authTitle.textContent = 'Create Studio Admin';
      authSub.textContent = 'First-time setup — create your owner credentials stored securely in Cloudflare D1. This lock cannot be reopened once created.';
      authNameField.hidden = false;
      authConfirmField.hidden = false;
      pwStrength.hidden = false;
      authPassword.setAttribute('autocomplete', 'new-password');
      authSubmit.textContent = 'Create Admin & Launch Studio →';
    } else {
      authTitle.textContent = 'Sign In to Studio';
      authSub.textContent = 'Manage every page, section, tag, card, case study, and media asset across your live portfolio.';
      authNameField.hidden = true;
      authConfirmField.hidden = true;
      pwStrength.hidden = true;
      authPassword.setAttribute('autocomplete', 'current-password');
      authSubmit.textContent = 'Sign In →';
    }
  }

  authTogglePw.addEventListener('click', () => {
    const isPw = authPassword.type === 'password';
    authPassword.type = isPw ? 'text' : 'password';
    authTogglePw.textContent = isPw ? 'Hide' : 'Show';
  });

  authPassword.addEventListener('input', () => {
    if (state.authMode !== 'setup') return;
    const v = authPassword.value;
    let score = 0;
    if (v.length >= 8) score += 35;
    if (v.length >= 12) score += 20;
    if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score += 20;
    if (/\d/.test(v)) score += 12;
    if (/[^A-Za-z0-9]/.test(v)) score += 13;
    pwStrengthFill.style.width = `${Math.min(100, score)}%`;
    pwStrengthLabel.textContent =
      v.length < 8 ? 'Min 8 characters' : score >= 75 ? 'Strong' : score >= 50 ? 'Good' : 'Fair';
  });

  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showAuthAlert('');
    const email = authEmail.value.trim();
    const password = authPassword.value;

    if (state.authMode === 'setup') {
      if (password.length < 8) {
        showAuthAlert('Password must be at least 8 characters.');
        return;
      }
      if (password !== authConfirm.value) {
        showAuthAlert('Passwords do not match.');
        return;
      }
    }

    authSubmit.disabled = true;
    try {
      const endpoint = state.authMode === 'setup' ? '/api/auth/setup' : '/api/auth/login';
      const body = state.authMode === 'setup'
        ? { name: authName.value.trim() || 'Ayomide Enoch', email, password }
        : { email, password };
      const res = await api(endpoint, { method: 'POST', body });
      state.csrfToken = res.csrfToken;
      state.user = res.user;
      await enterLiveStudio();
    } catch (err) {
      showAuthAlert(err.message || 'Authentication failed.');
    } finally {
      authSubmit.disabled = false;
    }
  });

  enterLocalBtn.addEventListener('click', () => {
    state.mode = 'local';
    state.user = { name: 'Local Preview', email: 'offline-mode' };
    state.data = clone(defaults);
    state.savedSnapshot = JSON.stringify(state.data);
    authScreen.hidden = true;
    cmsApp.hidden = false;
    modeBanner.hidden = false;
    modeBanner.textContent = 'LOCAL PREVIEW MODE — Changes preview in this tab and export as JSON. Deploy to Cloudflare Pages to save live to D1.';
    sidebarUserName.textContent = state.user.name;
    sidebarUserEmail.textContent = state.user.email;
    renderNav();
    renderTab();
    updateDirtyUI();
  });

  async function enterLiveStudio() {
    const boot = await api('/api/admin/bootstrap');
    state.mode = 'live';
    state.user = boot.user;
    state.csrfToken = boot.csrfToken;
    state.version = boot.cms.version || 0;
    state.updatedAt = boot.cms.updatedAt;
    state.revisions = boot.revisions || [];
    state.media = boot.media || [];
    state.inquiries = boot.inquiries || [];
    state.data = boot.cms.exists && boot.cms.data ? deepMerge(defaults, boot.cms.data) : clone(defaults);
    state.savedSnapshot = JSON.stringify(state.data);
    if (state.data.projects.length && !state.data.projects.some((p) => p.id === state.activeProjectId)) {
      state.activeProjectId = state.data.projects[0].id;
    }

    authScreen.hidden = true;
    cmsApp.hidden = false;
    modeBanner.hidden = true;
    sidebarUserName.textContent = state.user?.name || 'Admin';
    sidebarUserEmail.textContent = state.user?.email || '';
    renderNav();
    renderTab();
    updateDirtyUI();
  }

  async function checkBootAuth() {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
      authTitle.textContent = 'Local File Preview';
      authSub.textContent = 'Open the deployed URL on Cloudflare Pages for live D1 saving, or explore the studio offline.';
      authForm.hidden = true;
      authLocalBox.hidden = false;
      return;
    }
    try {
      const status = await api('/api/auth/status');
      if (status.authenticated) {
        await enterLiveStudio();
      } else {
        renderAuthMode(status.setupComplete ? 'login' : 'setup');
      }
    } catch {
      authTitle.textContent = 'Studio API Offline';
      authSub.textContent = 'Could not reach /api/auth/status on Cloudflare D1.';
      authForm.hidden = true;
      authLocalBox.hidden = false;
    }
  }

  document.getElementById('logout-btn').addEventListener('click', async () => {
    if (state.mode === 'live') {
      try {
        await api('/api/auth/logout', { method: 'POST' });
      } catch {
        // ignore
      }
    }
    state.csrfToken = null;
    state.user = null;
    cmsApp.hidden = true;
    authScreen.hidden = false;
    authPassword.value = '';
    renderAuthMode('login');
  });

  /* ── Form Component Builders (Strictly XSS-Safe) ────────────────────────── */
  function fieldInput(label, value, onChange, opts = {}) {
    const wrap = el('div', opts.full ? 'field field--full' : 'field');
    wrap.appendChild(el('label', '', label));
    const input = document.createElement('input');
    input.type = opts.type || 'text';
    input.value = value !== undefined && value !== null ? String(value) : '';
    if (opts.placeholder) input.placeholder = opts.placeholder;
    input.addEventListener('input', () => {
      onChange(input.value);
      markChanged();
    });
    wrap.appendChild(input);
    if (opts.hint) wrap.appendChild(el('span', 'field-hint', opts.hint));
    return wrap;
  }

  function fieldTextarea(label, value, onChange, opts = {}) {
    const wrap = el('div', opts.full ? 'field field--full' : 'field');
    wrap.appendChild(el('label', '', label));
    const ta = document.createElement('textarea');
    ta.value = value !== undefined && value !== null ? String(value) : '';
    if (opts.placeholder) ta.placeholder = opts.placeholder;
    if (opts.rows) ta.rows = opts.rows;
    ta.addEventListener('input', () => {
      onChange(ta.value);
      markChanged();
    });
    wrap.appendChild(ta);
    if (opts.hint) wrap.appendChild(el('span', 'field-hint', opts.hint));
    return wrap;
  }

  function fieldSelect(label, value, options, onChange, opts = {}) {
    const wrap = el('div', opts.full ? 'field field--full' : 'field');
    wrap.appendChild(el('label', '', label));
    const sel = document.createElement('select');
    options.forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      if (String(opt.value) === String(value)) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => {
      onChange(sel.value);
      markChanged();
    });
    wrap.appendChild(sel);
    return wrap;
  }

  function fieldToggle(label, checked, onChange) {
    const wrap = el('label', 'toggle-row');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(checked);
    cb.addEventListener('change', () => {
      onChange(cb.checked);
      markChanged();
      if (state.activeTab === 'projects') renderNav();
    });
    wrap.appendChild(cb);
    wrap.appendChild(el('span', '', label));
    return wrap;
  }

  function fieldChips(label, items, onChange, placeholder = 'Type and press Enter…') {
    const wrap = el('div', 'field field--full');
    wrap.appendChild(el('label', '', label));
    const box = el('div', 'chip-editor');

    function redraw() {
      box.textContent = '';
      items.forEach((val, idx) => {
        const chip = el('span', 'chip-item');
        chip.appendChild(el('span', '', val));
        const rm = el('button', 'chip-remove', '×');
        rm.type = 'button';
        rm.setAttribute('aria-label', `Remove ${val}`);
        rm.addEventListener('click', () => {
          items.splice(idx, 1);
          onChange(items);
          markChanged();
          redraw();
        });
        chip.appendChild(rm);
        box.appendChild(chip);
      });
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'chip-input';
      input.placeholder = placeholder;
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ',') {
          e.preventDefault();
          const v = input.value.trim().replace(/,$/, '');
          if (v) {
            items.push(v);
            onChange(items);
            markChanged();
            redraw();
            const nextInput = box.querySelector('.chip-input');
            if (nextInput) nextInput.focus();
          }
        } else if (e.key === 'Backspace' && !input.value && items.length) {
          items.pop();
          onChange(items);
          markChanged();
          redraw();
          const nextInput = box.querySelector('.chip-input');
          if (nextInput) nextInput.focus();
        }
      });
      box.appendChild(input);
    }

    redraw();
    wrap.appendChild(box);
    return wrap;
  }

  function fieldImage(label, value, onChange) {
    const wrap = el('div', 'field field--full');
    wrap.appendChild(el('label', '', label));
    const row = el('div', 'image-field');
    const thumb = el('div', 'image-thumb');

    function drawThumb(src) {
      thumb.textContent = '';
      if (src) {
        const img = document.createElement('img');
        img.src = src;
        img.alt = '';
        thumb.appendChild(img);
      } else {
        thumb.textContent = 'NONE';
      }
    }
    drawThumb(value);

    const ctrls = el('div', 'image-controls');
    const input = document.createElement('input');
    input.type = 'text';
    input.value = value || '';
    input.placeholder = 'assets/... or /api/media/...';
    input.addEventListener('input', () => {
      onChange(input.value);
      drawThumb(input.value);
      markChanged();
    });

    const actions = el('div', 'image-actions');
    const pickBtn = el('button', 'btn btn-outline btn-sm', 'Choose from Media');
    pickBtn.type = 'button';
    pickBtn.addEventListener('click', () => {
      openMediaPicker((url) => {
        input.value = url;
        onChange(url);
        drawThumb(url);
        markChanged();
      });
    });

    const clearBtn = el('button', 'btn btn-ghost btn-sm', 'Clear');
    clearBtn.type = 'button';
    clearBtn.addEventListener('click', () => {
      input.value = '';
      onChange('');
      drawThumb('');
      markChanged();
    });

    actions.appendChild(pickBtn);
    actions.appendChild(clearBtn);
    ctrls.appendChild(input);
    ctrls.appendChild(actions);
    row.appendChild(thumb);
    row.appendChild(ctrls);
    wrap.appendChild(row);
    return wrap;
  }

  function makeCard(title, desc, rightNode) {
    const card = el('section', 'card');
    const head = el('div', 'card-head');
    const left = el('div');
    left.appendChild(el('h2', 'card-title', title));
    if (desc) left.appendChild(el('p', 'card-desc', desc));
    head.appendChild(left);
    if (rightNode) head.appendChild(rightNode);
    card.appendChild(head);
    return card;
  }

  function makeRepeatActions(arr, idx, onRedraw) {
    const act = el('div', 'repeat-actions');
    const up = el('button', 'btn btn-ghost btn-sm', '↑');
    up.type = 'button';
    up.disabled = idx === 0;
    up.addEventListener('click', () => {
      [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      markChanged();
      onRedraw();
    });
    const down = el('button', 'btn btn-ghost btn-sm', '↓');
    down.type = 'button';
    down.disabled = idx === arr.length - 1;
    down.addEventListener('click', () => {
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
      markChanged();
      onRedraw();
    });
    const del = el('button', 'btn btn-danger-outline btn-sm', 'Remove');
    del.type = 'button';
    del.addEventListener('click', () => {
      arr.splice(idx, 1);
      markChanged();
      onRedraw();
    });
    act.appendChild(up);
    act.appendChild(down);
    act.appendChild(del);
    return act;
  }

  /* ── Publish / Discard / Export ─────────────────────────────────────────── */
  async function publishChanges() {
    if (state.mode === 'local') {
      exportJsonBackup();
      return;
    }
    if (!isDirty()) {
      toast('Everything is already live.');
      return;
    }
    publishBtn.disabled = true;
    publishBtn.textContent = 'Publishing…';
    try {
      const res = await api('/api/admin/cms', {
        method: 'PUT',
        body: { data: state.data, summary: `Updated ${state.activeTab}` },
      });
      state.version = res.version;
      state.updatedAt = res.updatedAt;
      state.revisions = res.revisions || state.revisions;
      state.savedSnapshot = JSON.stringify(state.data);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ version: res.version, data: state.data }));
      } catch {
        // ignore
      }
      toast(`Published live to Cloudflare D1 (v${res.version}).`);
      renderNav();
      if (state.activeTab === 'overview' || state.activeTab === 'settings') renderTab();
    } catch (err) {
      toast(err.message || 'Publish failed.', true);
    } finally {
      updateDirtyUI();
    }
  }

  publishBtn.addEventListener('click', publishChanges);

  discardBtn.addEventListener('click', () => {
    openConfirm(
      'Discard Unsaved Changes?',
      'Your working edits will revert to the last published live version.',
      () => {
        state.data = JSON.parse(state.savedSnapshot);
        updateDirtyUI();
        renderNav();
        renderTab();
        toast('Reverted to published version.');
      },
      'Discard'
    );
  });

  function exportJsonBackup() {
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-cms-backup-v${state.version || 1}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('JSON backup exported.');
  }

  /* ── Sidebar Navigation ─────────────────────────────────────────────────── */
  const NAV_GROUPS = [
    {
      label: 'Studio',
      items: [
        { id: 'overview', label: 'Overview', kicker: 'STUDIO' },
        { id: 'global', label: 'Global & Preloader', kicker: 'CHROME' },
      ],
    },
    {
      label: 'Pages & Content',
      items: [
        { id: 'home', label: 'Home Page', kicker: 'PAGE 00' },
        { id: 'projects', label: 'Projects & Reports', kicker: 'COLLECTION', count: () => state.data.projects.length },
        { id: 'work', label: 'Work Page', kicker: 'PAGE 01' },
        { id: 'security', label: 'Security Lab', kicker: 'PAGE 02' },
        { id: 'about', label: 'About Page', kicker: 'PAGE 03' },
        { id: 'contact', label: 'Contact & PGP', kicker: 'PAGE 04' },
      ],
    },
    {
      label: 'Operations',
      items: [
        { id: 'media', label: 'Media Library', kicker: 'ASSETS', count: () => state.media.length + BUILTIN_ASSETS.length },
        { id: 'inbox', label: 'Inbox', kicker: 'INQUIRIES', count: () => state.inquiries.filter((i) => i.status === 'New').length },
        { id: 'settings', label: 'Revisions & Settings', kicker: 'SYSTEM', count: () => state.revisions.length },
      ],
    },
  ];

  function renderNav() {
    sidebarNav.textContent = '';
    NAV_GROUPS.forEach((group) => {
      const wrap = el('div', 'nav-group');
      wrap.appendChild(el('div', 'nav-group-label', group.label));
      group.items.forEach((item) => {
        const btn = el('button', item.id === state.activeTab ? 'nav-btn is-active' : 'nav-btn');
        btn.type = 'button';
        btn.appendChild(el('span', '', item.label));
        if (item.count) {
          btn.appendChild(el('span', 'nav-count', String(item.count())));
        }
        btn.addEventListener('click', () => {
          goTab(item.id);
          closeMobileSidebar();
        });
        wrap.appendChild(btn);
      });
      sidebarNav.appendChild(wrap);
    });
  }

  function goTab(tabId, projectId) {
    state.activeTab = tabId;
    if (projectId) state.activeProjectId = projectId;
    renderNav();
    renderTab();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function closeMobileSidebar() {
    cmsSidebar.classList.remove('is-open');
    sidebarOverlay.hidden = true;
  }

  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    cmsSidebar.classList.add('is-open');
    sidebarOverlay.hidden = false;
  });
  document.getElementById('sidebar-close').addEventListener('click', closeMobileSidebar);
  sidebarOverlay.addEventListener('click', closeMobileSidebar);

  /* ── Preview Dropdown ───────────────────────────────────────────────────── */
  const previewBtn = document.getElementById('preview-menu-btn');
  const previewMenu = document.getElementById('preview-menu');

  function openDraftPreview(targetUrl) {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(state.data));
    } catch {
      toast('Draft too large for browser preview storage.', true);
      return;
    }
    const sep = targetUrl.includes('?') ? '&' : '?';
    window.open(`${targetUrl}${sep}cms_preview=1`, '_blank', 'noopener,noreferrer');
    previewMenu.hidden = true;
    previewBtn.setAttribute('aria-expanded', 'false');
  }

  previewBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const opening = previewMenu.hidden;
    previewMenu.hidden = !opening;
    previewBtn.setAttribute('aria-expanded', String(opening));
  });
  document.addEventListener('click', () => {
    previewMenu.hidden = true;
    previewBtn.setAttribute('aria-expanded', 'false');
  });
  previewMenu.querySelectorAll('[data-preview-page]').forEach((btn) => {
    btn.addEventListener('click', () => openDraftPreview(btn.dataset.previewPage));
  });
  document.getElementById('preview-active-project').addEventListener('click', () => {
    const id = state.activeProjectId || (state.data.projects[0] && state.data.projects[0].id) || 'oja';
    openDraftPreview(`project.html?id=${encodeURIComponent(id)}`);
  });

  /* ── Command Palette (⌘K) & Shortcuts ───────────────────────────────────── */
  function openCommandPalette() {
    cmdModal.hidden = false;
    cmdInput.value = '';
    renderCommandResults('');
    cmdInput.focus();
  }

  function renderCommandResults(q) {
    const query = q.trim().toLowerCase();
    const items = [];
    NAV_GROUPS.forEach((g) => {
      g.items.forEach((i) => items.push({ label: i.label, kind: g.label, run: () => goTab(i.id) }));
    });
    state.data.projects.forEach((p) => {
      items.push({
        label: `Project: ${p.shortTitle || p.cardTitle || p.id}`,
        kind: 'Case Study',
        run: () => goTab('projects', p.id),
      });
    });
    items.push({ label: 'Publish Live Changes', kind: 'Action', run: publishChanges });
    items.push({ label: 'Preview Home Draft', kind: 'Action', run: () => openDraftPreview('index.html') });
    items.push({ label: 'Export JSON Backup', kind: 'Action', run: exportJsonBackup });

    const matches = query ? items.filter((i) => i.label.toLowerCase().includes(query) || i.kind.toLowerCase().includes(query)) : items;
    cmdResults.textContent = '';
    if (!matches.length) {
      cmdResults.appendChild(el('div', 'empty-state', 'No matching sections or projects.'));
      return;
    }
    matches.slice(0, 14).forEach((m) => {
      const btn = el('button', 'cmd-item');
      btn.type = 'button';
      btn.appendChild(el('span', '', m.label));
      btn.appendChild(el('span', '', m.kind));
      btn.addEventListener('click', () => {
        cmdModal.hidden = true;
        m.run();
      });
      cmdResults.appendChild(btn);
    });
  }

  document.getElementById('cmd-open-btn').addEventListener('click', openCommandPalette);
  cmdInput.addEventListener('input', () => renderCommandResults(cmdInput.value));
  cmdModal.addEventListener('click', (e) => {
    if (e.target === cmdModal) cmdModal.hidden = true;
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (!cmsApp.hidden) openCommandPalette();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      if (!cmsApp.hidden && isDirty()) publishChanges();
    } else if (e.key === 'Escape') {
      cmdModal.hidden = true;
      mediaModal.hidden = true;
      confirmModal.hidden = true;
      previewMenu.hidden = true;
    }
  });

  /* ── Media Upload & Picker Modal ────────────────────────────────────────── */
  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read file.'));
      reader.readAsDataURL(file);
    });
  }

  async function uploadImageFile(file) {
    if (!file) return null;
    if (!/^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.type)) {
      toast('Unsupported format. Use PNG, JPG, WEBP, or GIF.', true);
      return null;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast('File exceeds 4 MB limit.', true);
      return null;
    }
    const dataUrl = await readFileAsDataUrl(file);
    if (state.mode !== 'live') {
      toast('Local preview uses data URLs — deploy to Cloudflare for persistent uploads.');
      return dataUrl;
    }
    const res = await api('/api/admin/upload', {
      method: 'POST',
      body: { filename: file.name, dataUrl },
    });
    state.media = res.media || state.media;
    renderNav();
    toast(`Uploaded ${file.name}.`);
    return res.asset.url;
  }

  function buildDropzone(onUploaded) {
    const dz = el('div', 'dropzone');
    dz.appendChild(el('strong', '', 'Drop image here or browse'));
    dz.appendChild(el('span', 'field-hint', 'PNG, JPG, WEBP, or GIF · Max 4 MB · Served via /api/media/'));
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp,image/gif';
    input.hidden = true;
    const btn = el('button', 'btn btn-outline btn-sm', 'Select Image File');
    btn.type = 'button';
    btn.addEventListener('click', () => input.click());
    dz.appendChild(btn);
    dz.appendChild(input);

    async function handleFiles(files) {
      if (!files || !files.length) return;
      try {
        const url = await uploadImageFile(files[0]);
        if (url && onUploaded) onUploaded(url);
      } catch (err) {
        toast(err.message || 'Upload failed.', true);
      }
    }

    input.addEventListener('change', () => handleFiles(input.files));
    dz.addEventListener('dragover', (e) => {
      e.preventDefault();
      dz.classList.add('is-dragover');
    });
    dz.addEventListener('dragleave', () => dz.classList.remove('is-dragover'));
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('is-dragover');
      handleFiles(e.dataTransfer.files);
    });
    return dz;
  }

  function openMediaPicker(onSelect) {
    function draw() {
      mediaModalBody.textContent = '';
      mediaModalBody.appendChild(
        buildDropzone((url) => {
          onSelect(url);
          mediaModal.hidden = true;
        })
      );
      const grid = el('div', 'media-grid');
      const all = [...state.media, ...BUILTIN_ASSETS];
      all.forEach((asset) => {
        const tile = el('div', 'media-tile');
        const prev = el('div', 'media-tile-preview');
        const img = document.createElement('img');
        img.src = asset.url;
        img.alt = asset.filename;
        prev.appendChild(img);
        tile.appendChild(prev);

        const body = el('div', 'media-tile-body');
        body.appendChild(el('span', 'media-tile-name', asset.filename));
        const useBtn = el('button', 'btn btn-primary btn-sm btn-block', 'Use Image');
        useBtn.type = 'button';
        useBtn.addEventListener('click', () => {
          onSelect(asset.url);
          mediaModal.hidden = true;
        });
        body.appendChild(useBtn);
        tile.appendChild(body);
        grid.appendChild(tile);
      });
      mediaModalBody.appendChild(grid);
    }
    draw();
    mediaModal.hidden = false;
  }

  document.getElementById('media-modal-close').addEventListener('click', () => {
    mediaModal.hidden = true;
  });
  mediaModal.addEventListener('click', (e) => {
    if (e.target === mediaModal) mediaModal.hidden = true;
  });

  /* ── Shared Next Chapter Card Editor ────────────────────────────────────── */
  function renderNextChapterCard(nc, title = 'Next Chapter Footer Portal') {
    const card = makeCard(title, 'Controls the bottom overscroll transition card linking to the next page.');
    const grid = el('div', 'grid-2');
    grid.appendChild(fieldInput('Kicker Label', nc.kicker, (v) => { nc.kicker = v; }, { full: true }));
    grid.appendChild(fieldInput('Portal Title', nc.title, (v) => { nc.title = v; }));
    grid.appendChild(fieldInput('Destination URL', nc.href, (v) => { nc.href = v; }));
    grid.appendChild(fieldInput('Curtain Transition Label', nc.transitionLabel, (v) => { nc.transitionLabel = v; }, { full: true }));
    card.appendChild(grid);
    return card;
  }

  /* ── Tab 1: Overview ────────────────────────────────────────────────────── */
  function renderOverview() {
    const d = state.data;
    const kpis = el('div', 'kpi-grid');
    [
      { val: d.projects.filter((p) => p.visible !== false).length, label: 'Visible Projects' },
      { val: d.projects.filter((p) => p.visible !== false && p.featured).length, label: 'Featured on Home' },
      { val: d.security.advisories.length, label: 'Security Advisories' },
      { val: state.inquiries.filter((i) => i.status === 'New').length, label: 'Unread Inquiries' },
      { val: state.media.length + BUILTIN_ASSETS.length, label: 'Media Assets' },
      { val: `v${state.version || 1}`, label: state.mode === 'live' ? 'Live D1 Version' : 'Local Schema' },
    ].forEach((k) => {
      const c = el('div', 'kpi-card');
      c.appendChild(el('span', 'kpi-val', String(k.val)));
      c.appendChild(el('span', 'kpi-label', k.label));
      kpis.appendChild(c);
    });
    cmsStage.appendChild(kpis);

    const quick = makeCard('Quick Jump', 'Every page, section, tag, badge, and project card is connected to this studio.');
    const qGrid = el('div', 'quick-grid');
    [
      { title: 'Home Page', desc: 'Hero, Phase 2 transition, marquee, featured picks & metrics', tab: 'home' },
      { title: 'Projects & Reports', desc: 'Add, reorder, feature, and edit full case-study reports', tab: 'projects' },
      { title: 'Security Lab', desc: 'Vault banner, 4-stage pipeline & advisory disclosures', tab: 'security' },
      { title: 'About Page', desc: 'Portrait, story paragraphs, timeline & toolkit stacks', tab: 'about' },
      { title: 'Contact & PGP', desc: 'Email, PGP fingerprint, profiles & scope pills', tab: 'contact' },
      { title: 'Media Library', desc: 'Upload PNG/JPG/WEBP/GIF assets to Cloudflare D1', tab: 'media' },
    ].forEach((item) => {
      const b = el('button', 'quick-card');
      b.type = 'button';
      b.appendChild(el('strong', '', item.title));
      b.appendChild(el('span', '', item.desc));
      b.addEventListener('click', () => goTab(item.tab));
      qGrid.appendChild(b);
    });
    quick.appendChild(qGrid);
    cmsStage.appendChild(quick);

    const revCard = makeCard(
      'Recent Publish History',
      state.updatedAt ? `Last published ${formatDate(state.updatedAt)}` : 'Publish your first edit to start version history.'
    );
    if (!state.revisions.length) {
      revCard.appendChild(el('div', 'empty-state', 'No revisions saved yet. Every publish automatically snapshots the previous version.'));
    } else {
      const list = el('div', 'repeat-list');
      state.revisions.slice(0, 5).forEach((rev) => {
        const row = el('div', 'rev-row');
        const meta = el('div', 'rev-meta');
        meta.appendChild(el('span', 'rev-summary', rev.summary));
        meta.appendChild(el('span', 'rev-sub', `v${rev.version} · ${rev.createdBy} · ${formatDate(rev.createdAt)}`));
        row.appendChild(meta);
        row.appendChild(el('span', 'tag-badge', `v${rev.version}`));
        list.appendChild(row);
      });
      revCard.appendChild(list);
    }
    cmsStage.appendChild(revCard);
  }

  /* ── Tab 2: Global & Preloader ──────────────────────────────────────────── */
  function renderGlobal() {
    const g = state.data.global;
    const brandCard = makeCard('Brand & Header', 'Shared navigation chrome synced across all 6 pages.');
    const bg = el('div', 'grid-3');
    bg.appendChild(fieldInput('Wordmark', g.wordmark, (v) => { g.wordmark = v; }));
    bg.appendChild(fieldInput('Accent Suffix', g.wordmarkAccent, (v) => { g.wordmarkAccent = v; }));
    bg.appendChild(fieldInput('Subbrand', g.subbrand, (v) => { g.subbrand = v; }));
    bg.appendChild(fieldInput('Header CTA Label', g.ctaLabel, (v) => { g.ctaLabel = v; }));
    bg.appendChild(fieldInput('Header CTA Link', g.ctaHref, (v) => { g.ctaHref = v; }));
    bg.appendChild(fieldInput('Footer Copyright', g.footerText, (v) => { g.footerText = v; }, { full: true }));
    brandCard.appendChild(bg);
    cmsStage.appendChild(brandCard);

    const navCard = makeCard('Navigation Links', 'Labels and curtain transition text for desktop & mobile menus.');
    const navList = el('div', 'repeat-list');
    g.nav.forEach((item, idx) => {
      const box = el('div', 'repeat-item');
      box.appendChild(el('span', 'repeat-item-label', `Link 0${idx + 1} · ${item.key}`));
      const ng = el('div', 'grid-2');
      ng.appendChild(fieldInput('Desktop Label', item.label, (v) => { item.label = v; }));
      ng.appendChild(fieldInput('Mobile Drawer Label', item.drawerLabel, (v) => { item.drawerLabel = v; }));
      ng.appendChild(fieldInput('Destination', item.href, (v) => { item.href = v; }));
      ng.appendChild(fieldInput('Transition Label', item.transitionLabel, (v) => { item.transitionLabel = v; }));
      box.appendChild(ng);
      navList.appendChild(box);
    });
    navCard.appendChild(navList);
    cmsStage.appendChild(navCard);

    const pre = g.preloader;
    const preCard = makeCard('Intro Curtain / Preloader', '4-blade opening animation shown on first entry to the homepage.');
    const pg = el('div', 'grid-2');
    pg.appendChild(fieldInput('Header ID Name', pre.idName, (v) => { pre.idName = v; }));
    pg.appendChild(fieldInput('Header Subtitle', pre.idSub, (v) => { pre.idSub = v; }));
    pg.appendChild(fieldInput('Left Monogram Word', pre.wordLeft, (v) => { pre.wordLeft = v; }));
    pg.appendChild(fieldInput('Right Monogram Word', pre.wordRight, (v) => { pre.wordRight = v; }));
    pg.appendChild(fieldInput('Tagline Left', pre.taglineLeft, (v) => { pre.taglineLeft = v; }));
    pg.appendChild(fieldInput('Tagline Right', pre.taglineRight, (v) => { pre.taglineRight = v; }));
    pg.appendChild(fieldImage('Aperture Portrait Image', pre.portraitSrc, (v) => { pre.portraitSrc = v; }));
    preCard.appendChild(pg);

    const teleList = el('div', 'repeat-list');
    pre.telemetry.forEach((row, idx) => {
      const box = el('div', 'repeat-item');
      box.appendChild(el('span', 'repeat-item-label', `Telemetry Row 0${idx + 1}`));
      const tg = el('div', 'grid-3');
      tg.appendChild(fieldInput('Key', row.key, (v) => { row.key = v; }));
      tg.appendChild(fieldInput('Value', row.val, (v) => { row.val = v; }));
      tg.appendChild(fieldInput('Threshold (%)', row.threshold, (v) => { row.threshold = Number(v) || 0; }, { type: 'number' }));
      box.appendChild(tg);
      teleList.appendChild(box);
    });
    preCard.appendChild(teleList);
    cmsStage.appendChild(preCard);
  }

  /* ── Tab 3: Home Page ───────────────────────────────────────────────────── */
  function renderHome() {
    const h = state.data.home;

    const heroCard = makeCard('Hero Section (Phase 1)', 'Headline, CTAs, transparent portrait, mobile pills, and discipline captions.');
    const hg = el('div', 'grid-2');
    hg.appendChild(fieldInput('Eyebrow', h.hero.eyebrow, (v) => { h.hero.eyebrow = v; }, { full: true }));
    hg.appendChild(fieldInput('Title Start', h.hero.titleStart, (v) => { h.hero.titleStart = v; }));
    hg.appendChild(fieldInput('Muted Word', h.hero.titleMuted, (v) => { h.hero.titleMuted = v; }));
    hg.appendChild(fieldInput('Title End', h.hero.titleEnd, (v) => { h.hero.titleEnd = v; }));
    hg.appendChild(fieldInput('Ending Accent Dot', h.hero.titleDot, (v) => { h.hero.titleDot = v; }));
    hg.appendChild(fieldTextarea('Lead Paragraph', h.hero.lead, (v) => { h.hero.lead = v; }, { full: true }));
    hg.appendChild(fieldInput('Primary CTA Label', h.hero.primaryCtaLabel, (v) => { h.hero.primaryCtaLabel = v; }));
    hg.appendChild(fieldInput('Primary CTA Link', h.hero.primaryCtaHref, (v) => { h.hero.primaryCtaHref = v; }));
    hg.appendChild(fieldInput('Secondary CTA Label', h.hero.secondaryCtaLabel, (v) => { h.hero.secondaryCtaLabel = v; }));
    hg.appendChild(fieldInput('Secondary CTA Link', h.hero.secondaryCtaHref, (v) => { h.hero.secondaryCtaHref = v; }));
    hg.appendChild(fieldImage('Hero Portrait (Transparent PNG recommended)', h.hero.portraitSrc, (v) => { h.hero.portraitSrc = v; }));
    hg.appendChild(
      fieldImage(
        'Hero Transition Backdrop Image (Revealed on Scroll)',
        h.hero.transitionBgSrc || 'assets/project-fintech.jpg',
        (v) => { h.hero.transitionBgSrc = v; }
      )
    );
    hg.appendChild(fieldInput('Mobile Pill Label', h.hero.mobilePill, (v) => { h.hero.mobilePill = v; }));
    hg.appendChild(fieldInput('Mobile Name Badge', h.hero.mobileName, (v) => { h.hero.mobileName = v; }));
    hg.appendChild(fieldInput('Plate Caption Left', h.hero.plateCaptionLeft, (v) => { h.hero.plateCaptionLeft = v; }));
    hg.appendChild(fieldInput('Plate Caption Right', h.hero.plateCaptionRight, (v) => { h.hero.plateCaptionRight = v; }));
    heroCard.appendChild(hg);
    cmsStage.appendChild(heroCard);

    const ch2Card = makeCard('Hero Scroll Statement (Phase 2)', 'Full-bleed dark-stage statement and interactive action links revealed on scroll.');
    const cg = el('div', 'grid-2');
    cg.appendChild(fieldInput('Kicker', h.chapterTwo.kicker, (v) => { h.chapterTwo.kicker = v; }, { full: true }));
    cg.appendChild(fieldInput('Statement Before Accent', h.chapterTwo.before, (v) => { h.chapterTwo.before = v; }));
    cg.appendChild(fieldInput('Underlined Accent Word', h.chapterTwo.accent, (v) => { h.chapterTwo.accent = v; }));
    cg.appendChild(fieldInput('Statement After Accent', h.chapterTwo.after, (v) => { h.chapterTwo.after = v; }, { full: true }));
    ch2Card.appendChild(cg);

    const chLinks = el('div', 'repeat-list');
    h.chapterTwo.links.forEach((lnk, idx) => {
      const box = el('div', 'repeat-item');
      box.appendChild(el('span', 'repeat-item-label', `Action Button 0${idx + 1}`));
      const lg = el('div', 'grid-3');
      lg.appendChild(fieldInput('Label', lnk.label, (v) => { lnk.label = v; }));
      lg.appendChild(fieldInput('Href', lnk.href, (v) => { lnk.href = v; }));
      lg.appendChild(fieldInput('Transition Label', lnk.transitionLabel, (v) => { lnk.transitionLabel = v; }));
      box.appendChild(lg);
      chLinks.appendChild(box);
    });
    ch2Card.appendChild(chLinks);
    cmsStage.appendChild(ch2Card);

    const marqueeCard = makeCard('Marquee Ticker Band', 'Add or remove scrolling keywords shown beneath the hero.');
    marqueeCard.appendChild(fieldChips('Marquee Words', h.marquee, (v) => { h.marquee = v; }, 'Add keyword and press Enter…'));
    cmsStage.appendChild(marqueeCard);

    const featCard = makeCard('Featured Work Section', 'Toggle which projects appear on the homepage directly from Projects & Reports.');
    const fg = el('div', 'grid-2');
    fg.appendChild(fieldInput('Kicker', h.featured.kicker, (v) => { h.featured.kicker = v; }));
    fg.appendChild(fieldInput('CTA Label', h.featured.ctaLabel, (v) => { h.featured.ctaLabel = v; }));
    fg.appendChild(fieldInput('Title Main', h.featured.titleMain, (v) => { h.featured.titleMain = v; }));
    fg.appendChild(fieldInput('Title Muted', h.featured.titleMuted, (v) => { h.featured.titleMuted = v; }));
    featCard.appendChild(fg);

    const picksWrap = el('div', 'repeat-list');
    state.data.projects.forEach((p) => {
      const row = el('div', 'rev-row');
      row.appendChild(
        fieldToggle(
          `${p.index || ''} — ${p.shortTitle || p.cardTitle}`,
          Boolean(p.featured),
          (val) => { p.featured = val; }
        )
      );
      const jump = el('button', 'btn btn-outline btn-sm', 'Edit Card →');
      jump.type = 'button';
      jump.addEventListener('click', () => goTab('projects', p.id));
      row.appendChild(jump);
      picksWrap.appendChild(row);
    });
    featCard.appendChild(picksWrap);
    cmsStage.appendChild(featCard);

    const capCard = makeCard('Capabilities Section', 'Two-column discipline panels and skill rows.');
    const cpg = el('div', 'grid-2');
    cpg.appendChild(fieldInput('Kicker', h.capabilities.kicker, (v) => { h.capabilities.kicker = v; }));
    cpg.appendChild(fieldInput('Subtitle', h.capabilities.sub, (v) => { h.capabilities.sub = v; }));
    cpg.appendChild(fieldInput('Title Main', h.capabilities.titleMain, (v) => { h.capabilities.titleMain = v; }));
    cpg.appendChild(fieldInput('Title Muted', h.capabilities.titleMuted, (v) => { h.capabilities.titleMuted = v; }));
    capCard.appendChild(cpg);

    h.capabilities.panels.forEach((panel, pIdx) => {
      const pBox = el('div', 'repeat-item');
      pBox.appendChild(el('span', 'repeat-item-label', `Capability Panel 0${pIdx + 1}`));
      const pHead = el('div', 'grid-2');
      pHead.appendChild(fieldInput('Index Tag', panel.index, (v) => { panel.index = v; }));
      pHead.appendChild(fieldInput('Panel Title', panel.title, (v) => { panel.title = v; }));
      pBox.appendChild(pHead);
      const rList = el('div', 'repeat-list');
      panel.rows.forEach((r, rIdx) => {
        const rg = el('div', 'grid-2');
        rg.appendChild(fieldInput(`Row ${rIdx + 1} Label`, r.label, (v) => { r.label = v; }));
        rg.appendChild(fieldInput(`Row ${rIdx + 1} Value`, r.value, (v) => { r.value = v; }));
        rList.appendChild(rg);
      });
      pBox.appendChild(rList);
      capCard.appendChild(pBox);
    });
    cmsStage.appendChild(capCard);

    const metricsCard = makeCard('Metrics Strip', 'Animated viewport count-up numbers on the homepage.');
    const mg = el('div', 'grid-2');
    h.metrics.forEach((m, idx) => {
      const box = el('div', 'repeat-item');
      box.appendChild(el('span', 'repeat-item-label', `Metric 0${idx + 1}`));
      const inner = el('div', 'grid-3');
      inner.appendChild(fieldInput('Number', m.value, (v) => { m.value = v; }));
      inner.appendChild(fieldInput('Suffix', m.suffix, (v) => { m.suffix = v; }));
      inner.appendChild(fieldInput('Label', m.label, (v) => { m.label = v; }));
      box.appendChild(inner);
      mg.appendChild(box);
    });
    metricsCard.appendChild(mg);
    cmsStage.appendChild(metricsCard);

    cmsStage.appendChild(renderNextChapterCard(h.nextChapter));
  }

  /* ── Tab 4: Projects & Full Case-Study Studio ───────────────────────────── */
  function createBlankProject() {
    const num = String(state.data.projects.length + 1).padStart(2, '0');
    const id = `new-project-${Date.now().toString(36).slice(-4)}`;
    return {
      id,
      index: num,
      title: 'New Case Study',
      shortTitle: 'New Project',
      transitionLabel: `CASE // PROJECT ${num}`,
      kicker: `CASE STUDY ${num} / WEB ENGINEERING · 2026`,
      status: 'COMPLETED · PRODUCTION',
      category: 'web sec',
      liveUrl: null,
      liveLabel: null,
      cardKicker: 'Web Engineering · 2026',
      cardTitle: 'New Case Study',
      cardDesc: 'Describe the problem solved, architecture highlights, and security posture.',
      plateTag: 'FULL-STACK',
      cardImage: 'assets/project-fintech.jpg',
      cardImageAlt: 'New Case Study preview',
      isUiMedia: false,
      tags: ['TypeScript', 'Cloudflare'],
      featured: false,
      visible: true,
      tagline: 'Concise engineering summary displayed at the top of the project report.',
      meta: [
        { label: 'Role', value: 'Full-Stack & Security Engineer' },
        { label: 'Year', value: '2026' },
      ],
      metrics: [
        { value: '100', suffix: '%', label: 'Production Ready' },
      ],
      gallery: [
        {
          title: 'Primary Interface View',
          route: 'example.com/',
          badge: 'LIVE SCREENSHOT',
          caption: 'Describe what this screen demonstrates.',
          kind: 'image',
          src: 'assets/project-fintech.jpg',
          alt: 'Primary view',
          fit: 'ui',
        },
      ],
      overview: {
        challenge: 'Describe the core technical challenge.',
        solution: 'Describe the implemented system solution.',
        objectives: ['Objective 1'],
      },
      architecture: {
        summary: 'Summary of topology and runtime flow.',
        layers: [{ tag: '01 · LAYER', title: 'Component', desc: 'Responsibility' }],
        lifecycle: ['Step 1: Request enters edge layer.'],
      },
      security: {
        summary: 'Summary of security controls.',
        controls: [{ tag: 'AUTH', title: 'Access Control', desc: 'Least-privilege enforcement.' }],
        threatMatrix: [{ threat: 'Unauthorized Access', mitigation: 'Strict RBAC and session checks.', status: 'MITIGATED' }],
      },
      stack: [{ group: 'Core Stack', items: [{ name: 'TypeScript', detail: 'Type-safe runtime' }] }],
      features: {
        modules: [{ tag: 'MODULE', title: 'Core Module', bullets: ['Capability 1'] }],
        roles: [{ role: 'USER', scope: 'App', capabilities: 'Standard access.' }],
      },
      outcomes: {
        summary: 'Summarize verified delivery impact.',
        highlights: ['Key outcome 1'],
      },
    };
  }

  function renderProjectsStudio() {
    const layout = el('div', 'projects-layout');

    // Left List Panel
    const listPanel = el('aside', 'project-list-panel');
    const addBtn = el('button', 'btn btn-primary btn-sm btn-block', '+ New Project');
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => {
      const p = createBlankProject();
      state.data.projects.unshift(p);
      state.activeProjectId = p.id;
      state.projectSubTab = 'card';
      markChanged();
      renderNav();
      renderTab();
      toast('Added new project draft.');
    });
    listPanel.appendChild(addBtn);

    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Filter projects…';
    searchInput.value = state.projectFilter;
    searchInput.setAttribute(
      'style',
      'width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--line-strong);background:var(--bg);font-size:0.82rem;outline:none;'
    );
    searchInput.addEventListener('input', () => {
      state.projectFilter = searchInput.value;
      renderProjectListItems();
    });
    listPanel.appendChild(searchInput);

    const itemsWrap = el('div', 'project-list-items');
    listPanel.appendChild(itemsWrap);

    function renderProjectListItems() {
      itemsWrap.textContent = '';
      const q = state.projectFilter.trim().toLowerCase();
      state.data.projects.forEach((p, idx) => {
        if (q && !(p.title || '').toLowerCase().includes(q) && !(p.id || '').toLowerCase().includes(q)) return;
        const btn = el(
          'button',
          p.id === state.activeProjectId ? 'project-list-item is-active' : 'project-list-item'
        );
        btn.type = 'button';
        btn.appendChild(el('span', 'project-list-item-title', `${String(idx + 1).padStart(2, '0')} · ${p.shortTitle || p.cardTitle || p.id}`));
        const meta = el('span', 'project-list-item-meta');
        meta.appendChild(el('span', '', p.featured ? 'FEATURED' : 'ARCHIVE'));
        meta.appendChild(el('span', '', p.visible === false ? 'HIDDEN' : 'VISIBLE'));
        if (p.liveUrl) meta.appendChild(el('span', '', 'LIVE LINK'));
        btn.appendChild(meta);
        btn.addEventListener('click', () => {
          state.activeProjectId = p.id;
          renderTab();
        });
        itemsWrap.appendChild(btn);
      });
    }
    renderProjectListItems();
    layout.appendChild(listPanel);

    // Right Editor Panel
    const editorCol = el('div', 'repeat-list');
    const pIdx = state.data.projects.findIndex((p) => p.id === state.activeProjectId);
    const proj = pIdx >= 0 ? state.data.projects[pIdx] : state.data.projects[0];
    if (!proj) {
      editorCol.appendChild(el('div', 'empty-state', 'No projects yet. Click "+ New Project" to add one.'));
      layout.appendChild(editorCol);
      cmsStage.appendChild(layout);
      return;
    }
    state.activeProjectId = proj.id;

    // Header Actions Card
    const hdrActions = el('div', 'repeat-actions');
    const upBtn = el('button', 'btn btn-outline btn-sm', '↑ Move Up');
    upBtn.type = 'button';
    upBtn.disabled = pIdx <= 0;
    upBtn.addEventListener('click', () => {
      [state.data.projects[pIdx - 1], state.data.projects[pIdx]] = [state.data.projects[pIdx], state.data.projects[pIdx - 1]];
      markChanged();
      renderTab();
    });
    const downBtn = el('button', 'btn btn-outline btn-sm', '↓ Move Down');
    downBtn.type = 'button';
    downBtn.disabled = pIdx >= state.data.projects.length - 1;
    downBtn.addEventListener('click', () => {
      [state.data.projects[pIdx], state.data.projects[pIdx + 1]] = [state.data.projects[pIdx + 1], state.data.projects[pIdx]];
      markChanged();
      renderTab();
    });
    const dupBtn = el('button', 'btn btn-outline btn-sm', 'Duplicate');
    dupBtn.type = 'button';
    dupBtn.addEventListener('click', () => {
      const copy = clone(proj);
      copy.id = `${slugify(proj.id)}-copy-${Date.now().toString(36).slice(-3)}`;
      copy.shortTitle = `${proj.shortTitle || proj.title} (Copy)`;
      copy.title = `${proj.title} (Copy)`;
      copy.cardTitle = `${proj.cardTitle || proj.title} (Copy)`;
      state.data.projects.splice(pIdx + 1, 0, copy);
      state.activeProjectId = copy.id;
      markChanged();
      renderNav();
      renderTab();
      toast('Project duplicated.');
    });
    const delBtn = el('button', 'btn btn-danger-outline btn-sm', 'Delete');
    delBtn.type = 'button';
    delBtn.addEventListener('click', () => {
      openConfirm(
        `Delete "${proj.shortTitle || proj.title}"?`,
        'This removes the project card and its full report from your draft.',
        () => {
          state.data.projects.splice(pIdx, 1);
          state.activeProjectId = state.data.projects[0] ? state.data.projects[0].id : '';
          markChanged();
          renderNav();
          renderTab();
          toast('Project removed from draft.');
        },
        'Delete'
      );
    });
    hdrActions.appendChild(upBtn);
    hdrActions.appendChild(downBtn);
    hdrActions.appendChild(dupBtn);
    hdrActions.appendChild(delBtn);

    const headCard = makeCard(proj.cardTitle || proj.title, `ID: ${proj.id} · project.html?id=${proj.id}`, hdrActions);
    const toggleRow = el('div', 'image-actions');
    toggleRow.appendChild(fieldToggle('Visible on Site', proj.visible !== false, (v) => { proj.visible = v; renderProjectListItems(); }));
    toggleRow.appendChild(fieldToggle('Featured on Home', Boolean(proj.featured), (v) => { proj.featured = v; renderProjectListItems(); }));
    toggleRow.appendChild(fieldToggle('Light UI Screenshot Framing', Boolean(proj.isUiMedia), (v) => { proj.isUiMedia = v; }));
    headCard.appendChild(toggleRow);

    const subtabs = el('div', 'subtabs');
    [
      { id: 'card', label: 'Card & Tags' },
      { id: 'report', label: 'Report Hero' },
      { id: 'gallery', label: 'UI Gallery' },
      { id: 'arch', label: 'Architecture' },
      { id: 'security', label: 'Security' },
      { id: 'stack', label: 'Stack & Outcomes' },
    ].forEach((t) => {
      const b = el('button', state.projectSubTab === t.id ? 'subtab-btn is-active' : 'subtab-btn', t.label);
      b.type = 'button';
      b.addEventListener('click', () => {
        state.projectSubTab = t.id;
        renderTab();
      });
      subtabs.appendChild(b);
    });
    headCard.appendChild(subtabs);
    editorCol.appendChild(headCard);

    // Active Sub-tab Content
    if (state.projectSubTab === 'card') {
      const c = makeCard('Card Appearance & Links', 'Controls how this project renders on Home and Work bento grids.');
      const g = el('div', 'grid-2');
      g.appendChild(fieldInput('Project ID (URL slug)', proj.id, (v) => { proj.id = slugify(v); state.activeProjectId = proj.id; }));
      g.appendChild(fieldInput('Short Title', proj.shortTitle, (v) => { proj.shortTitle = v; renderProjectListItems(); }));
      g.appendChild(fieldInput('Card Kicker', proj.cardKicker, (v) => { proj.cardKicker = v; }));
      g.appendChild(fieldInput('Plate Overlay Badge', proj.plateTag, (v) => { proj.plateTag = v; }));
      g.appendChild(fieldInput('Card Title', proj.cardTitle, (v) => { proj.cardTitle = v; }, { full: true }));
      g.appendChild(fieldTextarea('Card Description', proj.cardDesc, (v) => { proj.cardDesc = v; }, { full: true }));
      g.appendChild(fieldSelect('Filter Category', proj.category || 'web sec', [
        { value: 'web sec', label: 'Web Engineering + Cybersecurity' },
        { value: 'web', label: 'Web Engineering Only' },
        { value: 'sec', label: 'Cybersecurity Only' },
      ], (v) => { proj.category = v; }));
      g.appendChild(fieldInput('Curtain Transition Label', proj.transitionLabel, (v) => { proj.transitionLabel = v; }));
      g.appendChild(fieldInput('Live Website URL', proj.liveUrl || '', (v) => { proj.liveUrl = v.trim() || null; }, { placeholder: 'https://...' }));
      g.appendChild(fieldInput('Live Domain Display Label', proj.liveLabel || '', (v) => { proj.liveLabel = v.trim() || null; }, { placeholder: 'example.com' }));
      g.appendChild(fieldImage('Card Cover Image (leave empty for Prism Plate)', proj.cardImage || '', (v) => { proj.cardImage = v; }));
      g.appendChild(fieldChips('Card Tech Tags', proj.tags || (proj.tags = []), (v) => { proj.tags = v; }, 'Add tag and press Enter…'));
      c.appendChild(g);
      editorCol.appendChild(c);
    } else if (state.projectSubTab === 'report') {
      const c = makeCard('Report Hero, Metadata & Metrics', 'Displayed at the top of project.html?id=' + proj.id);
      const g = el('div', 'grid-2');
      g.appendChild(fieldInput('Report Index', proj.index, (v) => { proj.index = v; }));
      g.appendChild(fieldInput('Status Badge', proj.status, (v) => { proj.status = v; }));
      g.appendChild(fieldInput('Report Kicker', proj.kicker, (v) => { proj.kicker = v; }, { full: true }));
      g.appendChild(fieldInput('Full Report Title', proj.title, (v) => { proj.title = v; }, { full: true }));
      g.appendChild(fieldTextarea('Report Lead / Tagline', proj.tagline, (v) => { proj.tagline = v; }, { full: true }));
      c.appendChild(g);

      const addMeta = el('button', 'btn btn-outline btn-sm', '+ Add Metadata Cell');
      addMeta.type = 'button';
      addMeta.addEventListener('click', () => {
        (proj.meta || (proj.meta = [])).push({ label: 'Label', value: 'Value' });
        markChanged();
        renderTab();
      });
      const metaList = el('div', 'repeat-list');
      (proj.meta || []).forEach((m, i) => {
        const box = el('div', 'repeat-item');
        const head = el('div', 'repeat-item-head');
        head.appendChild(el('span', 'repeat-item-label', `Meta 0${i + 1}`));
        head.appendChild(makeRepeatActions(proj.meta, i, renderTab));
        box.appendChild(head);
        const mg = el('div', 'grid-2');
        mg.appendChild(fieldInput('Label', m.label, (v) => { m.label = v; }));
        mg.appendChild(fieldInput('Value', m.value, (v) => { m.value = v; }));
        box.appendChild(mg);
        metaList.appendChild(box);
      });
      c.appendChild(addMeta);
      c.appendChild(metaList);

      const ov = proj.overview || (proj.overview = { challenge: '', solution: '', objectives: [] });
      c.appendChild(fieldTextarea('Problem Context / Challenge', ov.challenge, (v) => { ov.challenge = v; }, { full: true }));
      c.appendChild(fieldTextarea('Implemented Solution', ov.solution, (v) => { ov.solution = v; }, { full: true }));
      c.appendChild(fieldChips('Objectives (Press Enter per bullet)', ov.objectives || (ov.objectives = []), (v) => { ov.objectives = v; }));
      editorCol.appendChild(c);
    } else if (state.projectSubTab === 'gallery') {
      const addG = el('button', 'btn btn-outline btn-sm', '+ Add Image Slide');
      addG.type = 'button';
      addG.addEventListener('click', () => {
        (proj.gallery || (proj.gallery = [])).push({
          title: 'New Screen Preview',
          route: `${proj.liveLabel || 'app.local'}/view`,
          badge: 'LIVE SCREENSHOT',
          caption: 'Describe this screen.',
          kind: 'image',
          src: '',
          alt: '',
          fit: 'ui',
        });
        markChanged();
        renderTab();
      });
      const c = makeCard('UI Gallery & Lightbox Frames', 'Edit screenshots or UI preview captions shown in the report gallery.', addG);
      const list = el('div', 'repeat-list');
      (proj.gallery || []).forEach((item, i) => {
        const box = el('div', 'repeat-item');
        const head = el('div', 'repeat-item-head');
        head.appendChild(el('span', 'repeat-item-label', `Frame 0${i + 1} · ${item.kind === 'image' ? 'IMAGE' : 'MOCKUP'}`));
        head.appendChild(makeRepeatActions(proj.gallery, i, renderTab));
        box.appendChild(head);
        const gg = el('div', 'grid-2');
        gg.appendChild(fieldInput('Title', item.title, (v) => { item.title = v; }));
        gg.appendChild(fieldInput('Route Bar', item.route, (v) => { item.route = v; }));
        gg.appendChild(fieldInput('Badge', item.badge, (v) => { item.badge = v; }));
        gg.appendChild(fieldSelect('Frame Type', item.kind || 'image', [
          { value: 'image', label: 'Real Image / Screenshot' },
          { value: 'mockup', label: 'Structured UI Mockup' },
        ], (v) => { item.kind = v; renderTab(); }));
        if (item.kind === 'image') {
          gg.appendChild(fieldImage('Screenshot Image', item.src || '', (v) => { item.src = v; }));
        }
        gg.appendChild(fieldTextarea('Caption', item.caption, (v) => { item.caption = v; }, { full: true }));
        box.appendChild(gg);
        list.appendChild(box);
      });
      c.appendChild(list);
      editorCol.appendChild(c);
    } else if (state.projectSubTab === 'arch') {
      const arch = proj.architecture || (proj.architecture = { summary: '', layers: [], lifecycle: [] });
      const addL = el('button', 'btn btn-outline btn-sm', '+ Add Layer');
      addL.type = 'button';
      addL.addEventListener('click', () => {
        arch.layers.push({ tag: 'LAYER', title: 'Component', desc: '' });
        markChanged();
        renderTab();
      });
      const c = makeCard('System Architecture', 'Topology layers and execution lifecycle steps.', addL);
      c.appendChild(fieldTextarea('Architecture Summary', arch.summary, (v) => { arch.summary = v; }, { full: true }));
      const list = el('div', 'repeat-list');
      (arch.layers || []).forEach((layer, i) => {
        const box = el('div', 'repeat-item');
        const head = el('div', 'repeat-item-head');
        head.appendChild(el('span', 'repeat-item-label', `Layer 0${i + 1}`));
        head.appendChild(makeRepeatActions(arch.layers, i, renderTab));
        box.appendChild(head);
        const lg = el('div', 'grid-2');
        lg.appendChild(fieldInput('Tag', layer.tag, (v) => { layer.tag = v; }));
        lg.appendChild(fieldInput('Title', layer.title, (v) => { layer.title = v; }));
        lg.appendChild(fieldTextarea('Description', layer.desc, (v) => { layer.desc = v; }, { full: true }));
        box.appendChild(lg);
        list.appendChild(box);
      });
      c.appendChild(list);
      c.appendChild(fieldChips('Lifecycle Steps (Press Enter per step)', arch.lifecycle || (arch.lifecycle = []), (v) => { arch.lifecycle = v; }));
      editorCol.appendChild(c);
    } else if (state.projectSubTab === 'security') {
      const sec = proj.security || (proj.security = { summary: '', controls: [], threatMatrix: [] });
      const addC = el('button', 'btn btn-outline btn-sm', '+ Add Control');
      addC.type = 'button';
      addC.addEventListener('click', () => {
        sec.controls.push({ tag: 'CONTROL', title: 'New Control', desc: '' });
        markChanged();
        renderTab();
      });
      const c = makeCard('Security Implementation', 'Controls and threat mitigation matrix.', addC);
      c.appendChild(fieldTextarea('Security Summary', sec.summary, (v) => { sec.summary = v; }, { full: true }));
      const cList = el('div', 'repeat-list');
      (sec.controls || []).forEach((ctrl, i) => {
        const box = el('div', 'repeat-item');
        const head = el('div', 'repeat-item-head');
        head.appendChild(el('span', 'repeat-item-label', `Control 0${i + 1}`));
        head.appendChild(makeRepeatActions(sec.controls, i, renderTab));
        box.appendChild(head);
        const cg = el('div', 'grid-2');
        cg.appendChild(fieldInput('Tag', ctrl.tag, (v) => { ctrl.tag = v; }));
        cg.appendChild(fieldInput('Title', ctrl.title, (v) => { ctrl.title = v; }));
        cg.appendChild(fieldTextarea('Description', ctrl.desc, (v) => { ctrl.desc = v; }, { full: true }));
        box.appendChild(cg);
        cList.appendChild(box);
      });
      c.appendChild(cList);

      const addT = el('button', 'btn btn-outline btn-sm', '+ Add Threat Row');
      addT.type = 'button';
      addT.addEventListener('click', () => {
        (sec.threatMatrix || (sec.threatMatrix = [])).push({ threat: '', mitigation: '', status: 'MITIGATED' });
        markChanged();
        renderTab();
      });
      c.appendChild(addT);
      const tList = el('div', 'repeat-list');
      (sec.threatMatrix || []).forEach((row, i) => {
        const box = el('div', 'repeat-item');
        const head = el('div', 'repeat-item-head');
        head.appendChild(el('span', 'repeat-item-label', `Threat 0${i + 1}`));
        head.appendChild(makeRepeatActions(sec.threatMatrix, i, renderTab));
        box.appendChild(head);
        const tg = el('div', 'grid-2');
        tg.appendChild(fieldInput('Threat Vector', row.threat, (v) => { row.threat = v; }));
        tg.appendChild(fieldInput('Status Badge', row.status, (v) => { row.status = v; }));
        tg.appendChild(fieldTextarea('Mitigation', row.mitigation, (v) => { row.mitigation = v; }, { full: true }));
        box.appendChild(tg);
        tList.appendChild(box);
      });
      c.appendChild(tList);
      editorCol.appendChild(c);
    } else if (state.projectSubTab === 'stack') {
      const addS = el('button', 'btn btn-outline btn-sm', '+ Add Stack Group');
      addS.type = 'button';
      addS.addEventListener('click', () => {
        (proj.stack || (proj.stack = [])).push({ group: 'New Group', items: [{ name: '', detail: '' }] });
        markChanged();
        renderTab();
      });
      const c = makeCard('Tech Stack & Outcomes', 'Categorized stack rows plus verified delivery highlights.', addS);
      const sList = el('div', 'repeat-list');
      (proj.stack || []).forEach((grp, gi) => {
        const box = el('div', 'repeat-item');
        const head = el('div', 'repeat-item-head');
        head.appendChild(el('span', 'repeat-item-label', `Group 0${gi + 1}`));
        head.appendChild(makeRepeatActions(proj.stack, gi, renderTab));
        box.appendChild(head);
        box.appendChild(fieldInput('Group Heading', grp.group, (v) => { grp.group = v; }));
        const iList = el('div', 'repeat-list');
        (grp.items || []).forEach((it, ii) => {
          const ig = el('div', 'grid-2');
          ig.appendChild(fieldInput(`Item ${ii + 1} Name`, it.name, (v) => { it.name = v; }));
          ig.appendChild(fieldInput(`Item ${ii + 1} Detail`, it.detail, (v) => { it.detail = v; }));
          iList.appendChild(ig);
        });
        const addItem = el('button', 'btn btn-ghost btn-sm', '+ Add Tech Item');
        addItem.type = 'button';
        addItem.addEventListener('click', () => {
          grp.items.push({ name: '', detail: '' });
          markChanged();
          renderTab();
        });
        box.appendChild(iList);
        box.appendChild(addItem);
        sList.appendChild(box);
      });
      c.appendChild(sList);

      const out = proj.outcomes || (proj.outcomes = { summary: '', highlights: [] });
      c.appendChild(fieldTextarea('Outcomes Summary', out.summary, (v) => { out.summary = v; }, { full: true }));
      c.appendChild(fieldChips('Outcome Highlights (Enter per highlight)', out.highlights || (out.highlights = []), (v) => { out.highlights = v; }));
      editorCol.appendChild(c);
    }

    layout.appendChild(editorCol);
    cmsStage.appendChild(layout);
  }

  /* ── Tab 5: Work Page ───────────────────────────────────────────────────── */
  function renderWorkTab() {
    const w = state.data.work;
    const heroCard = makeCard('Work Page Hero & Archive Copy', 'Header copy and segmented filter tab labels (project count updates automatically).');
    const g = el('div', 'grid-2');
    g.appendChild(fieldInput('Kicker', w.hero.kicker, (v) => { w.hero.kicker = v; }));
    g.appendChild(fieldInput('Meta Card Kicker', w.hero.metaKicker, (v) => { w.hero.metaKicker = v; }));
    g.appendChild(fieldInput('Title Before Accent', w.hero.titleBefore, (v) => { w.hero.titleBefore = v; }));
    g.appendChild(fieldInput('Accent Word', w.hero.titleAccent, (v) => { w.hero.titleAccent = v; }));
    g.appendChild(fieldInput('Title After Accent', w.hero.titleAfter, (v) => { w.hero.titleAfter = v; }, { full: true }));
    g.appendChild(fieldTextarea('Meta Description', w.hero.metaDesc, (v) => { w.hero.metaDesc = v; }, { full: true }));
    g.appendChild(fieldInput('Filter: All Label', w.filters.allLabel, (v) => { w.filters.allLabel = v; }));
    g.appendChild(fieldInput('Filter: Web Label', w.filters.webLabel, (v) => { w.filters.webLabel = v; }));
    g.appendChild(fieldInput('Filter: Security Label', w.filters.secLabel, (v) => { w.filters.secLabel = v; }));
    heroCard.appendChild(g);
    cmsStage.appendChild(heroCard);
    cmsStage.appendChild(renderNextChapterCard(w.nextChapter));
  }

  /* ── Tab 6: Security Lab ────────────────────────────────────────────────── */
  function renderSecurityTab() {
    const s = state.data.security;
    const heroCard = makeCard('Security Lab Hero & Vault Banner');
    const hg = el('div', 'grid-2');
    hg.appendChild(fieldInput('Hero Kicker', s.hero.kicker, (v) => { s.hero.kicker = v; }));
    hg.appendChild(fieldInput('Meta Kicker', s.hero.metaKicker, (v) => { s.hero.metaKicker = v; }));
    hg.appendChild(fieldInput('Title Before Accent', s.hero.titleBefore, (v) => { s.hero.titleBefore = v; }));
    hg.appendChild(fieldInput('Accent Word', s.hero.titleAccent, (v) => { s.hero.titleAccent = v; }));
    hg.appendChild(fieldInput('Title After Accent', s.hero.titleAfter, (v) => { s.hero.titleAfter = v; }, { full: true }));
    hg.appendChild(fieldTextarea('Meta Description', s.hero.metaDesc, (v) => { s.hero.metaDesc = v; }, { full: true }));
    hg.appendChild(fieldImage('Vault Banner Image', s.banner.image, (v) => { s.banner.image = v; }));
    hg.appendChild(fieldInput('Banner Tag', s.banner.plateTag, (v) => { s.banner.plateTag = v; }));
    hg.appendChild(fieldInput('Banner Title', s.banner.title, (v) => { s.banner.title = v; }));
    hg.appendChild(fieldTextarea('Banner Subtitle', s.banner.sub, (v) => { s.banner.sub = v; }, { full: true }));
    heroCard.appendChild(hg);
    cmsStage.appendChild(heroCard);

    const addStep = el('button', 'btn btn-outline btn-sm', '+ Add Pipeline Stage');
    addStep.type = 'button';
    addStep.addEventListener('click', () => {
      s.pipeline.push({ kicker: '05 // STAGE', title: 'New Stage', desc: '' });
      markChanged();
      renderTab();
    });
    const pipeCard = makeCard('Audit Pipeline Stages', 'Scroll-drawn top progress rail illuminates each stage card.', addStep);
    const pg = el('div', 'grid-2');
    pg.appendChild(fieldInput('Section Kicker', s.pipelineHeader.kicker, (v) => { s.pipelineHeader.kicker = v; }));
    pg.appendChild(fieldInput('Title Main', s.pipelineHeader.titleMain, (v) => { s.pipelineHeader.titleMain = v; }));
    pg.appendChild(fieldInput('Title Muted', s.pipelineHeader.titleMuted, (v) => { s.pipelineHeader.titleMuted = v; }));
    pipeCard.appendChild(pg);
    const pList = el('div', 'repeat-list');
    s.pipeline.forEach((step, idx) => {
      const box = el('div', 'repeat-item');
      const head = el('div', 'repeat-item-head');
      head.appendChild(el('span', 'repeat-item-label', `Stage 0${idx + 1}`));
      head.appendChild(makeRepeatActions(s.pipeline, idx, renderTab));
      box.appendChild(head);
      const sg = el('div', 'grid-2');
      sg.appendChild(fieldInput('Kicker', step.kicker, (v) => { step.kicker = v; }));
      sg.appendChild(fieldInput('Title', step.title, (v) => { step.title = v; }));
      sg.appendChild(fieldTextarea('Description', step.desc, (v) => { step.desc = v; }, { full: true }));
      box.appendChild(sg);
      pList.appendChild(box);
    });
    pipeCard.appendChild(pList);
    cmsStage.appendChild(pipeCard);

    const addAdv = el('button', 'btn btn-outline btn-sm', '+ Add Advisory');
    addAdv.type = 'button';
    addAdv.addEventListener('click', () => {
      s.advisories.unshift({
        id: `adv-${Date.now().toString(36)}`,
        severity: 'high',
        sevLabel: 'HIGH · 7.5',
        title: 'New Security Advisory',
        year: '2026',
        status: 'PATCHED ✓',
        rootCause: '',
        remediation: '',
        defaultOpen: false,
      });
      markChanged();
      renderNav();
      renderTab();
    });
    const advCard = makeCard('Responsible Disclosures & Advisories', 'Accordion rows with severity badges, year, and status tags.', addAdv);
    const aList = el('div', 'repeat-list');
    s.advisories.forEach((adv, idx) => {
      const box = el('div', 'repeat-item');
      const head = el('div', 'repeat-item-head');
      head.appendChild(el('span', 'repeat-item-label', `Advisory 0${idx + 1}`));
      head.appendChild(makeRepeatActions(s.advisories, idx, renderTab));
      box.appendChild(head);
      const ag = el('div', 'grid-3');
      ag.appendChild(fieldSelect('Severity', adv.severity, [
        { value: 'critical', label: 'Critical' },
        { value: 'high', label: 'High' },
        { value: 'medium', label: 'Medium' },
      ], (v) => { adv.severity = v; }));
      ag.appendChild(fieldInput('Severity Badge', adv.sevLabel, (v) => { adv.sevLabel = v; }));
      ag.appendChild(fieldInput('Year Tag', adv.year, (v) => { adv.year = v; }));
      ag.appendChild(fieldInput('Title', adv.title, (v) => { adv.title = v; }, { full: true }));
      ag.appendChild(fieldInput('Status Badge', adv.status, (v) => { adv.status = v; }));
      ag.appendChild(fieldTextarea('Root Cause', adv.rootCause, (v) => { adv.rootCause = v; }, { full: true }));
      ag.appendChild(fieldTextarea('Remediation', adv.remediation, (v) => { adv.remediation = v; }, { full: true }));
      box.appendChild(ag);
      box.appendChild(fieldToggle('Expanded by default', Boolean(adv.defaultOpen), (v) => { adv.defaultOpen = v; }));
      aList.appendChild(box);
    });
    advCard.appendChild(aList);
    cmsStage.appendChild(advCard);
    cmsStage.appendChild(renderNextChapterCard(s.nextChapter));
  }

  /* ── Tab 7: About Page ──────────────────────────────────────────────────── */
  function renderAboutTab() {
    const a = state.data.about;
    const heroCard = makeCard('About Hero & Portrait');
    const g = el('div', 'grid-2');
    g.appendChild(fieldInput('Kicker', a.hero.kicker, (v) => { a.hero.kicker = v; }));
    g.appendChild(fieldInput('Meta Kicker', a.hero.metaKicker, (v) => { a.hero.metaKicker = v; }));
    g.appendChild(fieldInput('Title Before Accent', a.hero.titleBefore, (v) => { a.hero.titleBefore = v; }));
    g.appendChild(fieldInput('Accent Word', a.hero.titleAccent, (v) => { a.hero.titleAccent = v; }));
    g.appendChild(fieldInput('Title After Accent', a.hero.titleAfter, (v) => { a.hero.titleAfter = v; }, { full: true }));
    g.appendChild(fieldTextarea('Meta Description', a.hero.metaDesc, (v) => { a.hero.metaDesc = v; }, { full: true }));
    g.appendChild(fieldImage('Sticky Portrait Image', a.portraitSrc, (v) => { a.portraitSrc = v; }));
    heroCard.appendChild(g);
    cmsStage.appendChild(heroCard);

    const storyCard = makeCard('Dual Lens Story');
    const sg = el('div', 'grid-3');
    sg.appendChild(fieldInput('Kicker', a.story.kicker, (v) => { a.story.kicker = v; }, { full: true }));
    sg.appendChild(fieldInput('Before Accent', a.story.titleBefore, (v) => { a.story.titleBefore = v; }));
    sg.appendChild(fieldInput('Accent Word', a.story.titleAccent, (v) => { a.story.titleAccent = v; }));
    sg.appendChild(fieldInput('After Accent', a.story.titleAfter, (v) => { a.story.titleAfter = v; }));
    storyCard.appendChild(sg);
    a.story.paragraphs.forEach((p, idx) => {
      storyCard.appendChild(fieldTextarea(`Paragraph 0${idx + 1}`, p, (v) => { a.story.paragraphs[idx] = v; }, { full: true }));
    });
    cmsStage.appendChild(storyCard);

    const addTl = el('button', 'btn btn-outline btn-sm', '+ Add Milestone');
    addTl.type = 'button';
    addTl.addEventListener('click', () => {
      a.timeline.unshift({ year: '2026', title: 'New Milestone', desc: '' });
      markChanged();
      renderTab();
    });
    const tlCard = makeCard('Experience Timeline', 'Rendered with scroll-drawn vertical rail and horizontal tick markers.', addTl);
    tlCard.appendChild(fieldInput('Timeline Kicker', a.timelineKicker, (v) => { a.timelineKicker = v; }));
    const tList = el('div', 'repeat-list');
    a.timeline.forEach((item, idx) => {
      const box = el('div', 'repeat-item');
      const head = el('div', 'repeat-item-head');
      head.appendChild(el('span', 'repeat-item-label', `Milestone 0${idx + 1}`));
      head.appendChild(makeRepeatActions(a.timeline, idx, renderTab));
      box.appendChild(head);
      const tg = el('div', 'grid-2');
      tg.appendChild(fieldInput('Year Span', item.year, (v) => { item.year = v; }));
      tg.appendChild(fieldInput('Role / Title', item.title, (v) => { item.title = v; }));
      tg.appendChild(fieldTextarea('Description', item.desc, (v) => { item.desc = v; }, { full: true }));
      box.appendChild(tg);
      tList.appendChild(box);
    });
    tlCard.appendChild(tList);
    cmsStage.appendChild(tlCard);

    const stackCard = makeCard('Engineering Stack & Security Toolkit');
    a.stacks.forEach((panel, pIdx) => {
      const box = el('div', 'repeat-item');
      box.appendChild(el('span', 'repeat-item-label', `Stack Card 0${pIdx + 1}`));
      box.appendChild(fieldInput('Heading Badge', panel.index, (v) => { panel.index = v; }));
      panel.rows.forEach((r, rIdx) => {
        const rg = el('div', 'grid-2');
        rg.appendChild(fieldInput(`Row ${rIdx + 1} Category`, r.label, (v) => { r.label = v; }));
        rg.appendChild(fieldInput(`Row ${rIdx + 1} Tools`, r.value, (v) => { r.value = v; }));
        box.appendChild(rg);
      });
      stackCard.appendChild(box);
    });
    cmsStage.appendChild(stackCard);
    cmsStage.appendChild(renderNextChapterCard(a.nextChapter));
  }

  /* ── Tab 8: Contact & PGP ───────────────────────────────────────────────── */
  function renderContactTab() {
    const c = state.data.contact;
    const heroCard = makeCard('Contact Page Hero & Availability');
    const hg = el('div', 'grid-2');
    hg.appendChild(fieldInput('Kicker', c.hero.kicker, (v) => { c.hero.kicker = v; }));
    hg.appendChild(fieldInput('Availability Tag', c.hero.metaKicker, (v) => { c.hero.metaKicker = v; }));
    hg.appendChild(fieldInput('Title Before Accent', c.hero.titleBefore, (v) => { c.hero.titleBefore = v; }));
    hg.appendChild(fieldInput('Accent Word', c.hero.titleAccent, (v) => { c.hero.titleAccent = v; }));
    hg.appendChild(fieldInput('Title After Accent', c.hero.titleAfter, (v) => { c.hero.titleAfter = v; }, { full: true }));
    hg.appendChild(fieldTextarea('Availability Summary', c.hero.metaDesc, (v) => { c.hero.metaDesc = v; }, { full: true }));
    heroCard.appendChild(hg);
    cmsStage.appendChild(heroCard);

    const chCard = makeCard('Direct Channels, PGP & Profiles');
    const cg = el('div', 'grid-2');
    cg.appendChild(fieldInput('Panel Kicker', c.channels.kicker, (v) => { c.channels.kicker = v; }));
    cg.appendChild(fieldInput('Direct Email', c.channels.email, (v) => { c.channels.email = v; }));
    cg.appendChild(fieldInput('Panel Title', c.channels.title, (v) => { c.channels.title = v; }, { full: true }));
    cg.appendChild(fieldTextarea('Description', c.channels.desc, (v) => { c.channels.desc = v; }, { full: true }));
    cg.appendChild(fieldInput('PGP Label', c.channels.pgpLabel, (v) => { c.channels.pgpLabel = v; }));
    cg.appendChild(fieldInput('PGP Fingerprint', c.channels.pgpKey, (v) => { c.channels.pgpKey = v; }));
    chCard.appendChild(cg);

    const addProf = el('button', 'btn btn-outline btn-sm', '+ Add Profile Link');
    addProf.type = 'button';
    addProf.addEventListener('click', () => {
      c.channels.profiles.push({ label: 'Profile ↗', url: 'https://' });
      markChanged();
      renderTab();
    });
    const profList = el('div', 'repeat-list');
    c.channels.profiles.forEach((p, idx) => {
      const box = el('div', 'repeat-item');
      const head = el('div', 'repeat-item-head');
      head.appendChild(el('span', 'repeat-item-label', `Profile 0${idx + 1}`));
      head.appendChild(makeRepeatActions(c.channels.profiles, idx, renderTab));
      box.appendChild(head);
      const pg = el('div', 'grid-2');
      pg.appendChild(fieldInput('Button Label', p.label, (v) => { p.label = v; }));
      pg.appendChild(fieldInput('External URL', p.url, (v) => { p.url = v; }));
      box.appendChild(pg);
      profList.appendChild(box);
    });
    chCard.appendChild(addProf);
    chCard.appendChild(profList);
    cmsStage.appendChild(chCard);

    const formCard = makeCard('Inquiry Form & Scope Pills', 'Submissions save directly into your D1 Inbox tab.');
    const fg = el('div', 'grid-2');
    fg.appendChild(fieldInput('Form Kicker', c.form.kicker, (v) => { c.form.kicker = v; }));
    fg.appendChild(fieldInput('Form Heading', c.form.title, (v) => { c.form.title = v; }));
    fg.appendChild(fieldInput('Submit Button Label', c.form.submitLabel, (v) => { c.form.submitLabel = v; }));
    fg.appendChild(fieldInput('Success Confirmation', c.form.successMessage, (v) => { c.form.successMessage = v; }, { full: true }));
    fg.appendChild(fieldChips('Engagement Scope Pills', c.form.scopes, (v) => { c.form.scopes = v; }, 'Add scope pill…'));
    formCard.appendChild(fg);
    cmsStage.appendChild(formCard);
    cmsStage.appendChild(renderNextChapterCard(c.nextChapter));
  }

  /* ── Tab 9: Media Library ───────────────────────────────────────────────── */
  function renderMediaTab() {
    const uploadCard = makeCard('Upload New Asset', 'Images store in Cloudflare D1 and serve at immutable /api/media/ URLs.');
    uploadCard.appendChild(buildDropzone(() => renderTab()));
    cmsStage.appendChild(uploadCard);

    const upListCard = makeCard(`Uploaded Media (${state.media.length})`);
    if (!state.media.length) {
      upListCard.appendChild(el('div', 'empty-state', 'No custom images uploaded yet. Drop an image above to add it to your library.'));
    } else {
      const grid = el('div', 'media-grid');
      state.media.forEach((asset) => {
        const tile = el('div', 'media-tile');
        const prev = el('div', 'media-tile-preview');
        const img = document.createElement('img');
        img.src = asset.url;
        img.alt = asset.filename;
        prev.appendChild(img);
        tile.appendChild(prev);

        const body = el('div', 'media-tile-body');
        body.appendChild(el('span', 'media-tile-name', asset.filename));
        body.appendChild(el('span', 'field-hint', formatBytes(asset.byteSize)));
        const acts = el('div', 'media-tile-actions');
        const copy = el('button', 'btn btn-outline btn-sm', 'Copy URL');
        copy.type = 'button';
        copy.addEventListener('click', () => {
          if (navigator.clipboard) navigator.clipboard.writeText(asset.url).catch(() => {});
          toast('Copied image URL.');
        });
        const del = el('button', 'btn btn-danger-outline btn-sm', 'Delete');
        del.type = 'button';
        del.addEventListener('click', () => {
          openConfirm('Delete Media Asset?', `Permanently delete ${asset.filename}?`, async () => {
            try {
              const res = await api(`/api/admin/media/${encodeURIComponent(asset.id)}`, { method: 'DELETE' });
              state.media = res.media || [];
              renderNav();
              renderTab();
              toast('Asset deleted.');
            } catch (err) {
              toast(err.message || 'Delete failed.', true);
            }
          }, 'Delete');
        });
        acts.appendChild(copy);
        acts.appendChild(del);
        body.appendChild(acts);
        tile.appendChild(body);
        grid.appendChild(tile);
      });
      upListCard.appendChild(grid);
    }
    cmsStage.appendChild(upListCard);

    const builtCard = makeCard(`Built-In Repository Assets (${BUILTIN_ASSETS.length})`, 'Read-only static files bundled in /assets.');
    const bGrid = el('div', 'media-grid');
    BUILTIN_ASSETS.forEach((asset) => {
      const tile = el('div', 'media-tile');
      const prev = el('div', 'media-tile-preview');
      const img = document.createElement('img');
      img.src = asset.url;
      img.alt = asset.filename;
      prev.appendChild(img);
      tile.appendChild(prev);
      const body = el('div', 'media-tile-body');
      body.appendChild(el('span', 'media-tile-name', asset.filename));
      const copy = el('button', 'btn btn-outline btn-sm btn-block', 'Copy Path');
      copy.type = 'button';
      copy.addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(asset.url).catch(() => {});
        toast(`Copied ${asset.url}`);
      });
      body.appendChild(copy);
      tile.appendChild(body);
      bGrid.appendChild(tile);
    });
    builtCard.appendChild(bGrid);
    cmsStage.appendChild(builtCard);
  }

  /* ── Tab 10: Inbox ──────────────────────────────────────────────────────── */
  function renderInboxTab() {
    const filterBar = el('div', 'subtabs');
    ['All', 'New', 'Reviewed', 'Replied', 'Archived'].forEach((status) => {
      const b = el('button', state.inboxFilter === status ? 'subtab-btn is-active' : 'subtab-btn', status);
      b.type = 'button';
      b.addEventListener('click', () => {
        state.inboxFilter = status;
        renderTab();
      });
      filterBar.appendChild(b);
    });
    cmsStage.appendChild(filterBar);

    const filtered = state.inquiries.filter((i) => state.inboxFilter === 'All' || i.status === state.inboxFilter);
    if (!filtered.length) {
      cmsStage.appendChild(el('div', 'empty-state', 'No inquiries in this view yet. Submissions from Contact save directly to Cloudflare D1.'));
      return;
    }

    if (!filtered.some((i) => i.id === state.activeInquiryId)) {
      state.activeInquiryId = filtered[0].id;
    }
    const active = filtered.find((i) => i.id === state.activeInquiryId) || filtered[0];

    const layout = el('div', 'inbox-layout');
    const list = el('div', 'inbox-list');
    filtered.forEach((inq) => {
      const btn = el('button', inq.id === active.id ? 'inbox-item is-active' : 'inbox-item');
      btn.type = 'button';
      const top = el('div', 'inbox-item-top');
      top.appendChild(el('strong', '', inq.name));
      top.appendChild(el('span', inq.status === 'New' ? 'tag-badge tag-badge--ink' : 'tag-badge', inq.status));
      btn.appendChild(top);
      btn.appendChild(el('span', 'field-hint', `${inq.email} · ${formatDate(inq.createdAt)}`));
      btn.appendChild(el('p', 'inbox-item-msg', inq.message));
      btn.addEventListener('click', () => {
        state.activeInquiryId = inq.id;
        renderTab();
      });
      list.appendChild(btn);
    });
    layout.appendChild(list);

    const detail = makeCard(active.name, `${active.email} · ${formatDate(active.createdAt)}`);
    const scopesWrap = el('div', 'image-actions');
    (active.scopes || []).forEach((s) => scopesWrap.appendChild(el('span', 'tag-badge', s)));
    if (scopesWrap.children.length) detail.appendChild(scopesWrap);

    const msgBox = el('div', 'repeat-item');
    msgBox.appendChild(el('span', 'repeat-item-label', 'MESSAGE'));
    const msgP = el('p', '', active.message);
    msgP.style.whiteSpace = 'pre-wrap';
    msgBox.appendChild(msgP);
    detail.appendChild(msgBox);

    const statusSel = fieldSelect('Status', active.status, [
      { value: 'New', label: 'New' },
      { value: 'Reviewed', label: 'Reviewed' },
      { value: 'Replied', label: 'Replied' },
      { value: 'Archived', label: 'Archived' },
    ], () => {});
    const notesField = el('div', 'field field--full');
    notesField.appendChild(el('label', '', 'Internal Notes'));
    const notesTa = document.createElement('textarea');
    notesTa.value = active.notes || '';
    notesField.appendChild(notesTa);

    const grid = el('div', 'grid-2');
    grid.appendChild(statusSel);
    grid.appendChild(notesField);
    detail.appendChild(grid);

    const acts = el('div', 'image-actions');
    const saveBtn = el('button', 'btn btn-primary btn-sm', 'Save Status & Notes');
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', async () => {
      try {
        const nextStatus = statusSel.querySelector('select').value;
        const res = await api(`/api/admin/inquiries/${encodeURIComponent(active.id)}`, {
          method: 'PATCH',
          body: { status: nextStatus, notes: notesTa.value },
        });
        state.inquiries = res.inquiries || state.inquiries;
        renderNav();
        renderTab();
        toast('Inquiry updated.');
      } catch (err) {
        toast(err.message || 'Update failed.', true);
      }
    });
    const replyA = el('a', 'btn btn-outline btn-sm', 'Reply via Email ↗');
    replyA.href = `mailto:${active.email}?subject=${encodeURIComponent('Re: Portfolio Inquiry')}`;
    const delBtn = el('button', 'btn btn-danger-outline btn-sm', 'Delete');
    delBtn.type = 'button';
    delBtn.addEventListener('click', () => {
      openConfirm('Delete Inquiry?', `Remove message from ${active.name}?`, async () => {
        try {
          const res = await api(`/api/admin/inquiries/${encodeURIComponent(active.id)}`, { method: 'DELETE' });
          state.inquiries = res.inquiries || [];
          renderNav();
          renderTab();
          toast('Inquiry deleted.');
        } catch (err) {
          toast(err.message || 'Delete failed.', true);
        }
      }, 'Delete');
    });
    acts.appendChild(saveBtn);
    acts.appendChild(replyA);
    acts.appendChild(delBtn);
    detail.appendChild(acts);

    layout.appendChild(detail);
    cmsStage.appendChild(layout);
  }

  /* ── Tab 11: Revisions & Settings ───────────────────────────────────────── */
  function renderSettingsTab() {
    const revCard = makeCard('Revision History & Rollback', 'Up to 25 previous published versions are retained automatically in D1.');
    if (!state.revisions.length) {
      revCard.appendChild(el('div', 'empty-state', 'No revisions recorded yet. Publish an update to create your first snapshot.'));
    } else {
      const list = el('div', 'repeat-list');
      state.revisions.forEach((rev) => {
        const row = el('div', 'rev-row');
        const meta = el('div', 'rev-meta');
        meta.appendChild(el('span', 'rev-summary', rev.summary));
        meta.appendChild(el('span', 'rev-sub', `v${rev.version} · ${rev.createdBy} · ${formatDate(rev.createdAt)}`));
        row.appendChild(meta);
        const restoreBtn = el('button', 'btn btn-outline btn-sm', 'Restore');
        restoreBtn.type = 'button';
        restoreBtn.addEventListener('click', () => {
          openConfirm(
            `Restore v${rev.version}?`,
            'Your current live version will be backed up automatically before restoring.',
            async () => {
              try {
                const res = await api(`/api/admin/revisions/${rev.id}/restore`, { method: 'POST' });
                state.version = res.version;
                state.updatedAt = res.updatedAt;
                state.revisions = res.revisions || [];
                state.data = deepMerge(defaults, res.data);
                state.savedSnapshot = JSON.stringify(state.data);
                updateDirtyUI();
                renderNav();
                renderTab();
                toast(`Restored v${rev.version} as live v${res.version}.`);
              } catch (err) {
                toast(err.message || 'Restore failed.', true);
              }
            },
            'Restore Live'
          );
        });
        row.appendChild(restoreBtn);
        list.appendChild(row);
      });
      revCard.appendChild(list);
    }
    cmsStage.appendChild(revCard);

    if (state.mode === 'live') {
      const pwCard = makeCard('Admin Security', 'Rotate your Studio password (PBKDF2-SHA256, 100k iterations).');
      const pwForm = el('form', 'grid-2');
      const curWrap = el('div', 'field');
      curWrap.appendChild(el('label', '', 'Current Password'));
      const curIn = document.createElement('input');
      curIn.type = 'password';
      curIn.required = true;
      curWrap.appendChild(curIn);

      const newWrap = el('div', 'field');
      newWrap.appendChild(el('label', '', 'New Password (min 8 chars)'));
      const newIn = document.createElement('input');
      newIn.type = 'password';
      newIn.minLength = 8;
      newIn.required = true;
      newWrap.appendChild(newIn);

      pwForm.appendChild(curWrap);
      pwForm.appendChild(newWrap);
      const pwSubmit = el('button', 'btn btn-outline btn-sm', 'Update Password');
      pwSubmit.type = 'submit';
      pwForm.appendChild(pwSubmit);
      pwForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await api('/api/auth/password', {
            method: 'POST',
            body: { currentPassword: curIn.value, newPassword: newIn.value },
          });
          curIn.value = '';
          newIn.value = '';
          toast('Password updated.');
        } catch (err) {
          toast(err.message || 'Could not update password.', true);
        }
      });
      pwCard.appendChild(pwForm);
      cmsStage.appendChild(pwCard);
    }

    const dataCard = makeCard('Backup, Import & Defaults');
    const acts = el('div', 'image-actions');
    const expBtn = el('button', 'btn btn-outline btn-sm', 'Export JSON Backup');
    expBtn.type = 'button';
    expBtn.addEventListener('click', exportJsonBackup);

    const impIn = document.createElement('input');
    impIn.type = 'file';
    impIn.accept = 'application/json';
    impIn.hidden = true;
    impIn.addEventListener('change', async () => {
      if (!impIn.files || !impIn.files[0]) return;
      try {
        const text = await impIn.files[0].text();
        const parsed = JSON.parse(text);
        if (!parsed || !Array.isArray(parsed.projects)) {
          throw new Error('JSON file must include a projects array.');
        }
        state.data = deepMerge(defaults, parsed);
        markChanged();
        renderNav();
        renderTab();
        toast('Imported JSON into draft. Click Publish Live to deploy.');
      } catch (err) {
        toast(err.message || 'Invalid JSON file.', true);
      } finally {
        impIn.value = '';
      }
    });
    const impBtn = el('button', 'btn btn-outline btn-sm', 'Import JSON into Draft');
    impBtn.type = 'button';
    impBtn.addEventListener('click', () => impIn.click());

    const resetBtn = el('button', 'btn btn-danger-outline btn-sm', 'Reset Draft to Defaults');
    resetBtn.type = 'button';
    resetBtn.addEventListener('click', () => {
      openConfirm(
        'Reset Draft to Factory Defaults?',
        'Loads the original bundled portfolio content into your draft. Publish Live to apply it.',
        () => {
          state.data = clone(defaults);
          markChanged();
          renderNav();
          renderTab();
          toast('Draft reset to defaults.');
        },
        'Reset Draft'
      );
    });

    acts.appendChild(expBtn);
    acts.appendChild(impBtn);
    acts.appendChild(impIn);
    acts.appendChild(resetBtn);
    dataCard.appendChild(acts);
    cmsStage.appendChild(dataCard);
  }

  /* ── Render Active Tab ──────────────────────────────────────────────────── */
  function renderTab() {
    let kicker = 'STUDIO';
    let title = 'Overview';
    NAV_GROUPS.forEach((g) => {
      g.items.forEach((i) => {
        if (i.id === state.activeTab) {
          kicker = i.kicker;
          title = i.label;
        }
      });
    });
    topbarKicker.textContent = kicker;
    topbarTitle.textContent = title;
    cmsStage.textContent = '';

    if (state.activeTab === 'overview') renderOverview();
    else if (state.activeTab === 'global') renderGlobal();
    else if (state.activeTab === 'home') renderHome();
    else if (state.activeTab === 'projects') renderProjectsStudio();
    else if (state.activeTab === 'work') renderWorkTab();
    else if (state.activeTab === 'security') renderSecurityTab();
    else if (state.activeTab === 'about') renderAboutTab();
    else if (state.activeTab === 'contact') renderContactTab();
    else if (state.activeTab === 'media') renderMediaTab();
    else if (state.activeTab === 'inbox') renderInboxTab();
    else if (state.activeTab === 'settings') renderSettingsTab();
  }

  checkBootAuth();
})();
