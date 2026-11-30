# IoT Encyclopedia

An independent, source-backed reference for IoT sensors, development boards, communication modules,
projects and tutorials — built with Next.js 16, React 19, Tailwind CSS v4, TypeScript and MongoDB.

The catalogue currently holds **87 sensors** across 14 sensing families, alongside 12 boards and 14
communication modules. Every part has one canonical record. Listings, detail pages, comparisons, price tables, the sitemap and
the admin screens are all generated from that record, so nothing drifts out of sync.

---

## What's inside

**Public site**

| Route | What it does |
| --- | --- |
| `/` | Home: hero, sensing families, popular sensors, projects, boards, trending, tutorials |
| `/sensors` | Full library with facets (category, manufacturer, protocol, output, voltage, price, verification), sorting and pagination |
| `/sensors/[slug]` | Specs, pinout, wiring, code examples, calibration, failure modes, alternatives, FAQs, sources, price sidebar |
| `/categories`, `/categories/[slug]` | Sensing families and the sensors inside each |
| `/boards`, `/boards/[slug]` | Pinouts, GPIO limits, voltage, compatibility |
| `/communication`, `/communication/[slug]` | Wi-Fi, BLE, LoRa, cellular, RFID, wired buses |
| `/projects`, `/projects/[slug]` | Build guides with bill of materials, steps and firmware |
| `/tutorials`, `/tutorials/[slug]` | Datasheets, buses, calibration, battery budgeting, deployment |
| `/glossary` | Alphabetical, searchable definitions |
| `/manufacturers` | Who actually makes each part |
| `/prices` | BDT/USD reference table with verification badges and capture dates |
| `/compare` | Side-by-side comparison of up to 4 sensors (selection stored in the browser) |
| `/search` | Cross-content search (sensors, projects, tutorials, glossary) |
| `/about`, `/contact` | Editorial principles, safety notes, contact form |

Search is also available everywhere via **⌘K / Ctrl-K**.

**Admin console (`/admin`)**

Dashboard, sensors, categories, manufacturers, boards, communication modules, projects, tutorials,
glossary, users, submissions inbox, automation sources + runs, price history, media library, contact
messages/newsletter, activity log and site settings. Content is managed through a shared table +
drawer editor; nested data (specs, images, FAQs, pricing) is edited as JSON.

**APIs**

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | Database ping, storage mode, latency |
| `GET /api/sensors` | Filtered sensor list (same query grammar as `/sensors`) |
| `GET /api/search/suggest?q=` | Debounced autocomplete for the ⌘K dialog |
| `GET /api/compare?slugs=` | Comparison payload for up to four sensors |
| `POST /api/newsletter` | Email subscription (rate-limited, honeypot) |
| `POST /api/contact` | Contact message (rate-limited, validated) |
| `POST /api/collect` | Public part/price submission → review queue |
| `GET/POST /api/cron/collect` | Scheduled collection; requires `Authorization: Bearer $CRON_SECRET` |
| `/api/admin/*` | Authenticated CRUD for every collection (`withAuth`, role-aware) |
| `POST /api/auth/login`, `/api/auth/logout` | JWT session in an httpOnly cookie |

---

## Quick start

```bash
npm install
cp .env.example .env.local      # then edit values
npm run db:seed                 # seeds sensors, categories, boards, projects, admin user…
npm run dev                     # http://localhost:3000
```

Without `MONGODB_URI` the app runs against a local JSON datastore (`src/lib/db/data/`, gitignored)
that speaks the same MongoDB query language via `mingo`. That is how the project runs in a sandbox
with no database server; production is expected to use MongoDB Atlas.

Seeded admin account (development default):

```
admin@iotencyclopedia.dev / Admin1234!
```

Override with `ADMIN_EMAIL` / `ADMIN_PASSWORD` before seeding, and change the password after first
login. `npm run admin:create` creates another account.

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Dev server bound to `0.0.0.0:3000` |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:seed` | Idempotent seed (upsert by slug) |
| `npm run db:seed:reset` | Clears seeded collections, then seeds |
| `npm run db:indexes` | Creates MongoDB indexes |
| `npm run admin:create` | Interactive admin bootstrap |
| `npm run test:smoke` | End-to-end HTTP smoke test (server must be running) |

---

## Catalogue content and the database

Catalogue records live in `src/content/` (sensors, boards, modules, categories,
manufacturers, editorial). Two paths move them into MongoDB:

| Situation | Command / flag |
| --- | --- |
| Fresh database | `npm run db:seed` or `AUTO_SEED_EMPTY=true` on the deployment |
| Existing database that needs new records | `npm run db:sync-content` or `AUTO_SYNC_CONTENT=true` on the deployment |

`db:sync-content` inserts missing slugs, then refreshes **editorial content** on records that
already exist — but only where it is safe:

- a record an editor saved in the admin console carries `editedInAdmin: true` and is never
  refreshed again;
- otherwise the seeded editorial fields are rewritten from the repository;
- a **price block is refreshed only while both currencies are still `estimated`** — the moment one
  is verified, the record owns its pricing;
- status, verification, popularity, images and view counts are never touched by a refresh.

Pass `--insert-only` to skip the refresh. That is how a content improvement (new code examples,
a corrected specification) reaches a database that is already populated. The build sandbox has no network route to Atlas, so
production uses the flag: it runs once per server instance on the first request.

New records state their own provenance. Anything transcribed by hand without a linked
datasheet is `verification: "estimated"` with a source note saying so, and ships without a
product photo (the UI shows its labelled "Photo pending" placeholder instead of borrowing
a photo of another part).

## Multi-provider product collection

Distributor data comes in through provider adapters, not one hard-coded feed.

```
/admin/api-providers  configure, test, prioritise
        │
        ▼
