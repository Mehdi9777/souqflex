// SouqFlex — API core. Framework-agnostic request handler used by the Vercel
// serverless function in api/[...path].js. Routes every /api/* request to the
// right handler and talks to the storage layer.

import {
  hashPassword,
  verifyPassword,
  signSession,
  verifySession,
  verifyTotp,
  randomId,
  sha256Hex,
  anonymizeIp,
  parseCookies,
  serializeCookie,
} from './security.mjs';
import {
  putJson,
  getJson,
  listJson,
  putFile,
  storageStatus,
} from './store.mjs';

const ENV = {
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || '',
  ADMIN_PASSWORD_HASH: process.env.ADMIN_PASSWORD_HASH || '',
  ADMIN_TOTP_SECRET: process.env.ADMIN_TOTP_SECRET || '',
  SESSION_SECRET: process.env.SESSION_SECRET || '',
  BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN || '',
};

// Canonical category keys. The web client localises these into EN/FR/Darija.
export const CATEGORIES = [
  'vehicles',
  'property',
  'electronics',
  'home',
  'fashion',
  'leisure',
  'services',
  'pets',
  'business',
];

const SESSION_COOKIE = 'sf_session';
const USER_TTL = 60 * 60 * 24 * 7; // 7 days
const ADMIN_TTL = 60 * 60 * 8; // 8 hours

/* ----------------------------------------------------------------- helpers */

function send(res, status, data, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(extraHeaders)) res.setHeader(k, v);
  res.end(JSON.stringify(data));
}

function clean(value, max = 1000) {
  if (value == null) return '';
  return String(value).trim().slice(0, max);
}

function normEmail(value) {
  return clean(value, 254).toLowerCase();
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function priceNum(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n);
}

function userKey(email) {
  return `data/users/${sha256Hex(normEmail(email))}.json`;
}

function getPathSegments(req) {
  const p = req.query?.path;
  if (Array.isArray(p)) return p;
  if (typeof p === 'string') return p.split('/').filter(Boolean);
  const url = req.url || '';
  const path = url.split('?')[0].replace(/^\/api\/?/, '');
  return path.split('/').filter(Boolean);
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  if (req.method === 'GET' || req.method === 'HEAD') return {};
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    if (!chunks.length) return {};
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return {};
  }
}

function clientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (xff) return String(xff).split(',')[0].trim();
  return req.socket?.remoteAddress || '';
}

