/**
 * End-to-end smoke test.
 *
 * Usage:
 *   1. start the app (`npm run dev` or `npm run build && npm start`)
 *   2. `npm run test:smoke`
 *
 * Env: BASE_URL (default http://localhost:3000),
 *      SMOKE_EMAIL / SMOKE_PASSWORD (defaults to the seeded admin account).
 */
import "./env";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const EMAIL = process.env.SMOKE_EMAIL ?? process.env.ADMIN_EMAIL ?? "admin@iotencyclopedia.dev";
const PASSWORD = process.env.SMOKE_PASSWORD ?? process.env.ADMIN_PASSWORD ?? "Admin1234!";

let passed = 0;
let failed = 0;
const failures: string[] = [];

function record(ok: boolean, label: string, detail = "") {
  if (ok) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    failures.push(`${label}${detail ? ` — ${detail}` : ""}`);
    console.log(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

async function get(path: string, cookie?: string) {
  const response = await fetch(`${BASE}${path}`, {
    headers: cookie ? { cookie } : undefined,
    redirect: "manual",
  });
  const body = await response.text();
  return { status: response.status, body, headers: response.headers };
}

const PUBLIC_ROUTES = [
  "/",
  "/sensors",
  "/sensors/dht22",
  "/sensors?category=temperature-humidity&sort=price-asc",
  "/categories",
  "/categories/temperature-humidity",
  "/boards",
  "/boards/esp32-devkit",
  "/communication",
  "/communication/lora-sx1278",
  "/projects",
  "/projects/esp32-smart-home-node",
  "/tutorials",
  "/tutorials/i2c-spi-uart-guide",
  "/glossary",
  "/manufacturers",
  "/prices",
  "/compare",
  "/search?q=dht22",
  "/about",
  "/contact",
  "/admin/login",
  "/sitemap.xml",
  "/robots.txt",
];

const ADMIN_ROUTES = [
  "/admin/dashboard",
  "/admin/sensors",
  "/admin/categories",
  "/admin/manufacturers",
  "/admin/boards",
  "/admin/modules",
  "/admin/projects",
  "/admin/tutorials",
  "/admin/glossary",
  "/admin/users",
  "/admin/submissions",
  "/admin/automation",
  "/admin/api-providers",
  "/admin/api-import",
  "/admin/price-history",
  "/admin/media",
  "/admin/messages",
  "/admin/activity",
  "/admin/settings",
];

async function main() {
  console.log(`Smoke test against ${BASE}\n`);

  console.log("Public routes");
  for (const route of PUBLIC_ROUTES) {
    const { status } = await get(route);
    record(status === 200, `GET ${route}`, `status ${status}`);
  }

  console.log("\nLocalisation");
  const bangla = await get("/", "locale=bn");
  record(
    bangla.status === 200 && bangla.body.includes("সেন্সর দেখুন"),
    "renders Bangla interface with locale=bn",
    `status ${bangla.status}`,
  );
  record(bangla.body.includes('<html lang="bn"'), "sets html lang=bn");
  const english = await get("/", "locale=en");
  record(
    english.status === 200 && english.body.includes("Explore Sensors") && english.body.includes('<html lang="en"'),
    "renders English interface with locale=en",
    `status ${english.status}`,
  );
  const banglaCatalogue = await get("/sensors", "locale=bn");
  record(
    banglaCatalogue.status === 200 && banglaCatalogue.body.includes("IoT সেন্সর লাইব্রেরি"),
    "translates the catalogue heading",
    `status ${banglaCatalogue.status}`,
  );

  console.log("\nPublic APIs");
  const health = await get("/api/health");
  record(health.status === 200, "GET /api/health", `status ${health.status}`);
  const suggest = await get("/api/search/suggest?q=dht");
  record(suggest.status === 200 && suggest.body.includes("dht"), "GET /api/search/suggest");
  const compare = await get("/api/compare?slugs=dht22,bme280");
  record(compare.status === 200 && compare.body.includes("bme280"), "GET /api/compare");
  const sensors = await get("/api/sensors?pageSize=2");
  record(sensors.status === 200 && sensors.body.includes("items"), "GET /api/sensors");

  const newsletter = await fetch(`${BASE}/api/newsletter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: `smoke-${Date.now()}@example.com`, source: "smoke-test" }),
  });
  record(
    newsletter.status === 201 || newsletter.status === 200 || newsletter.status === 429,
    "POST /api/newsletter",
    newsletter.status === 429 ? "status 429 — rate limited (endpoint reachable)" : `status ${newsletter.status}`,
  );

  const contact = await fetch(`${BASE}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Smoke Test",
      email: "smoke@example.com",
      topic: "Correction",
      message: "Automated smoke-test message — safe to delete. It includes enough characters to pass validation.",
    }),
  });
  // The contact form is rate limited (4 per 15 min per IP); repeated local runs
  // legitimately hit the 429, which still proves the endpoint is wired up.
  record(
    contact.status === 201 || contact.status === 429,
    "POST /api/contact",
    contact.status === 429 ? "status 429 — rate limited (endpoint reachable)" : `status ${contact.status}`,
  );

  console.log("\nAuthentication");
  const badLogin = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: "definitely-wrong-password" }),
  });
  record(badLogin.status === 401, "rejects a wrong password", `status ${badLogin.status}`);

  const login = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  record(login.status === 200, "signs in with the seeded admin", `status ${login.status}`);
  const cookie = login.headers.get("set-cookie")?.split(";")[0] ?? "";
  record(Boolean(cookie), "issues a session cookie");

  const unauthorized = await fetch(`${BASE}/api/admin/glossary`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ term: "Nope" }),
  });
  record(unauthorized.status === 401, "admin API rejects anonymous writes", `status ${unauthorized.status}`);

  if (!cookie) {
    summary();
    return;
  }

  console.log("\nAdmin pages");
  for (const route of ADMIN_ROUTES) {
    const { status } = await get(route, cookie);
    record(status === 200, `GET ${route}`, `status ${status}`);
  }

  console.log("\nProvider collection");

  const providerList = await fetch(`${BASE}/api/admin/providers`, { headers: { cookie } });
  const providerBody = (await providerList.json().catch(() => ({}))) as {
    providers?: { providerId: string; status: string; configured: boolean }[];
    error?: string;
  };
  record(providerList.status === 200 && Array.isArray(providerBody.providers), "lists API providers", providerBody.error ?? `status ${providerList.status}`);
  record(
    Boolean(providerBody.providers?.find((provider) => provider.providerId === "bundled" && provider.configured)),
    "bundled provider is configured",
  );
  record(
    Boolean(providerBody.providers?.some((provider) => provider.providerId === "digikey" && !provider.configured)),
    "unconnected provider reports itself as not connected",
  );

  const anonymousProviders = await fetch(`${BASE}/api/admin/providers`);
  record(anonymousProviders.status === 401, "provider API rejects anonymous reads", `status ${anonymousProviders.status}`);

  const providerTest = await fetch(`${BASE}/api/admin/providers`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({ providerId: "bundled" }),
  });
  record(providerTest.status === 200, "tests the bundled provider connection", `status ${providerTest.status}`);

  const badProviderPatch = await fetch(`${BASE}/api/admin/providers`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({ providerId: "bundled", priority: "high" }),
  });
  record(badProviderPatch.status === 422, "rejects a malformed provider setting", `status ${badProviderPatch.status}`);

  const dryImport = await fetch(`${BASE}/api/admin/import`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({ query: "bme280", limit: 3, dryRun: true }),
  });
  const dryBody = (await dryImport.json().catch(() => ({}))) as {
    items?: { status: string }[];
    counts?: { total: number; duplicate: number };
    error?: string;
  };
  record(dryImport.status === 201 && (dryBody.items?.length ?? 0) > 0, "previews an import without writing", dryBody.error ?? `status ${dryImport.status}`);
  record(
    Boolean(dryBody.items?.every((item) => ["imported", "duplicate", "blocked", "failed"].includes(item.status))),
    "every previewed item has a classified status",
  );
  record((dryBody.counts?.duplicate ?? 0) > 0, "detects that the previewed part is already catalogued");

  const jobsList = await fetch(`${BASE}/api/admin/import?limit=5`, { headers: { cookie } });
  const jobsBody = (await jobsList.json().catch(() => ({}))) as { jobs?: unknown[]; error?: string };
  record(jobsList.status === 200 && Array.isArray(jobsBody.jobs), "lists import jobs", jobsBody.error ?? `status ${jobsList.status}`);

  const anonymousImport = await fetch(`${BASE}/api/admin/import`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: "bme280", dryRun: true }),
  });
  record(anonymousImport.status === 401, "import API rejects anonymous writes", `status ${anonymousImport.status}`);

  console.log("\nAdmin CRUD round-trip");
  const created = await fetch(`${BASE}/api/admin/glossary`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie },
    body: JSON.stringify({
      term: `Smoke term ${Date.now()}`,
      definition: "Temporary glossary entry created by the smoke test; deleted immediately afterwards.",
      category: "Testing",
      status: "draft",
    }),
  });
  const createdBody = (await created.json().catch(() => ({}))) as { _id?: string; error?: string };
  record(created.status === 201 && Boolean(createdBody._id), "creates a glossary term", createdBody.error ?? `status ${created.status}`);

  if (createdBody._id) {
    const patched = await fetch(`${BASE}/api/admin/glossary/${createdBody._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({ definition: "Updated by the smoke test." }),
    });
    record(patched.status === 200, "updates the term");

    const removed = await fetch(`${BASE}/api/admin/glossary/${createdBody._id}`, { method: "DELETE", headers: { cookie } });
    record(removed.status === 200, "deletes the term");
  }

  const sensorList = await get("/api/admin/sensors?pageSize=1", cookie);
  let sensorId = "";
  try {
    sensorId = (JSON.parse(sensorList.body) as { items?: { _id: string }[] }).items?.[0]?._id ?? "";
  } catch {
    sensorId = "";
  }
  if (sensorId) {
    const original = JSON.parse(sensorList.body) as { items: { featured: boolean }[] };
    const featured = original.items[0].featured;
    const patched = await fetch(`${BASE}/api/admin/sensors/${sensorId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({ featured }),
    });
    record(patched.status === 200, "accepts a partial sensor update", `status ${patched.status}`);
  } else {
    record(false, "reads an admin sensor record", "no sensor returned");
  }

  const cron = await fetch(`${BASE}/api/cron/collect`, {
    method: "POST",
    headers: { Authorization: "Bearer wrong-secret" },
  });
  record(cron.status === 401 || cron.status === 503, "cron endpoint rejects a bad secret", `status ${cron.status}`);

  summary();
}

function summary() {
  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) {
    console.log("\nFailures:");
    for (const failure of failures) console.log(` - ${failure}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("Smoke test crashed:", error);
  process.exitCode = 1;
});
