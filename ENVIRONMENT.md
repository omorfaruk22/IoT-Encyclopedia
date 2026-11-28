# Environment variables — IoT Encyclopedia

Everything the app reads from the environment, what it is for, and whether it is
already configured on the live Vercel project (`iot-encyclopedia`).

- **Local development:** copy `.env.example` → `.env.local` and fill in the values.
  `.env.local` is git-ignored; never commit real secrets.
- **Production (Vercel):** Project → Settings → Environment Variables. Variables marked
  `NEXT_PUBLIC_*` are inlined at build time, so **changing them requires a redeploy**.
  Everything else is read at runtime.

Legend: ✅ = already set on the Vercel project · ⬜ = optional / not set

---

## 1. Required in production

| Variable | Status | Example | Notes |
| --- | --- | --- | --- |
| `MONGODB_URI` | ✅ | `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority` | Atlas connection string. The cluster's **Network Access** list must allow Vercel's egress IPs (or `0.0.0.0/0`), otherwise every request fails with a TLS alert. |
| `MONGODB_DB` | ✅ | `iot_encyclopedia` | Database name inside the cluster. Defaults to `iot_encyclopedia` if omitted. |
| `AUTH_SECRET` | ✅ | `openssl rand -base64 48` | Signs the admin session cookie. Rotating it logs every admin out. Minimum ~32 chars. |
| `ADMIN_EMAIL` | ✅ | `omorfaruk22571@gmail.com` | Bootstrap admin created by the seed when the `users` collection has no such account. |
| `ADMIN_PASSWORD` | ✅ | a long mixed password | Bootstrap admin password (hashed with scrypt on insert). Change it after first login in `/admin/users`. It is only used at seed time — after that the hash in MongoDB wins. |
| `ADMIN_NAME` | ✅ | `Omor Faruk` | Display name for the bootstrap admin. |
| `NEXT_PUBLIC_SITE_URL` | ✅ | `https://iot-encyclopedia.vercel.app` | Canonical URL for sitemap, `robots.txt`, Open Graph and share cards. **Build-time** — redeploy after changing. |

## 2. Recommended

| Variable | Status | Example | Notes |
| --- | --- | --- | --- |
| `CRON_SECRET` | ✅ | `openssl rand -hex 32` | Protects `/api/cron/collect`. Vercel Cron sends it automatically as `Authorization: Bearer $CRON_SECRET`; the schedule lives in `vercel.json` (`0 6 * * *`, daily). |
| `AUTO_SEED_EMPTY` | ✅ `true` | `true` | Seeds the encyclopedia on the first request when the `sensors` collection is empty. Every write is an upsert by slug, so repeated cold starts are safe. |
| `DB_FALLBACK_TO_FILE` | ✅ `true` | `true` | If MongoDB is unreachable, serve the bundled offline datastore instead of 500s. The site shows an amber "Database unreachable" banner and admin edits are **not** persisted. Unset it for strict production behaviour (hard failures). |

## 3. Optional

| Variable | Default | Notes |
| --- | --- | --- |
| `SESSION_COOKIE_NAME` | `iot_enc_session` | Rename the admin session cookie if you front the site with another service. |
| `SESSION_TTL_HOURS` | `12` | Session lifetime in hours ("keep me signed in" uses a longer path). |
| `IOT_DB_DIR` | `.data` locally, `/tmp/iot-encyclopedia-db` on Vercel | Only used by the offline file datastore. `/tmp` is used on Vercel because the deployment filesystem is read-only. |
| `CLOUDINARY_CLOUD_NAME` | — | Media uploads. Without it the media library only registers external URLs. |
| `CLOUDINARY_API_KEY` | — | Same. |
| `CLOUDINARY_API_SECRET` | — | Same. |
| `CLOUDINARY_UPLOAD_FOLDER` | `iot-encyclopedia` | Folder prefix for uploaded images. |
| `COLLECTION_API_KEY` | — | Credential for the automated price/data collector used by `/api/cron/collect`. |
| `COLLECTION_ENDPOINT` | — | Upstream endpoint for the collector. |
| `SMOKE_EMAIL` / `SMOKE_PASSWORD` | — | Optional credentials for `npm run test:smoke` when it should exercise live admin routes. |
| `BASE_URL` | `http://localhost:3000` | Used by CLI scripts that call the app over HTTP. |

---

## Setting them on Vercel

1. Vercel → project **iot-encyclopedia** → **Settings → Environment Variables**.
2. Add each key for **Production** (and **Preview** if you want preview deployments to work).
3. Secrets (`MONGODB_URI`, `AUTH_SECRET`, `ADMIN_PASSWORD`, `CRON_SECRET`) should be stored
   as the *Sensitive* / *Encrypted* type.
4. Redeploy (Deployments → ⋯ → Redeploy) so the new values are picked up — required for
   `NEXT_PUBLIC_SITE_URL`, recommended for everything else.

### Generating secrets

```bash
openssl rand -base64 48   # AUTH_SECRET
openssl rand -hex 32      # CRON_SECRET
```

## Verifying a deployment

```bash
curl -s https://<your-domain>/api/health | jq
```

Expected when everything is wired correctly:

```json
{
  "status": "ok",
  "degraded": false,
  "storage": { "mode": "mongodb", "label": "MongoDB (official driver)" },
  "database": { "ok": true, "detail": "MongoDB \"iot_encyclopedia\" reachable in 380ms (...)" }
}
```

`degraded: true` with `label: "Offline fallback (MongoDB unreachable)"` means the app is
serving bundled demo data — check the Atlas IP access list and `MONGODB_URI`.

## Local `.env.local` (no MongoDB needed)

Leave `MONGODB_URI` commented out to run entirely on the offline file datastore
(`.data/db.json`), which is seeded with `npm run db:seed`:

```dotenv
MONGODB_DB=iot_encyclopedia
AUTH_SECRET=<openssl rand -base64 48>
ADMIN_EMAIL=omorfaruk22571@gmail.com
ADMIN_PASSWORD=<your admin password>
ADMIN_NAME=Omor Faruk
NEXT_PUBLIC_SITE_URL=http://localhost:3000
AUTO_SEED_EMPTY=true
```