provider adapters  →  normalise  →  merge + conflict detection
        │                                   │
  bundled (always)                          ▼
  DigiKey (OAuth2)                    dedupe against catalogue
  Mouser (API key)                          │
  Nexar / Octopart (OAuth2)                 ▼
  licensed feed (URL + token)        review queue (pending submissions)
```

- **Adapters:** `src/lib/providers/adapters/*` — one file per provider, all returning the
  same `NormalizedOffer`. Credentials are read from the environment; nothing secret is
  stored in MongoDB or returned by an API.
- **Normalise / merge:** `normalize.ts` and `merge.ts`. Fields are filled by provider
  authority (manufacturer/distributor beats marketplace), every value keeps the provider
  that supplied it, and disagreements are reported as `conflicts` instead of being
  silently overwritten.
- **Search:** `POST /api/admin/providers/search` runs every enabled+configured provider in
  parallel with timeouts, retries and a token bucket per provider; a failure reports
  itself and never blocks the others.
- **Import:** `POST /api/admin/import` (`dryRun` for a preview) merges, classifies each
  product as `imported | duplicate | blocked | failed` with a reason, and writes one
  pending submission per new device. `GET /api/admin/import?id=…` returns the per-item log.
- **Honesty rules enforced in code:** a product with no product image is `blocked`
  (`missing_image`) and a conflicting voltage/range/accuracy is `blocked` (`spec_conflict`);
  imported payloads carry `verification: estimated` and the source URL of every field.

### Provider status

| Provider | Adapter | Needs |
| --- | --- | --- |
| Bundled catalogue | yes | nothing — always available |
| DigiKey | yes | `DIGIKEY_CLIENT_ID`, `DIGIKEY_CLIENT_SECRET` |
| Mouser | yes | `MOUSER_API_KEY` |
| Nexar / Octopart | yes | `NEXAR_CLIENT_ID`, `NEXAR_CLIENT_SECRET` |
| Licensed feed | yes | `FEED_PRODUCTS_URL` (+ `FEED_PRODUCTS_TOKEN`) |
| SparkFun / Adafruit | no public product API | import their data through the licensed feed |

Nothing is marked *connected* until a real request succeeds — press **Test** on
`/admin/api-providers` in an environment that has the keys.

## Languages

The public interface ships in **English and Bangla**. The switch sits in the header
(`EN | বাংলা`) and stores the choice in a `locale` cookie (`en` by default), so the very
next request renders the whole interface server-side in that language — nav, headers,
filters, empty states, pagination, footer and notices all come from
`src/lib/i18n/dictionary.ts`.

```bash
curl -H 'Cookie: locale=bn' https://iot-encyclopedia.example/ | grep 'lang='
# <html lang="bn" …
```

Adding a language = add a full mirror object to the dictionary (`bn` is typed as
`Record<TranslationKey, string>`, so a missing key fails `npm run typecheck`) and one
entry in `LocaleSwitcher`.

**Not translated yet:** content stored in MongoDB (sensor names, descriptions,
datasheets), long-form pages such as `/about`, and the admin console. The roadmap items
under “data quality & content” cover per-record translations (extra `bn` fields on each
document) when you want the data itself in Bangla.

## Environment variables

See `.env.example`. The essentials:

- `MONGODB_URI`, `MONGODB_DB` — Atlas connection (omit for file mode)
- `AUTH_SECRET` — 32+ chars; **required** in production (`openssl rand -base64 48`)
- `SESSION_COOKIE_NAME`, `SESSION_TTL_HOURS`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` — used by the seed
- `NEXT_PUBLIC_SITE_URL` — canonical URLs, sitemap, Open Graph
Before shipping a change run `npm run verify` (typecheck + internal link check); `npm run verify:full` adds the smoke suite while the app is running.
The backlog of planned work lives in **[ROADMAP-100-COMMITS.md](./ROADMAP-100-COMMITS.md)**.

See **[ENVIRONMENT.md](./ENVIRONMENT.md)** for the full list of variables, examples and how to generate secrets.

- `CRON_SECRET` — bearer token for `/api/cron/collect`
- `AUTO_SEED_EMPTY` — seed the database on first request when it is empty
- `DB_FALLBACK_TO_FILE` — serve the offline datastore (with a visible warning) if MongoDB is temporarily unreachable; leave unset for strict production behaviour.
  The first degraded request per server instance hydrates that offline store from the bundled seed data, so pages show real demo entries (39 sensors, 14 categories, 12 boards…) instead of empty lists. Writes made while degraded live only in `/tmp` and are discarded with the instance — the amber site banner says so explicitly.

Secrets for automation sources are referenced *by environment variable name* (`credentialEnvVar`);
the secret itself is never written to the database.

---

## Data model & storage

Collections: `users`, `sensors`, `categories`, `manufacturers`, `boards`, `communication_devices`,
`projects`, `tutorials`, `glossary`, `price_history`, `media`, `settings`, `submissions`,
`collection_runs`, `automation_sources`, `contact_messages`, `newsletter_subscribers`,
`activity_log` (plus `bookmarks`/`reviews` reserved).

Two adapters implement the same `Collection<T>` interface:

- `MongoAdapter` — official driver, string `_id`s, indexes from `INDEX_DEFINITIONS`
- `FileAdapter` — JSON files under `src/lib/db/data/`, `mingo` for query semantics

Repositories (`src/lib/data/*`) only talk to that interface, so both behave identically. Every write
logs an activity entry with actor and entity.

---

## Editorial rules

1. **Prices are estimates unless proven otherwise.** Snapshots carry a `verification` level
   (`verified` / `estimated` / `unverified`), a source label and a capture date — shown next to every
   figure. The seeded baseline is dated **2025-11-15** and marked `estimated`.
2. **No substituted photography.** If there is no usable photo of the exact part, the UI renders a
   labelled placeholder rather than an unrelated image. Real photos carry credit and licence in the
   gallery caption; sources are listed in `src/content/media.ts`.
3. **Collected data is never auto-published.** Automation writes to `submissions` with status
   `pending`; an editor approves or rejects it.
4. **Safety content is explicit.** MQ-series sensors are documented as *not* life-safety detectors,
   and mains-voltage topics carry warnings.
5. **Batch-2 additions follow the same bar.** The 30 newest records (added 2026-11-28) were transcribed
   from the manufacturer datasheets by hand, marked `estimated`, given a provenance note and left
   without a photo rather than borrowing one. Composite sensors such as the MAX6675, ACS758,
   SCT-013-000, ZMPT101B and the Gravity pH probe carry an explicit `safetyNotice`.

---

## Automation

1. Create a source in **/admin/automation**: endpoint, `itemsPath` (e.g. `data.items`), field map
   (`{ "name": "title", "model": "sku", "price": "price" }`), schedule and optional credential env
   var.
