# 100 commits roadmap

A backlog of 100 **real** changes for the IoT Encyclopedia, grouped into weeks.
Each line is one commit-sized task: something that changes behaviour, adds a
test, documents a decision, or removes a known wart. Tick a box as it lands.

Rule of thumb: one task = one commit with a message that says *why*.

---

## Week 1 — correctness first (1–15)

- [x] 1. Drop the dead `x-invoke-path` read from the admin layout
- [x] 2. Fix the sensor crash when a record is saved without a description
- [x] 3. Report per-collection counts from `/api/health`
- [x] 4. Add `npm run verify` (typecheck + link check + smoke)
- [x] 5. Validate `PATCH /api/admin/:resource` bodies with a shared schema helper
- [x] 6. Reject unknown query params on `/api/sensors` instead of silently ignoring them
- [x] 7. Cap `pageSize` on every list endpoint and document the limit
- [x] 8. Return a machine-readable `code` next to each API error message
- [x] 9. Add a 404 JSON handler for unknown `/api/*` paths
- [ ] 10. Normalise slugs (lowercase, ASCII) on every create/update path
- [ ] 11. Prevent duplicate slugs across collections with a shared helper
- [ ] 12. Guard admin deletes with a confirmation token to stop double submits
- [ ] 13. Trim whitespace from every textual input in the config registry
- [ ] 14. Fix the `as never` casts in the admin API router with real input types
- [ ] 15. Add regression tests for the three fixes above

## Week 2 — search & discovery (16–30)

- [ ] 16. Rank search suggestions by popularity, not just prefix match
- [ ] 17. Support multi-token queries ("temp sensor waterproof")
- [ ] 18. Add typo tolerance (edit distance ≤ 1) to search suggestions
- [ ] 19. Index searchable text fields in MongoDB and use `$text`
- [ ] 20. Add a "sensors compatible with this board" reverse lookup
- [ ] 21. Show cheapest verified seller on catalogue cards
- [ ] 22. Add a price-range histogram to the catalogue filter panel
- [ ] 23. Remember the last filter set in the URL and restore it on back
- [ ] 24. Add protocol and output-type facets to the catalogue
- [ ] 25. Add a comparison page that can hold up to 4 sensors
- [ ] 26. Link alternatives and related sensors with cards
- [ ] 27. Add an "I own this" bookmark for signed-in visitors
- [ ] 28. Add structured-data (`Product` + `FAQPage`) JSON-LD to sensor pages
- [ ] 29. Add breadcrumb JSON-LD to every catalogue page
- [ ] 30. Emit an OpenGraph image per sensor from its datasheet fields

## Week 3 — editorial workflow (31–45)

- [ ] 31. Add optimistic locking (`version` field) to admin edits
- [ ] 32. Show "last edited by / at" on every admin record
- [ ] 33. Add a draft → review → publish state machine with transitions logged
- [ ] 34. Email the editor when a submission is approved or rejected
- [ ] 35. Batch-approve submissions from the review queue
- [ ] 36. Add a diff view between the current and submitted version
- [ ] 37. Add scheduled publishing (`publishAt`)
- [ ] 38. Add an editorial checklist that blocks publish without a source
- [ ] 39. Add bulk price update from a CSV upload
- [ ] 40. Record price history automatically when an admin edits a price
- [ ] 41. Add a "prices older than 90 days" report
- [ ] 42. Add per-user API tokens for the admin API
- [ ] 43. Add an audit trail entry for every failed authorisation
- [ ] 44. Add soft delete with a 30-day restore window
- [ ] 45. Add a media usage report (which records reference which image)

## Week 4 — performance & reliability (46–60)

- [ ] 46. Cache the catalogue facets for 60 s and revalidate on write
- [ ] 47. Add `Cache-Control` headers to public API responses
- [ ] 48. Replace the N+1 category lookup on `/sensors` with one aggregation
- [ ] 49. Add a MongoDB connection pool size cap suitable for serverless
- [ ] 50. Warm the Mongo connection on cold start without blocking the render
- [ ] 51. Add a retry with jitter around the first Mongo ping
- [ ] 52. Batch the seed writes instead of one round-trip per document
- [ ] 53. Add a `/api/health?deep=1` probe that also reads one document per collection
- [ ] 54. Add request timing to the activity log for admin writes
- [ ] 55. Reduce the offline hydration work to the collections a page needs
- [ ] 56. Add an ETag to catalogue pages
- [ ] 57. Stream long admin lists instead of rendering everything at once
- [ ] 58. Add `loading.tsx` skeletons for the heaviest public pages
- [ ] 59. Prefetch detail pages on card hover
- [ ] 60. Measure and record Lighthouse budgets in CI

