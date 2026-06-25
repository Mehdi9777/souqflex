// SouqFlex — storage layer.
//
// Primary driver: Vercel Blob (@vercel/blob). JSON records and uploaded photos
// are both stored there. When BLOB_READ_WRITE_TOKEN is absent (e.g. local dev
// without Vercel Storage connected) we transparently fall back to an in-memory
// store so the API still boots — and /api/health flags the missing variable.

import { put, list, del } from '@vercel/blob';

const TOKEN = process.env.BLOB_READ_WRITE_TOKEN || '';
const blobConfigured = Boolean(TOKEN);

// Warm-instance cache (key -> record). Reduces list/fetch round-trips and
// smooths over Blob's eventual consistency right after a write.
const cache = new Map();
// Ephemeral fallback store, used only when Blob is not configured.
const memory = new Map();

export function storageStatus() {
  return {
    driver: blobConfigured ? 'vercel-blob' : 'memory',
    blobConfigured,
    // memory driver is ephemeral and resets on every cold start
    persistent: blobConfigured,
  };
}

function clone(obj) {
  return obj == null ? obj : JSON.parse(JSON.stringify(obj));
}

export async function putJson(key, obj) {
  cache.set(key, clone(obj));
  if (!blobConfigured) {
    memory.set(key, clone(obj));
    return;
  }
  await put(key, JSON.stringify(obj), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    token: TOKEN,
  });
}

export async function getJson(key) {
  if (cache.has(key)) return clone(cache.get(key));
  if (!blobConfigured) {
    return memory.has(key) ? clone(memory.get(key)) : null;
  }
  const { blobs } = await list({ prefix: key, token: TOKEN, limit: 100 });
  const match = blobs.find((b) => b.pathname === key);
  if (!match) return null;
  const res = await fetch(match.url, { cache: 'no-store' });
  if (!res.ok) return null;
  const data = await res.json();
  cache.set(key, clone(data));
  return data;
}

export async function listJson(prefix) {
  if (!blobConfigured) {
    const out = [];
    for (const [key, val] of memory.entries()) {
      if (key.startsWith(prefix)) out.push(clone(val));
    }
    return out;
  }
  const out = [];
  let cursor;
  do {
    const page = await list({ prefix, token: TOKEN, cursor, limit: 1000 });
    const results = await Promise.all(
      page.blobs.map(async (b) => {
        const res = await fetch(b.url, { cache: 'no-store' });
        return res.ok ? res.json() : null;
      }),
    );
    for (const r of results) if (r) out.push(r);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

export async function delJson(key) {
  cache.delete(key);
  if (!blobConfigured) {
    memory.delete(key);
    return;
  }
  const { blobs } = await list({ prefix: key, token: TOKEN, limit: 100 });
  const match = blobs.find((b) => b.pathname === key);
  if (match) await del(match.url, { token: TOKEN });
}

// Stores a binary upload (photo). Returns a public URL. With the memory driver
// we inline the file as a data URL so previews still work locally.
export async function putFile(key, buffer, contentType) {
  if (!blobConfigured) {
    const url = `data:${contentType};base64,${buffer.toString('base64')}`;
    memory.set(`__file__${key}`, url);
    return { url };
  }
  const { url } = await put(key, buffer, {
    access: 'public',
    contentType,
    addRandomSuffix: true,
    token: TOKEN,
  });
  return { url };
}