2. Trigger a run manually from the same screen, or schedule it:

```bash
curl -X POST https://your-site/api/cron/collect \
  -H "Authorization: Bearer $CRON_SECRET"
```

3. Review the queue at **/admin/submissions** → approve/reject.

`vercel.json` already registers a daily cron for `/api/cron/collect`. Vercel sends
`Authorization: Bearer $CRON_SECRET` automatically when an environment variable with that name exists,
so no extra configuration is needed after setting the secret.

### Refreshing editorial content

Adding `internalTechnology`, code examples or troubleshooting notes to a record that is already in
the database is not an insert, so `db:sync-content` also runs a refresh pass. It reports four
counts: `updated` (fingerprint matched, seeded content changed), `filled` (empty fields populated on
a legacy record), `upToDate` and `skippedEdited` (an editor changed the record, so it was left alone).
`AUTO_SYNC_CONTENT=true` runs the same pass once per deployment instance.

### First-run seeding on a fresh database

Set `AUTO_SEED_EMPTY=true` and the first page request on an empty `sensors` collection imports the full
seed bundle (sensors, categories, boards, modules, projects, tutorials, glossary, settings, admin user).
Writes are upserts by slug, so repeated cold starts are safe. Use `npm run db:seed` for an explicit run.

---

## Deployment checklist

- [ ] MongoDB Atlas cluster + `MONGODB_URI`, run `npm run db:indexes`
- [ ] `AUTH_SECRET` set (≥32 chars) and a strong admin password
- [ ] `NEXT_PUBLIC_SITE_URL` set to the production origin
- [ ] `CRON_SECRET` set and the platform cron configured
- [ ] `npm run db:seed` once against production, then review prices (they ship as estimates)
- [ ] `npm run test:smoke` against the deployment (`BASE_URL=https://your-site npm run test:smoke`)

---

## Notes for local/offline environments

- `next/font` may log a warning that Inter could not be downloaded; the UI falls back to system
  sans-serif. This only happens without internet access.
- The preview sandbox has no external network, so all imagery is served from `public/images/*`
  or rendered inline as SVG.
- Sensitive images are never generated: placeholders are intentionally schematic.
