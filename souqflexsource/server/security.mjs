// SouqFlex — security primitives (pure Node crypto, no native dependencies).
//
// Provides: password hashing/verification (scrypt), signed stateless session
// cookies (HMAC-SHA256), TOTP 2FA verification (RFC 6238), constant-time
// comparison, IP anonymization (we never store raw IPs) and id generation.

import crypto from 'node:crypto';

/* ------------------------------------------------------------------ base64url */

export function b64urlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

export function b64urlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf8');
}

/* ------------------------------------------------------------- constant time */

export function timingSafeEqualStr(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/* ---------------------------------------------------------------- passwords */

// Returns "scrypt$<saltHex>$<hashHex>".
export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(password), salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export function verifyPassword(password, stored) {
  if (!stored || typeof stored !== 'string') return false;
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  try {
    const salt = Buffer.from(parts[1], 'hex');
    const expected = Buffer.from(parts[2], 'hex');
    const actual = crypto.scryptSync(String(password), salt, expected.length);
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

/* ----------------------------------------------------------------- sessions */

// Stateless signed token: base64url(payloadJson).base64url(hmac).
export function signSession(payload, secret, ttlSeconds = 60 * 60 * 24 * 7) {
  if (!secret) throw new Error('SESSION_SECRET is not configured');
  const now = Math.floor(Date.now() / 1000);
  const body = { ...payload, iat: now, exp: now + ttlSeconds };
  const data = b64urlEncode(JSON.stringify(body));
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifySession(token, secret) {
  if (!token || !secret) return null;
  const dot = token.indexOf('.');
  if (dot < 0) return null;
  const data = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  if (!timingSafeEqualStr(sig, expected)) return null;
  try {
    const body = JSON.parse(b64urlDecode(data));
    const now = Math.floor(Date.now() / 1000);
    if (!body.exp || body.exp < now) return null;
    return body;
  } catch {
    return null;
  }
}

/* --------------------------------------------------------------------- TOTP */

function base32Decode(input) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = String(input).toUpperCase().replace(/=+$/, '').replace(/\s/g, '');
  let bits = 0;
  let value = 0;
  const out = [];
  for (const ch of clean) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((value >>> bits) & 0xff);
    }
  }
  return Buffer.from(out);
}

function hotp(secretBuf, counter) {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac('sha1', secretBuf).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return (code % 1_000_000).toString().padStart(6, '0');
}

// RFC 6238 TOTP check with a +/- window to tolerate clock drift.
export function verifyTotp(base32Secret, token, { window = 1, step = 30 } = {}) {
  if (!base32Secret || !token) return false;
  const clean = String(token).replace(/\s/g, '');
  if (!/^\d{6}$/.test(clean)) return false;
  const secretBuf = base32Decode(base32Secret);
  if (secretBuf.length === 0) return false;
  const counter = Math.floor(Date.now() / 1000 / step);
  for (let i = -window; i <= window; i++) {
    if (timingSafeEqualStr(hotp(secretBuf, counter + i), clean)) return true;
  }
  return false;
}

// Returns the current 6-digit TOTP code for a base32 secret. Useful for the
// helper scripts and automated tests.
export function generateTotp(base32Secret, { step = 30 } = {}) {
  return hotp(base32Decode(base32Secret), Math.floor(Date.now() / 1000 / step));
}

// Generates a random base32 secret + otpauth URL (used by the helper script).
export function generateTotpSecret(label = 'SouqFlex', issuer = 'SouqFlex') {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bytes = crypto.randomBytes(20);
  let secret = '';
  for (const byte of bytes) secret += alphabet[byte % 32];
  const otpauth = `otpauth://totp/${encodeURIComponent(label)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
  return { secret, otpauth };
}

/* ----------------------------------------------------------- ids & hashing */

export function randomId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}${crypto.randomBytes(5).toString('hex')}`;
}

export function sha256Hex(input) {
  return crypto.createHash('sha256').update(String(input)).digest('hex');
}

// We deliberately never persist raw IP addresses. Instead we keep a salted,
// non-reversible fingerprint so abuse/repeat detection is still possible.
export function anonymizeIp(ip, salt = '') {
  if (!ip) return null;
  const first = String(ip).split(',')[0].trim();
  if (!first) return null;
  return crypto.createHmac('sha256', String(salt)).update(first).digest('hex').slice(0, 16);
}

/* ------------------------------------------------------------------ cookies */

export function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of String(header).split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export function serializeCookie(name, value, options = {}) {
  const opts = {
    path: '/',
    httpOnly: true,
    sameSite: 'Lax',
    secure: true,
    ...options,
  };
  let str = `${name}=${encodeURIComponent(value)}`;
  if (opts.maxAge != null) str += `; Max-Age=${Math.floor(opts.maxAge)}`;
  if (opts.path) str += `; Path=${opts.path}`;
  if (opts.httpOnly) str += '; HttpOnly';
  if (opts.secure) str += '; Secure';
  if (opts.sameSite) str += `; SameSite=${opts.sameSite}`;
  return str;
}