## Week 5 — accessibility & UX (61–75)

- [ ] 61. Audit colour contrast and fix every AA failure
- [ ] 62. Make the filter panel fully keyboard operable
- [ ] 63. Announce filter result counts through an ARIA live region
- [ ] 64. Add visible focus styles on every interactive element
- [ ] 65. Add `prefers-reduced-motion` handling to the carousels
- [ ] 66. Give every image a meaningful alt text fallback from the record
- [ ] 67. Add a skip-to-content link
- [ ] 68. Label the sort and currency toggles properly for screen readers
- [ ] 69. Add an empty state that suggests a related category
- [ ] 70. Add offline-friendly error boundaries with a retry action
- [ ] 71. Persist the currency choice in localStorage
- [ ] 72. Add a print stylesheet for sensor datasheets
- [ ] 73. Add a dark-mode contrast pass on the admin console
- [ ] 74. Add a keyboard shortcut palette (⌘K) for admin search
- [ ] 75. Localise number and date formatting for BDT/USD

## Week 6 — data quality & content (76–85)

- [ ] 76. Add a datasheet URL required-field rule per sensor
- [ ] 77. Flag sensors whose specs contradict the datasheet range
- [ ] 78. Add a price freshness badge ("estimated · 12 days old")
- [ ] 79. Cross-check manufacturer slugs against the manufacturer list on save
- [ ] 80. Add a sitemap entry per glossary term
- [ ] 81. Add internal "see also" links between glossary terms
- [ ] 82. Add a changelog page fed by the activity log
- [ ] 83. Add a glossary API with ETag support
- [ ] 84. Add a redirect map for renamed slugs
- [ ] 85. Add an import path for a second seed bundle (more sensors)

## Week 7 — operations & security (86–95)

- [ ] 86. Rotate `AUTH_SECRET` without logging out everyone (key-id cookie)
- [ ] 87. Add per-IP rate limiting to login and contact endpoints
- [ ] 88. Add a CSRF token to admin form posts
- [ ] 89. Add `Strict-Transport-Security` and a CSP report-only header
- [ ] 90. Add a dependency audit job to CI
- [ ] 91. Add a nightly backup export of the catalogue to JSON
- [ ] 92. Add a restore script that replays a backup
- [ ] 93. Alert on `/api/health` failures via a scheduled check
- [ ] 94. Document the incident runbook (DB down, secret leak, bad deploy)
- [ ] 95. Add a "degraded mode" banner test to the smoke suite

## Week 8 — polish & docs (96–100)

- [ ] 96. Add an about/privacy page for the newsletter and contact forms
- [ ] 97. Add a `CONTRIBUTING.md` with the seed + verify workflow
- [ ] 98. Add screenshots and a feature list to the README
- [ ] 99. Add architecture notes (adapters, fallback, caching)
- [ ] 100. Add a release checklist and tag `v1.0.0`

---

## Catalogue expansion (done 2026-11-28)

- [x] 18 new sensor records, datasheet-derived and hand-checked: SHT40, AHT20, MCP9808, HDC1080, TMP36, BMP388, VEML7700, SGP30, SGP40, MH-Z19B, SCD41, GP2Y1010AU0F, VL53L1X, TF-Luna, MPU9250, BNO055, INA226, TCS34725
- [x] 6 new manufacturers: Aosong, Sharp, Vishay, ams-OSRAM, Melexis, Benewake
- [x] Insert-only content sync (`npm run db:sync-content`, `AUTO_SYNC_CONTENT=true`) so a populated database can receive new records
- [x] Every new record marked `estimated` with a provenance note and no borrowed photo
- [ ] Product photos for the new records (needs the image pipeline + licensed sources)
- [ ] Machine-linked datasheet URLs, which upgrade a record from `estimated` to `verified`