function shortUa(ua) {
  if (!ua) return null;
  const s = String(ua);
  const device = /Mobile|Android|iPhone|iPad/i.test(s) ? 'mobile' : 'desktop';
  let browser = 'other';
  if (/Edg\//.test(s)) browser = 'Edge';
  else if (/Chrome\//.test(s)) browser = 'Chrome';
  else if (/Firefox\//.test(s)) browser = 'Firefox';
  else if (/Safari\//.test(s)) browser = 'Safari';
  return `${device}/${browser}`;
}

// Captures lightweight, privacy-conscious provenance. We never persist raw IPs
// — only a salted, non-reversible fingerprint plus coarse geo from Vercel.
function captureMeta(ctx) {
  const { req, body } = ctx;
  const utm = {
    source: clean(body?.utm?.source || body?.utm_source, 120) || null,
    medium: clean(body?.utm?.medium || body?.utm_medium, 120) || null,
    campaign: clean(body?.utm?.campaign || body?.utm_campaign, 120) || null,
  };
  const referer = req.headers.referer || req.headers.referrer || '';
  let referrerHost = '';
  try {
    referrerHost = referer ? new URL(referer).host : '';
  } catch {
    referrerHost = '';
  }
  const isSelf = referrerHost.includes('souqflex') || referrerHost.includes('localhost');
  const source = utm.source || (referrerHost && !isSelf ? referrerHost : '') || 'direct';
  return {
    source,
    utm,
    referrer: referrerHost || null,
    country: req.headers['x-vercel-ip-country'] || null,
    region: req.headers['x-vercel-ip-country-region'] || null,
    ipHash: anonymizeIp(clientIp(req), ENV.SESSION_SECRET || 'souqflex'),
    ua: shortUa(req.headers['user-agent']),
    at: new Date().toISOString(),
  };
}

async function audit(action, { actor = 'anonymous', target = null, detail = null, meta = null } = {}) {
  const entry = {
    id: randomId('aud'),
    action,
    actor,
    target,
    detail,
    source: meta?.source || null,
    country: meta?.country || null,
    actorFingerprint: meta?.ipHash || null,
    createdAt: new Date().toISOString(),
  };
  try {
    await putJson(`data/audit/${entry.id}.json`, entry);
  } catch {
    // Auditing must never break the primary request.
  }
}

function setSession(res, payload, ttl) {
  const token = signSession(payload, ENV.SESSION_SECRET, ttl);
  res.setHeader('Set-Cookie', serializeCookie(SESSION_COOKIE, token, { maxAge: ttl }));
}

function clearSession(res) {
  res.setHeader('Set-Cookie', serializeCookie(SESSION_COOKIE, '', { maxAge: 0 }));
}

function requireAdmin(ctx) {
  const s = ctx.session;
  if (!s || s.role !== 'admin' || !s.tfa) return null;
  if (ENV.ADMIN_EMAIL && normEmail(s.email) !== normEmail(ENV.ADMIN_EMAIL)) return null;
  return s;
}

/* -------------------------------------------------------------- shaping */

function publicUser(u) {
  return { id: u.id, email: u.email, name: u.name, role: u.role, createdAt: u.createdAt };
}

function adminUser(u) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    status: u.status,
    createdAt: u.createdAt,
    source: u.meta?.source || null,
    country: u.meta?.country || null,
    fingerprint: u.meta?.ipHash || null,
  };
}

function browseListing(l) {
  return {
    id: l.id,
    title: l.title,
    description: l.description,
    price: l.price,
    currency: l.currency,
    category: l.category,
    city: l.city,
    photos: l.photos,
    status: l.status,
    createdAt: l.createdAt,
  };
}

function ownerListing(l) {
  return { ...browseListing(l), contact: l.contact };
}

/* ------------------------------------------------------------- uploads */

function parseDataUrl(input) {
  if (typeof input === 'string') {
    const m = /^data:([\w/+.-]+);base64,(.+)$/s.exec(input);
    if (!m) return null;
    if (!m[1].startsWith('image/')) return null;
    return { contentType: m[1], buffer: Buffer.from(m[2], 'base64') };
  }
  if (input && typeof input === 'object' && input.data) {
    const contentType = String(input.contentType || 'image/jpeg');
    if (!contentType.startsWith('image/')) return null;
    const raw = String(input.data).replace(/^data:[^,]+,/, '');
    return { contentType, buffer: Buffer.from(raw, 'base64') };
  }
  return null;
}

function extFor(contentType) {
  const map = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/avif': 'avif',
  };
  return map[contentType] || 'img';
}

async function uploadPhotos(listingId, photos) {
  if (!Array.isArray(photos) || photos.length === 0) return [];
  const out = [];
  let i = 0;
  for (const p of photos.slice(0, 6)) {
    const parsed = parseDataUrl(p);
    if (!parsed) continue;
    if (parsed.buffer.length === 0 || parsed.buffer.length > 5 * 1024 * 1024) continue;
    try {
      const { url } = await putFile(
        `uploads/listings/${listingId}/${i}.${extFor(parsed.contentType)}`,
        parsed.buffer,
        parsed.contentType,
      );
      out.push(url);
      i += 1;
    } catch {
      // Skip a failed photo rather than failing the whole submission.
    }
  }
  return out;
}

/* ------------------------------------------------------------- handlers */

function health(_ctx, res) {
  const storage = storageStatus();
  const missing = [];
  if (!ENV.ADMIN_EMAIL) missing.push('ADMIN_EMAIL');
  if (!ENV.ADMIN_PASSWORD_HASH) missing.push('ADMIN_PASSWORD_HASH');
  if (!ENV.ADMIN_TOTP_SECRET) missing.push('ADMIN_TOTP_SECRET');
  if (!ENV.SESSION_SECRET) missing.push('SESSION_SECRET');
  if (!storage.blobConfigured) missing.push('BLOB_READ_WRITE_TOKEN');

  const warnings = [];
  if (!storage.blobConfigured) {
    warnings.push(
      'Vercel Blob is not configured (BLOB_READ_WRITE_TOKEN missing). The API is using an ephemeral in-memory store; data and uploads will NOT persist. Connect a Vercel Blob store in Vercel Storage, or set BLOB_READ_WRITE_TOKEN.',
    );
  }
  if (!ENV.SESSION_SECRET) warnings.push('SESSION_SECRET missing — login/register are disabled until it is set.');
  if (!ENV.ADMIN_PASSWORD_HASH || !ENV.ADMIN_TOTP_SECRET) {
    warnings.push('Admin login is disabled until ADMIN_PASSWORD_HASH and ADMIN_TOTP_SECRET are set.');
  }

  return send(res, 200, {
    ok: missing.length === 0,
    service: 'souqflex-api',
    time: new Date().toISOString(),
    storage,
    env: {
      ADMIN_EMAIL: Boolean(ENV.ADMIN_EMAIL),
      ADMIN_PASSWORD_HASH: Boolean(ENV.ADMIN_PASSWORD_HASH),
      ADMIN_TOTP_SECRET: Boolean(ENV.ADMIN_TOTP_SECRET),
      SESSION_SECRET: Boolean(ENV.SESSION_SECRET),
      BLOB_READ_WRITE_TOKEN: storage.blobConfigured,
    },
    missing,
    warnings,
  });
}

async function authRegister(ctx, res) {
  if (!ENV.SESSION_SECRET) return send(res, 503, { error: 'session_secret_missing' });
  const email = normEmail(ctx.body.email);
  const password = String(ctx.body.password || '');
  const name = clean(ctx.body.name, 120) || email.split('@')[0];
  if (!isEmail(email)) return send(res, 400, { error: 'invalid_email' });
  if (password.length < 8) return send(res, 400, { error: 'weak_password' });
  if (ENV.ADMIN_EMAIL && email === normEmail(ENV.ADMIN_EMAIL)) {
    return send(res, 409, { error: 'reserved_email' });
  }
  if (await getJson(userKey(email))) return send(res, 409, { error: 'email_taken' });

  const meta = captureMeta(ctx);
  const user = {
    id: randomId('usr'),
    email,
    name,
    passwordHash: hashPassword(password),
    role: 'user',
    status: 'active',
    createdAt: new Date().toISOString(),
    meta,
  };
  await putJson(userKey(email), user);
  await audit('user.register', { actor: email, meta });
  setSession(res, { uid: user.id, email, role: 'user', name }, USER_TTL);
  return send(res, 201, { user: publicUser(user) });
}

async function authLogin(ctx, res) {
  if (!ENV.SESSION_SECRET) return send(res, 503, { error: 'session_secret_missing' });
  const email = normEmail(ctx.body.email);
  const password = String(ctx.body.password || '');
  const code = clean(ctx.body.token || ctx.body.totp || ctx.body.code, 12);
  const meta = captureMeta(ctx);

  if (ENV.ADMIN_EMAIL && email === normEmail(ENV.ADMIN_EMAIL)) {
    if (!ENV.ADMIN_PASSWORD_HASH || !verifyPassword(password, ENV.ADMIN_PASSWORD_HASH)) {
      await audit('admin.login.fail', { actor: `admin:${email}`, detail: 'bad_password', meta });
      return send(res, 401, { error: 'invalid_credentials' });
    }
    if (!ENV.ADMIN_TOTP_SECRET) return send(res, 503, { error: 'totp_not_configured' });
    if (!code) return send(res, 401, { error: 'totp_required' });
    if (!verifyTotp(ENV.ADMIN_TOTP_SECRET, code)) {
      await audit('admin.login.fail', { actor: `admin:${email}`, detail: 'bad_totp', meta });
      return send(res, 401, { error: 'invalid_totp' });
    }
    setSession(res, { uid: 'admin', email, role: 'admin', tfa: true, name: 'Administrator' }, ADMIN_TTL);
    await audit('admin.login.success', { actor: `admin:${email}`, meta });
    return send(res, 200, { user: { id: 'admin', email, name: 'Administrator', role: 'admin' } });
  }

  const user = await getJson(userKey(email));
  if (!user || !verifyPassword(password, user.passwordHash)) {
    await audit('user.login.fail', { actor: email, meta });
    return send(res, 401, { error: 'invalid_credentials' });
  }
  if (user.status === 'blocked') return send(res, 403, { error: 'account_blocked' });
  setSession(res, { uid: user.id, email, role: 'user', name: user.name }, USER_TTL);
  await audit('user.login.success', { actor: email, meta });
  return send(res, 200, { user: publicUser(user) });
}

function authLogout(_ctx, res) {
  clearSession(res);
  return send(res, 200, { ok: true });
}

async function authMe(ctx, res) {
  if (!ctx.session) return send(res, 401, { error: 'unauthenticated' });
  if (ctx.session.role === 'admin') {
    return send(res, 200, {
      user: { id: 'admin', email: ctx.session.email, name: 'Administrator', role: 'admin' },
    });
  }
  const user = await getJson(userKey(ctx.session.email));
  if (!user) return send(res, 401, { error: 'unauthenticated' });
  return send(res, 200, { user: publicUser(user) });
}

async function submitListing(ctx, res) {
  const b = ctx.body || {};
  const title = clean(b.title, 140);
  const description = clean(b.description, 4000);
  const category = clean(b.category, 40);
  const city = clean(b.city, 80);
  const price = priceNum(b.price);
  const contactEmail = normEmail(b.contactEmail || b.email || ctx.session?.email || '');
  const contactPhone = clean(b.phone || b.contactPhone, 40);

  if (title.length < 3) return send(res, 400, { error: 'invalid_title' });
  if (!CATEGORIES.includes(category)) return send(res, 400, { error: 'invalid_category' });
  if (!city) return send(res, 400, { error: 'invalid_city' });
  if (!contactEmail && !contactPhone) return send(res, 400, { error: 'contact_required' });
  if (contactEmail && !isEmail(contactEmail)) return send(res, 400, { error: 'invalid_email' });

  const meta = captureMeta(ctx);
  const id = randomId('lst');
  const photos = await uploadPhotos(id, b.photos);
  const listing = {
    id,
    title,
    description,
    price,
    currency: 'MAD',
    category,
    city,
    photos,
    status: 'active',
    ownerId: ctx.session?.uid || null,
    ownerEmail: ctx.session?.email || contactEmail || null,
    contact: { email: contactEmail || null, phone: contactPhone || null },
    createdAt: new Date().toISOString(),
    meta,
  };
  await putJson(`data/listings/${id}.json`, listing);
  await audit('listing.submit', {
    actor: listing.ownerEmail || 'anonymous',
    target: id,
    detail: { title, category, city },
    meta,
  });
  return send(res, 201, { listing: ownerListing(listing) });
}

async function submitMessage(ctx, res) {
  const b = ctx.body || {};
  const name = clean(b.name, 120);
  const email = normEmail(b.email || ctx.session?.email || '');
  const subject = clean(b.subject, 200);
  const message = clean(b.message, 4000);
  const listingId = clean(b.listingId, 80);

  if (message.length < 2) return send(res, 400, { error: 'empty_message' });
  if (email && !isEmail(email)) return send(res, 400, { error: 'invalid_email' });
  if (!email && !name) return send(res, 400, { error: 'contact_required' });

  const meta = captureMeta(ctx);
  const id = randomId('msg');
  const entry = {
    id,
    listingId: listingId || null,
    name: name || null,
    email: email || null,
    subject: subject || null,
    message,
    status: 'new',
    createdAt: new Date().toISOString(),
    meta,
  };
  await putJson(`data/messages/${id}.json`, entry);
  await audit('message.submit', { actor: email || name || 'anonymous', target: listingId || null, meta });
  return send(res, 201, { ok: true, id });
}

async function accountListings(ctx, res) {
  if (!ctx.session || ctx.session.role !== 'user') return send(res, 401, { error: 'unauthenticated' });
  const all = await listJson('data/listings/');
  const mine = all.filter(
    (l) => l.ownerId === ctx.session.uid || normEmail(l.ownerEmail) === normEmail(ctx.session.email),
  );
  mine.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return send(res, 200, { listings: mine.map(ownerListing) });
}

async function publicListings(ctx, res) {
  const all = await listJson('data/listings/');
  let items = all.filter((l) => l.status === 'active');
  const category = clean(ctx.query.category, 40);
  const city = clean(ctx.query.city, 80).toLowerCase();
  const q = clean(ctx.query.q, 120).toLowerCase();
  if (category) items = items.filter((l) => l.category === category);
  if (city) items = items.filter((l) => (l.city || '').toLowerCase() === city);
  if (q) items = items.filter((l) => `${l.title} ${l.description}`.toLowerCase().includes(q));
  items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return send(res, 200, { listings: items.slice(0, 200).map(browseListing) });
}

async function adminSummary(_ctx, res) {
  const [users, listings, messages, auditLog] = await Promise.all([
    listJson('data/users/'),
    listJson('data/listings/'),
    listJson('data/messages/'),
    listJson('data/audit/'),
  ]);
  const listingsByStatus = {};
  const listingsBySource = {};
  for (const l of listings) {
    listingsByStatus[l.status] = (listingsByStatus[l.status] || 0) + 1;
    const s = l.meta?.source || 'direct';
    listingsBySource[s] = (listingsBySource[s] || 0) + 1;
  }
  const usersByCountry = {};
  for (const u of users) {
    const c = u.meta?.country || 'unknown';
    usersByCountry[c] = (usersByCountry[c] || 0) + 1;
  }
  const recentAudit = auditLog
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 12);
  return send(res, 200, {
    totals: {
      users: users.length,
      listings: listings.length,
      messages: messages.length,
      newMessages: messages.filter((m) => m.status === 'new').length,
      audit: auditLog.length,
    },
    listingsByStatus,
    listingsBySource,
    usersByCountry,
    recentAudit,
    storage: storageStatus(),
  });
}

