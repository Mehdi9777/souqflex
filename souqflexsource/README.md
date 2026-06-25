# SouqFlex — Morocco Classifieds Marketplace

SouqFlex is a Morocco-only classifieds / marketplace platform (buy & sell
locally, like a Moroccan eBay Kleinanzeigen). It ships as a **Vite + React**
front-end with a **Vercel serverless** API and **Vercel Blob** storage — ready
to deploy on Vercel and point at **https://souqflex.com**.

- Languages: **English (primary)**, **Français**, **الدارجة (Darija)**
- Categories: vehicles, property, electronics, home, fashion, leisure,
  services, pets, business — **goods & services only (not a jobs/staffing site)**

---

## Tech stack

| Layer        | Technology                                              |
| ------------ | ------------------------------------------------------- |
| Front-end    | Vite, React 19 (SPA)                                    |
| API          | Vercel Serverless Functions (`api/[...path].js`)        |
| Core logic   | `server/api-core.mjs`, `server/security.mjs`, `server/store.mjs` |
| Storage      | Vercel Blob (`@vercel/blob`) for data + photo uploads   |
| Auth         | Signed HttpOnly session cookies + scrypt password hashing |
| Admin 2FA    | TOTP (RFC 6238), no third-party dependency              |

There is **no Netlify, no Netlify Functions/Forms/Blobs, and no external
database** required. Forms post directly to `/api/submissions/*`.

---

## Local development

```bash
npm install
cp .env.example .env   # then fill in the values (see below)
npm run dev            # Vite dev server on http://localhost:5173
npm run lint           # ESLint
npm run build          # production build into dist/
```

> The Vite dev server serves the front-end only. The `/api/*` functions run on
> Vercel. To run the full stack locally use the Vercel CLI: `vercel dev`.

---

## Environment variables

Set these in **Vercel → Project → Settings → Environment Variables** (and in a
local `.env` for `vercel dev`). Never commit real secrets.

| Variable                | Required | Description                                                                 |
| ----------------------- | -------- | --------------------------------------------------------------------------- |
| `ADMIN_EMAIL`           | yes      | Admin login email. Default: `souqflex@proton.com`.                          |
| `ADMIN_PASSWORD_HASH`   | yes      | Admin password as a **scrypt hash** (never plaintext). See below.           |
| `ADMIN_TOTP_SECRET`     | yes      | Base32 secret for the admin 2FA authenticator app. See below.               |
| `SESSION_SECRET`        | yes      | Random ≥32-char string used to sign session cookies.                        |
| `BLOB_READ_WRITE_TOKEN` | maybe    | Vercel Blob token. **Only needed if Blob is not auto-connected** via Storage. |

### Generate the admin credentials

```bash
# 1) Password hash → paste the output into ADMIN_PASSWORD_HASH
node server/scripts/hash-password.mjs "your-strong-password"

# 2) 2FA secret → paste ADMIN_TOTP_SECRET, scan the otpauth URL into your app
node server/scripts/gen-totp-secret.mjs

# 3) Session secret
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### Vercel Blob

Connect a Blob store in **Vercel → Storage → Blob** and link it to the project.
Vercel then injects `BLOB_READ_WRITE_TOKEN` automatically — you do **not** need
to set it manually. If Blob is not connected, the API still boots using an
**ephemeral in-memory store** and `GET /api/health` reports exactly which
variable is missing (data will not persist until Blob is connected).

---

## Deploy on Vercel

The repo already contains `vercel.json`. Use these project settings (they match
the file, so defaults are fine):

- **Framework Preset:** Vite
- **Install Command:** `npm install`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

Routing & SEO are handled by `vercel.json`:

- SPA rewrite: every non-`/api` path serves `index.html`
  (so `/`, `/contact`, `/account`, `/admin`, `/privacy`, `/terms` work).
- `/api/*` is served by the serverless function.
- `/admin`, `/account` and `/api/*` send `X-Robots-Tag: noindex, nofollow`.

After the first deploy, add the custom domain **souqflex.com** in
**Vercel → Settings → Domains**.

---

## API

All endpoints live under `/api` and return JSON.

| Method | Path                       | Purpose                                  |
| ------ | -------------------------- | ---------------------------------------- |
| GET    | `/api/health`              | Service + storage + env diagnostics      |
| POST   | `/api/auth/register`       | Create a user account                    |
| POST   | `/api/auth/login`          | Log in (admin requires `token` = 2FA)    |
| POST   | `/api/auth/logout`         | Clear session                            |
| GET    | `/api/auth/me`             | Current session user                     |
| POST   | `/api/submissions/listing` | Submit a new ad (with optional photos)   |
| POST   | `/api/submissions/message` | Send a message / contact request         |
| GET    | `/api/account/listings`    | The signed-in user's ads                 |
| GET    | `/api/listings`            | Public browse (filter: `category/city/q`)|
| GET    | `/api/admin/summary`       | Dashboard totals, sources, audit (admin) |
| GET    | `/api/admin/users`         | Users list (admin)                       |
| GET    | `/api/admin/listings`      | Listings list (admin)                    |
| PATCH  | `/api/admin/listings`      | Update a listing status (admin)          |
| GET    | `/api/admin/messages`      | Messages (admin)                         |
| GET    | `/api/admin/audit`         | Audit log (admin)                        |

The admin dashboard (`/admin`) shows users, listings, messages, traffic
sources (UTM / referrer), country breakdown, listing status and an audit log.

---

## Privacy & security notes

- **No exact IP addresses are stored.** We keep only a salted, irreversible
  fingerprint plus a coarse country code (from Vercel geo headers).
- Passwords are hashed with **scrypt**; the admin password is never stored in
  plaintext (only `ADMIN_PASSWORD_HASH`).
- Admin login requires email + password + **TOTP 2FA**.
- Sessions are stateless, signed (HMAC-SHA256) HttpOnly cookies.
- Vercel Blob objects are public-by-URL. For a higher-privacy production setup,
  move user/account records to Vercel KV or Postgres; the storage layer in
  `server/store.mjs` is the single place to swap.

---

## What is intentionally NOT in the repo

`node_modules/`, `dist/`, `.env`, build outputs, admin setup secrets, QR codes
and any secret files are git-ignored and must never be committed.