## Catalogue expansion, batch 2 (done 2026-11-28)

- [x] 30 further sensor records → catalogue now **87 sensors** across 14 categories
- [x] Environmental / gas: BMP180, MLX90614, TMP117, MAX6675, MAX31855, MAX31865, MS5611, MQ-3, MQ-4, MQ-7, MQ-8, MQ-9, MICS-6814, SPS30
- [x] Position, current, optical, audio and water: VL6180X, RCWL-0516, LD2410, GP2Y0A21YK0F, GP2Y0A41SK0F, AS5600, ACS758, SCT-013-000, ZMPT101B, INA3221, TSL2591, VEML6070, APDS-9960, MAX9814, SW-420, Gravity pH (SEN0161)
- [x] Every record hand-transcribed from the device datasheet, marked `estimated`, with a provenance note
- [x] `safetyNotice` text on every MOx gas sensor, both thermocouple front ends, the mains sensors and the pH probe
- [x] `npm run check:links` clean: all `alternatives` / `relatedSensors` resolve (87 sensors, 12 boards, 14 modules)
- [x] Editorial depth for every new record: `internalTechnology`, two troubleshooting entries and one runnable code example (bit-banged SPI/UART frame references where a library would hide the protocol)
- [x] Content refresh pass (`refreshSeedContent`) so an existing database receives those fields without touching prices, images or admin edits
- [ ] Real photos and machine-linked datasheet URLs for batch 2 (same blocker as batch 1)

## Multi-provider collection (done 2026-11-28)

- [x] Project audit against the "500 devices / multi-API" brief (`docs/AUDIT-2026-11-28.md`)
- [x] Provider contract + HTTP layer (timeout, retries, per-provider token bucket, secret redaction)
- [x] Adapters: bundled catalogue, DigiKey, Mouser, Nexar/Octopart, licensed JSON feed
- [x] Declared-but-unimplemented providers (SparkFun, Adafruit) with the reason exposed in the UI
- [x] Normalise + merge engine with authority ordering, provenance per field and conflict reporting
- [x] Multi-provider parallel search with per-provider status (`ok | empty | skipped | error`)
- [x] `api_providers` + `import_jobs` collections, indexes, defaults
- [x] Admin API: list/update/test providers, multi-provider search, dry-run and real import
- [x] Admin UI: `/admin/api-providers`, `/admin/api-import` (preview, per-item classification, job log)
- [x] 34 provider unit tests + 12 new smoke assertions (73 total)
- [ ] Review→draft conversion (approve a submission straight into a draft sensor)
- [ ] Image verification queue UI (candidate list per device, accept/reject, licence capture)
- [ ] Scheduled imports (cron → queued batch with resumable cursor)
- [ ] Catalogue expansion (500+ devices) — to be filled by real imports + hand-verified additions

## Language switch (done 2026-11-28)

- [x] Locale cookie + two typed dictionaries + one-click EN/বাংলা switcher
- [x] Header, footer, home, catalogue, filters, cards, pagination, compare dock, notices translated
- [x] Bengali font stack and `lang="bn"` on the document
- [x] Smoke coverage for both locales
- [ ] Content (sensor names/descriptions) in Bangla — needs `bn` fields per record
- [ ] Bangla translations for `/about`, `/projects`, `/tutorials` long-form pages

## Responsive pass (done 2026-11-28)

- [x] Tables scroll horizontally instead of clipping on phones
- [x] Header shrinks to 56 px on phones, the drawer scrolls, category chips truncate
- [x] Filter panel card is scrollable, the mobile trigger is full width
- [x] Compare dock respects the home indicator and drops its second label on phones
- [x] Hero type scale, stat grid and section headings wrap instead of overflowing
- [x] Global: no horizontal page scroll, 16 px inputs (stops iOS zoom-on-focus)

---

### How to work through it

1. Pick the next unticked item at the top.
2. Make the change, run `npm run verify`.
3. One commit, message says why. Tick the box in the same commit.
4. Push to `main` — Vercel deploys automatically.

No backdating, no empty commits: each line above is a change a reader of the diff
can see and judge.