async function adminUsers(_ctx, res) {
  const users = await listJson('data/users/');
  users.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return send(res, 200, { users: users.map(adminUser) });
}

async function adminListings(_ctx, res) {
  const listings = await listJson('data/listings/');
  listings.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return send(res, 200, {
    listings: listings.map((l) => ({
      ...ownerListing(l),
      ownerEmail: l.ownerEmail,
      source: l.meta?.source || null,
      country: l.meta?.country || null,
    })),
  });
}

async function adminUpdateListing(ctx, res) {
  const id = clean(ctx.body.id, 80);
  const status = clean(ctx.body.status, 20);
  const allowed = ['active', 'hidden', 'rejected', 'pending'];
  if (!id || !allowed.includes(status)) return send(res, 400, { error: 'invalid_request' });
  const key = `data/listings/${id}.json`;
  const listing = await getJson(key);
  if (!listing) return send(res, 404, { error: 'not_found' });
  listing.status = status;
  await putJson(key, listing);
  await audit('admin.listing.status', { actor: `admin:${ctx.session.email}`, target: id, detail: { status } });
  return send(res, 200, { ok: true, id, status });
}

async function adminMessages(_ctx, res) {
  const messages = await listJson('data/messages/');
  messages.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return send(res, 200, { messages });
}

