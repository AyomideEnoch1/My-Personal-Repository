/* ==========================================================================
   Ayomide Enoch Portfolio CMS — Cloudflare Pages Functions API
   Route: /api/*  |  Binding: env.CMS_DB (Cloudflare D1)
   Pure Web Crypto runtime (zero Node.js dependencies)
   ========================================================================== */

const SESSION_COOKIE = 'ae_cms_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_REVISIONS = 25;
const LOGIN_MAX_FAILS = 6;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const INQUIRY_MAX_PER_HOUR = 10;
const INQUIRY_WINDOW_MS = 60 * 60 * 1000;
const VALID_INQUIRY_STATUSES = ['New', 'Reviewed', 'Replied', 'Archived'];

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function randomHex(bytesLen = 32) {
  const bytes = new Uint8Array(bytesLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(str) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(str)));
  return toHex(digest);
}

async function hashPassword(password, salt = randomHex(16)) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(String(password)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: enc.encode(salt),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return { salt, hash: `pbkdf2$${toHex(bits)}` };
}

async function timingSafeEqualStr(a, b) {
  const enc = new TextEncoder();
  const [da, db] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(String(a || ''))),
    crypto.subtle.digest('SHA-256', enc.encode(String(b || ''))),
  ]);
  return crypto.subtle.timingSafeEqual(da, db);
}

async function verifyPassword(password, salt, expectedHash) {
  if (!salt || !expectedHash || !expectedHash.startsWith('pbkdf2$')) return false;
  const derived = await hashPassword(password, salt);
  return timingSafeEqualStr(derived.hash, expectedHash);
}

function jsonResponse(status, payload, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function parseCookies(request) {
  const raw = request.headers.get('Cookie') || '';
  const out = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      try {
        out[k] = decodeURIComponent(v);
      } catch {
        out[k] = v;
      }
    }
  }
  return out;
}

function makeSessionCookie(request, value, maxAgeSeconds) {
  const isHttps = new URL(request.url).protocol === 'https:';
  const sec = isHttps ? '; Secure' : '';
  return `${SESSION_COOKIE}=${encodeURIComponent(value)}; HttpOnly; SameSite=Lax${sec}; Path=/; Max-Age=${maxAgeSeconds}`;
}

function getClientIp(request) {
  return (
    request.headers.get('CF-Connecting-IP') ||
    (request.headers.get('X-Forwarded-For') || '').split(',')[0].trim() ||
    'unknown'
  );
}

async function readJson(request) {
  const text = await request.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    const err = new Error('Invalid JSON payload.');
    err.status = 400;
    throw err;
  }
}

async function checkRateLimit(db, bucket, maxAttempts, windowMs) {
  const row = await db
    .prepare('SELECT attempts, locked_until FROM rate_limits WHERE bucket = ?')
    .bind(bucket)
    .first();
  if (!row) return { allowed: true, retryAfterSec: 0 };
  const now = Date.now();
  if (row.locked_until && Number(row.locked_until) > now) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((Number(row.locked_until) - now) / 1000),
    };
  }
  let attempts = [];
  try {
    attempts = JSON.parse(row.attempts || '[]').filter((ts) => now - Number(ts) < windowMs);
  } catch {
    attempts = [];
  }
  return { allowed: attempts.length < maxAttempts, retryAfterSec: Math.ceil(windowMs / 1000) };
}

async function recordRateAttempt(db, bucket, maxAttempts, windowMs) {
  const now = Date.now();
  const row = await db
    .prepare('SELECT attempts FROM rate_limits WHERE bucket = ?')
    .bind(bucket)
    .first();
  let attempts = [];
  if (row) {
    try {
      attempts = JSON.parse(row.attempts || '[]').filter((ts) => now - Number(ts) < windowMs);
    } catch {
      attempts = [];
    }
  }
  attempts.push(now);
  const lockedUntil = attempts.length >= maxAttempts ? now + windowMs : 0;
  await db
    .prepare(
      `INSERT INTO rate_limits (bucket, attempts, locked_until)
       VALUES (?, ?, ?)
       ON CONFLICT(bucket) DO UPDATE SET attempts = excluded.attempts, locked_until = excluded.locked_until`
    )
    .bind(bucket, JSON.stringify(attempts), lockedUntil)
    .run();
}