async function adminAudit(_ctx, res) {
  const auditLog = await listJson('data/audit/');
  auditLog.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return send(res, 200, { audit: auditLog.slice(0, 500) });
}

/* -------------------------------------------------------------- dispatch */

export default async function handleRequest(req, res) {
  let ctx;
  try {
    const cookies = parseCookies(req.headers.cookie);
    const session = verifySession(cookies[SESSION_COOKIE], ENV.SESSION_SECRET);
    const body = await readBody(req);
    ctx = {
      req,
      res,
      method: req.method,
      path: getPathSegments(req),
      query: req.query || {},
      body,
      cookies,
      session,
    };
  } catch (err) {
    return send(res, 400, { error: 'bad_request', message: err?.message });
  }

  const [a, b] = ctx.path;
  try {
    if (a === 'health') return health(ctx, res);

    if (a === 'auth') {
      if (b === 'register' && ctx.method === 'POST') return await authRegister(ctx, res);
      if (b === 'login' && ctx.method === 'POST') return await authLogin(ctx, res);
      if (b === 'logout' && ctx.method === 'POST') return authLogout(ctx, res);
      if (b === 'me' && ctx.method === 'GET') return await authMe(ctx, res);
    }

    if (a === 'submissions') {
      if (b === 'listing' && ctx.method === 'POST') return await submitListing(ctx, res);
      if (b === 'message' && ctx.method === 'POST') return await submitMessage(ctx, res);
    }

    if (a === 'account' && b === 'listings' && ctx.method === 'GET') {
      return await accountListings(ctx, res);
    }

    if (a === 'listings' && ctx.method === 'GET') return await publicListings(ctx, res);

    if (a === 'admin') {
      if (!requireAdmin(ctx)) return send(res, 401, { error: 'admin_auth_required' });
      if (b === 'summary' && ctx.method === 'GET') return await adminSummary(ctx, res);
      if (b === 'users' && ctx.method === 'GET') return await adminUsers(ctx, res);
      if (b === 'listings' && ctx.method === 'GET') return await adminListings(ctx, res);
      if (b === 'listings' && ctx.method === 'PATCH') return await adminUpdateListing(ctx, res);
      if (b === 'messages' && ctx.method === 'GET') return await adminMessages(ctx, res);
      if (b === 'audit' && ctx.method === 'GET') return await adminAudit(ctx, res);
    }

    return send(res, 404, { error: 'not_found', path: `/${ctx.path.join('/')}` });
  } catch (err) {
    return send(res, 500, { error: 'server_error', message: err?.message || 'Unexpected error' });
  }
}