async function clearRateLimit(db, bucket) {
  await db.prepare('DELETE FROM rate_limits WHERE bucket = ?').bind(bucket).run();
}

async function getActiveSession(db, request) {
  const token = parseCookies(request)[SESSION_COOKIE] || '';
  if (!token || token.length < 32) return null;
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  const session = await db
    .prepare(
      `SELECT s.token_hash, s.email, s.csrf_token, s.expires_at, u.name
       FROM admin_sessions s
       JOIN admin_users u ON u.email = s.email
       WHERE s.token_hash = ?`
    )
    .bind(tokenHash)
    .first();
  if (!session) return null;
  if (Number(session.expires_at) <= now) {
    await db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(tokenHash).run();
    return null;
  }
  return session;
}

async function createSession(db, email) {
  const rawToken = randomHex(32);
  const tokenHash = await sha256Hex(rawToken);
  const csrfToken = randomHex(32);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  await db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').bind(now).run();
  await db
    .prepare(
      'INSERT INTO admin_sessions (token_hash, email, csrf_token, created_at, expires_at) VALUES (?, ?, ?, ?, ?)'
    )
    .bind(tokenHash, email, csrfToken, now, expiresAt)
    .run();
  return { rawToken, csrfToken, expiresAt };
}

async function requireAdmin(db, request, checkCsrf = false) {
  const session = await getActiveSession(db, request);
  if (!session) {
    return { error: jsonResponse(401, { ok: false, error: 'Authentication required.' }) };
  }
  if (checkCsrf) {
    const sentCsrf = request.headers.get('X-CSRF-Token') || '';
    const valid = sentCsrf.length >= 32 && (await timingSafeEqualStr(sentCsrf, session.csrf_token));
    if (!valid) {
      return {
        error: jsonResponse(403, { ok: false, error: 'Invalid CSRF token. Refresh and retry.' }),
      };
    }
  }
  return { session };
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function parseJsonSafe(raw, fallback) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function listMedia(db) {
  const res = await db
    .prepare(
      'SELECT id, filename, mime_type, byte_size, created_at FROM media_assets ORDER BY created_at DESC'
    )
    .all();
  return (res.results || []).map((row) => ({
    id: row.id,
    filename: row.filename,
    mimeType: row.mime_type,
    byteSize: row.byte_size,
    url: `/api/media/${row.id}`,
    createdAt: row.created_at,
  }));
}

async function listRevisions(db) {
  const res = await db
    .prepare(
      'SELECT id, version, summary, created_by, created_at FROM cms_revisions ORDER BY id DESC LIMIT 25'
    )
    .all();
  return (res.results || []).map((row) => ({
    id: row.id,
    version: row.version,
    summary: row.summary,
    createdBy: row.created_by,
    createdAt: row.created_at,
  }));
}

async function listInquiries(db) {
  const res = await db
    .prepare('SELECT id, name, email, scopes, message, status, notes, created_at, updated_at FROM inquiries ORDER BY created_at DESC')
    .all();
  return (res.results || []).map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    scopes: parseJsonSafe(row.scopes, []),
    message: row.message,
    status: row.status,
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

async function pruneRevisions(db) {
  await db
    .prepare(
      `DELETE FROM cms_revisions
       WHERE id NOT IN (SELECT id FROM cms_revisions ORDER BY id DESC LIMIT ?)`
    )
    .bind(MAX_REVISIONS)
    .run();
}

async function readCmsDoc(db) {
  const row = await db
    .prepare('SELECT key, version, payload, updated_by, updated_at FROM cms_document WHERE key = ?')
    .bind('main')
    .first();
  if (!row) {
    return { exists: false, version: 0, data: null, updatedBy: null, updatedAt: null };
  }
  return {
    exists: true,
    version: Number(row.version) || 1,
    data: parseJsonSafe(row.payload, null),
    updatedBy: row.updated_by,
    updatedAt: row.updated_at,
  };
}

export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method.toUpperCase();
  const url = new URL(request.url);
  let pathname = url.pathname;
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    return jsonResponse(400, { ok: false, error: 'Malformed URL.' });
  }
  // Normalize trailing slash (except root /api/)
  if (pathname.length > 5 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
  }

  const db = env.CMS_DB;
  if (!db) {
    return jsonResponse(503, {
      ok: false,
      error: 'CMS database binding (CMS_DB) is not configured.',
    });
  }

  try {
    // ── Health Probe ───────────────────────────────────────────────────────
    if (pathname === '/api/health' && method === 'GET') {
      const adminRow = await db.prepare('SELECT COUNT(*) AS cnt FROM admin_users').first();
      const doc = await readCmsDoc(db);
      return jsonResponse(200, {
        ok: true,
        service: 'portfolio-cms',
        dbConnected: true,
        setupComplete: Number(adminRow?.cnt || 0) > 0,
        cmsVersion: doc.version,
        updatedAt: doc.updatedAt,
      });
    }

    // ── Public CMS Read ────────────────────────────────────────────────────
    if (pathname === '/api/cms' && method === 'GET') {
      const doc = await readCmsDoc(db);
      return jsonResponse(200, {
        ok: true,
        exists: doc.exists,
        version: doc.version,
        updatedAt: doc.updatedAt,
        data: doc.data,
      });
    }

    // ── Public Media Serve ─────────────────────────────────────────────────
    const mediaServeMatch = pathname.match(/^\/api\/media\/([a-zA-Z0-9._-]+)$/);
    if (mediaServeMatch && method === 'GET') {
      const id = mediaServeMatch[1];
      const row = await db
        .prepare('SELECT mime_type, data_base64 FROM media_assets WHERE id = ?')
        .bind(id)
        .first();
      if (!row) {
        return jsonResponse(404, { ok: false, error: 'Media asset not found.' });
      }
      const bytes = base64ToBytes(row.data_base64);
      return new Response(bytes, {
        status: 200,
        headers: {
          'Content-Type': row.mime_type,
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // ── Public Contact Inquiry Submission ──────────────────────────────────
    if (pathname === '/api/inquiries' && method === 'POST') {
      const ip = getClientIp(request);
      const bucket = `inquiry:${ip}`;
      const limit = await checkRateLimit(db, bucket, INQUIRY_MAX_PER_HOUR, INQUIRY_WINDOW_MS);
      if (!limit.allowed) {
        return jsonResponse(429, {
          ok: false,
          error: 'Too many submissions from this connection. Please try again later.',
        });
      }
      const body = await readJson(request);
      const name = String(body.name || '').trim().slice(0, 120);
      const email = String(body.email || '').trim().toLowerCase().slice(0, 180);
      const message = String(body.message || '').trim().slice(0, 4000);
      const rawScopes = Array.isArray(body.scopes) ? body.scopes : [];
      const scopes = rawScopes
        .map((s) => String(s || '').trim().slice(0, 60))
        .filter(Boolean)
        .slice(0, 10);

      if (!name || name.length < 2) {
        return jsonResponse(400, { ok: false, error: 'Please enter your name.' });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResponse(400, { ok: false, error: 'Please enter a valid email address.' });
      }
      if (!message || message.length < 8) {
        return jsonResponse(400, { ok: false, error: 'Please include a short brief (at least 8 characters).' });
      }

      const id = `inq-${crypto.randomUUID().slice(0, 12)}`;
      await recordRateAttempt(db, bucket, INQUIRY_MAX_PER_HOUR, INQUIRY_WINDOW_MS);
      await db
        .prepare(
          'INSERT INTO inquiries (id, name, email, scopes, message, status) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .bind(id, name, email, JSON.stringify(scopes), message, 'New')
        .run();

      return jsonResponse(201, { ok: true, id });
    }

    // ── Auth Status ────────────────────────────────────────────────────────
    if (pathname === '/api/auth/status' && method === 'GET') {
      const adminRow = await db.prepare('SELECT COUNT(*) AS cnt FROM admin_users').first();
      const setupComplete = Number(adminRow?.cnt || 0) > 0;
      const session = await getActiveSession(db, request);
      return jsonResponse(200, {
        ok: true,
        setupComplete,
        authenticated: Boolean(session),
        user: session ? { email: session.email, name: session.name } : null,
        csrfToken: session ? session.csrf_token : null,
      });
    }

    // ── First-Time Admin Setup (Locks permanently once created) ────────────
    if (pathname === '/api/auth/setup' && method === 'POST') {
      const adminRow = await db.prepare('SELECT COUNT(*) AS cnt FROM admin_users').first();
      if (Number(adminRow?.cnt || 0) > 0) {
        return jsonResponse(403, {
          ok: false,
          error: 'Admin account is already configured. Please sign in.',
        });
      }
      const body = await readJson(request);
      const name = String(body.name || 'Ayomide Enoch').trim().slice(0, 100);
      const email = String(body.email || '').trim().toLowerCase().slice(0, 180);
      const password = String(body.password || '');

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResponse(400, { ok: false, error: 'Enter a valid admin email address.' });
      }
      if (password.length < 8) {
        return jsonResponse(400, { ok: false, error: 'Password must be at least 8 characters.' });
      }

      const { salt, hash } = await hashPassword(password);
      await db
        .prepare('INSERT INTO admin_users (email, name, salt, hash) VALUES (?, ?, ?, ?)')
        .bind(email, name || 'Admin', salt, hash)
        .run();

      const { rawToken, csrfToken } = await createSession(db, email);
      return jsonResponse(
        201,
        { ok: true, user: { email, name: name || 'Admin' }, csrfToken },
        { 'Set-Cookie': makeSessionCookie(request, rawToken, Math.floor(SESSION_TTL_MS / 1000)) }
      );
    }

    // ── Admin Login (IP Rate-Limited) ──────────────────────────────────────
    if (pathname === '/api/auth/login' && method === 'POST') {
      const ip = getClientIp(request);
      const bucket = `login:${ip}`;
      const limit = await checkRateLimit(db, bucket, LOGIN_MAX_FAILS, LOGIN_WINDOW_MS);
      if (!limit.allowed) {
        const mins = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
        return jsonResponse(429, {
          ok: false,
          error: `Too many failed login attempts. Try again in ${mins} minute(s).`,
        });
      }

      const body = await readJson(request);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const user = await db
        .prepare('SELECT email, name, salt, hash FROM admin_users WHERE email = ?')
        .bind(email)
        .first();

      const valid = user ? await verifyPassword(password, user.salt, user.hash) : false;
      if (!valid) {
        await recordRateAttempt(db, bucket, LOGIN_MAX_FAILS, LOGIN_WINDOW_MS);
        return jsonResponse(401, { ok: false, error: 'Invalid email or password.' });
      }

      await clearRateLimit(db, bucket);
      const { rawToken, csrfToken } = await createSession(db, user.email);
      return jsonResponse(
        200,
        { ok: true, user: { email: user.email, name: user.name }, csrfToken },
        { 'Set-Cookie': makeSessionCookie(request, rawToken, Math.floor(SESSION_TTL_MS / 1000)) }
      );
    }

    // ── Admin Logout ───────────────────────────────────────────────────────
    if (pathname === '/api/auth/logout' && method === 'POST') {
      const token = parseCookies(request)[SESSION_COOKIE] || '';
      if (token) {
        const tokenHash = await sha256Hex(token);
        await db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(tokenHash).run();
      }
      return jsonResponse(200, { ok: true }, { 'Set-Cookie': makeSessionCookie(request, '', 0) });
    }

    // ── Admin Password Rotation ────────────────────────────────────────────
    if (pathname === '/api/auth/password' && method === 'POST') {
      const auth = await requireAdmin(db, request, true);
      if (auth.error) return auth.error;
      const body = await readJson(request);
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');
      if (newPassword.length < 8) {
        return jsonResponse(400, { ok: false, error: 'New password must be at least 8 characters.' });
      }
      const user = await db
        .prepare('SELECT email, salt, hash FROM admin_users WHERE email = ?')
        .bind(auth.session.email)
        .first();
      if (!user || !(await verifyPassword(currentPassword, user.salt, user.hash))) {
        return jsonResponse(400, { ok: false, error: 'Current password is incorrect.' });
      }
      const { salt, hash } = await hashPassword(newPassword);
      await db
        .prepare("UPDATE admin_users SET salt = ?, hash = ?, updated_at = datetime('now') WHERE email = ?")
        .bind(salt, hash, user.email)
        .run();
      return jsonResponse(200, { ok: true });
    }

    // ── Admin Bootstrap ────────────────────────────────────────────────────
    if (pathname === '/api/admin/bootstrap' && method === 'GET') {
      const auth = await requireAdmin(db, request, false);
      if (auth.error) return auth.error;
      const [doc, revisions, media, inquiries] = await Promise.all([
        readCmsDoc(db),
        listRevisions(db),
        listMedia(db),
        listInquiries(db),
      ]);
      return jsonResponse(200, {
        ok: true,
        user: { email: auth.session.email, name: auth.session.name },
        csrfToken: auth.session.csrf_token,
        cms: {
          exists: doc.exists,
          version: doc.version,
          updatedBy: doc.updatedBy,
          updatedAt: doc.updatedAt,
          data: doc.data,
        },
        revisions,
        media,
        inquiries,
      });
    }

    // ── Admin Save & Publish CMS Document ──────────────────────────────────
    if (pathname === '/api/admin/cms' && method === 'PUT') {
      const auth = await requireAdmin(db, request, true);
      if (auth.error) return auth.error;
      const body = await readJson(request);
      const nextData = body.data;
      const summary = String(body.summary || 'Published content update').trim().slice(0, 140);

      if (!nextData || typeof nextData !== 'object' || Array.isArray(nextData)) {
        return jsonResponse(400, { ok: false, error: 'Invalid CMS payload.' });
      }
      if (!Array.isArray(nextData.projects)) {
        return jsonResponse(400, { ok: false, error: 'CMS payload must include a projects array.' });
      }

      const prev = await readCmsDoc(db);
      const nextVersion = prev.exists ? prev.version + 1 : 1;
      const serialized = JSON.stringify(nextData);
      if (serialized.length > 2 * 1024 * 1024) {
        return jsonResponse(413, { ok: false, error: 'CMS payload exceeds 2 MB limit.' });
      }

      if (prev.exists && prev.data) {
        await db
          .prepare(
            'INSERT INTO cms_revisions (version, summary, payload, created_by) VALUES (?, ?, ?, ?)'
          )
          .bind(prev.version, `Before v${nextVersion}: ${summary}`, JSON.stringify(prev.data), auth.session.email)
          .run();
      }

      await db
        .prepare(
          `INSERT INTO cms_document (key, version, payload, updated_by, updated_at)
           VALUES ('main', ?, ?, ?, datetime('now'))
           ON CONFLICT(key) DO UPDATE SET
             version = excluded.version,
             payload = excluded.payload,
             updated_by = excluded.updated_by,
             updated_at = datetime('now')`
        )
        .bind(nextVersion, serialized, auth.session.email)
        .run();

      await pruneRevisions(db);
      const [updatedDoc, revisions] = await Promise.all([readCmsDoc(db), listRevisions(db)]);
      return jsonResponse(200, {
        ok: true,
        version: updatedDoc.version,
        updatedAt: updatedDoc.updatedAt,
        revisions,
      });
    }

    // ── Admin Restore Revision ─────────────────────────────────────────────
    const revMatch = pathname.match(/^\/api\/admin\/revisions\/(\d+)\/restore$/);
    if (revMatch && method === 'POST') {
      const auth = await requireAdmin(db, request, true);
      if (auth.error) return auth.error;
      const revId = Number(revMatch[1]);
      const rev = await db
        .prepare('SELECT id, version, summary, payload FROM cms_revisions WHERE id = ?')
        .bind(revId)
        .first();
      if (!rev) {
        return jsonResponse(404, { ok: false, error: 'Revision not found.' });
      }

      const prev = await readCmsDoc(db);
      const nextVersion = prev.exists ? prev.version + 1 : 1;
      if (prev.exists && prev.data) {
        await db
          .prepare(
            'INSERT INTO cms_revisions (version, summary, payload, created_by) VALUES (?, ?, ?, ?)'
          )
          .bind(prev.version, `Before restoring v${rev.version}`, JSON.stringify(prev.data), auth.session.email)
          .run();
      }

      await db
        .prepare(
          `INSERT INTO cms_document (key, version, payload, updated_by, updated_at)
           VALUES ('main', ?, ?, ?, datetime('now'))
           ON CONFLICT(key) DO UPDATE SET
             version = excluded.version,
             payload = excluded.payload,
             updated_by = excluded.updated_by,
             updated_at = datetime('now')`
        )
        .bind(nextVersion, rev.payload, auth.session.email)
        .run();

      await pruneRevisions(db);
      const [updatedDoc, revisions] = await Promise.all([readCmsDoc(db), listRevisions(db)]);
      return jsonResponse(200, {
        ok: true,
        version: updatedDoc.version,
        updatedAt: updatedDoc.updatedAt,
        data: updatedDoc.data,
        revisions,
      });
    }

    // ── Admin Media Upload ─────────────────────────────────────────────────
    if (pathname === '/api/admin/upload' && method === 'POST') {
      const auth = await requireAdmin(db, request, true);
      if (auth.error) return auth.error;
      const body = await readJson(request);
      const filename = String(body.filename || 'upload.png').slice(0, 120);
      const dataUrl = String(body.dataUrl || '');
      const match = dataUrl.match(/^data:(image\/(png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        return jsonResponse(400, {
          ok: false,
          error: 'Invalid image format. Upload PNG, JPG, WEBP, or GIF.',
        });
      }
      const b64 = match[3];
      const approxBytes = Math.floor((b64.length * 3) / 4);
      if (approxBytes > MAX_UPLOAD_BYTES) {
        return jsonResponse(400, {
          ok: false,
          error: 'Image exceeds the 4 MB upload limit.',
        });
      }
      const rawExt = match[2].toLowerCase() === 'jpeg' ? 'jpg' : match[2].toLowerCase();
      const mimeType = rawExt === 'jpg' ? 'image/jpeg' : `image/${rawExt}`;
      const base =
        filename
          .replace(/\.[^.]+$/, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 36) || 'asset';
      const id = `${base}-${Date.now().toString(36)}-${randomHex(3)}.${rawExt}`;

      await db
        .prepare(
          'INSERT INTO media_assets (id, filename, mime_type, byte_size, data_base64) VALUES (?, ?, ?, ?, ?)'
        )
        .bind(id, filename, mimeType, approxBytes, b64)
        .run();

      const media = await listMedia(db);
      return jsonResponse(201, {
        ok: true,
        asset: { id, filename, mimeType, byteSize: approxBytes, url: `/api/media/${id}` },
        media,
      });
    }

    // ── Admin Media Delete ─────────────────────────────────────────────────
    const mediaDelMatch = pathname.match(/^\/api\/admin\/media\/([a-zA-Z0-9._-]+)$/);
    if (mediaDelMatch && method === 'DELETE') {
      const auth = await requireAdmin(db, request, true);
      if (auth.error) return auth.error;
      const id = mediaDelMatch[1];
      const res = await db.prepare('DELETE FROM media_assets WHERE id = ?').bind(id).run();
      if (!res.meta?.changes) {
        return jsonResponse(404, { ok: false, error: 'Media asset not found.' });
      }
      return jsonResponse(200, { ok: true, media: await listMedia(db) });
    }

    // ── Admin Inquiry Update / Delete ──────────────────────────────────────
    const inqMatch = pathname.match(/^\/api\/admin\/inquiries\/([a-zA-Z0-9_-]+)$/);
    if (inqMatch) {
      const auth = await requireAdmin(db, request, true);
      if (auth.error) return auth.error;
      const id = inqMatch[1];
      if (method === 'PATCH') {
        const body = await readJson(request);
        const cur = await db
          .prepare('SELECT id, status, notes FROM inquiries WHERE id = ?')
          .bind(id)
          .first();
        if (!cur) return jsonResponse(404, { ok: false, error: 'Inquiry not found.' });
        const nextStatus =
          typeof body.status === 'string' && VALID_INQUIRY_STATUSES.includes(body.status)
            ? body.status
            : cur.status;
        const nextNotes =
          typeof body.notes === 'string' ? body.notes.slice(0, 2000) : cur.notes || '';
        await db
          .prepare("UPDATE inquiries SET status = ?, notes = ?, updated_at = datetime('now') WHERE id = ?")
          .bind(nextStatus, nextNotes, id)
          .run();
        return jsonResponse(200, { ok: true, inquiries: await listInquiries(db) });
      }
      if (method === 'DELETE') {
        const res = await db.prepare('DELETE FROM inquiries WHERE id = ?').bind(id).run();
        if (!res.meta?.changes) return jsonResponse(404, { ok: false, error: 'Inquiry not found.' });
        return jsonResponse(200, { ok: true, inquiries: await listInquiries(db) });
      }
    }

    return jsonResponse(404, { ok: false, error: 'API endpoint not found.' });
  } catch (err) {
    const status = err && Number(err.status) ? Number(err.status) : 500;
    const message = status < 500 && err instanceof Error ? err.message : 'Internal server error.';
    console.error(JSON.stringify({ service: 'portfolio-cms', path: pathname, status, error: String(err) }));
    return jsonResponse(status, { ok: false, error: message });
  }
}
