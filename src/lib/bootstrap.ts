import { countSensors } from "./data/sensors";
import { refreshSeedContent, seedDatabase, syncMissingContent } from "./seed";

/**
 * Optional first-run seeding for fresh MongoDB deployments.
 *
 * When `AUTO_SEED_EMPTY=true` and the sensors collection is empty, the seed
 * bundle is imported once per server instance. Every write is an upsert by
 * slug, so concurrent cold starts are safe (the worst case is duplicate work,
 * not duplicate records).
 *
 * Errors are swallowed: a database that is unreachable or not yet allow-listed
 * should surface as empty pages plus a health warning, not as a crash loop.
 */
const globalKey = Symbol.for("iot-encyclopedia.seed-state");

type GlobalWithSeed = typeof globalThis & {
  [globalKey]?: { promise: Promise<void> | null; done: boolean };
};

function state() {
  const g = globalThis as GlobalWithSeed;
  g[globalKey] ??= { promise: null, done: false };
  return g[globalKey]!;
}

export function autoSeedEnabled(): boolean {
  return process.env.AUTO_SEED_EMPTY === "true";
}

/** Insert-only sync of repository content that the database is missing. */
export function contentSyncEnabled(): boolean {
  return process.env.AUTO_SYNC_CONTENT === "true";
}

export async function ensureSeeded(): Promise<void> {
  if (!autoSeedEnabled() && !contentSyncEnabled()) return;
  const s = state();
  if (s.done) return;
  if (s.promise) return s.promise;

  s.promise = (async () => {
    try {
      const existing = await countSensors(true);
      if (existing === 0) {
        console.log("[bootstrap] sensors collection is empty — seeding the encyclopedia");
        await seedDatabase();
        console.log("[bootstrap] seed complete");
      }
      if (contentSyncEnabled()) {
        const result = await syncMissingContent();
        const total = Object.values(result.inserted).reduce((sum, count) => sum + count, 0);
        console.log(`[bootstrap] content sync: ${total} new record(s)`, JSON.stringify(result.inserted));

        // Fill or update editorial content on records that already exist (a no-op once current).
        const refreshed = await refreshSeedContent();
        console.log(
          `[bootstrap] content refresh: ${refreshed.updated} updated, ${refreshed.filled} filled, ${refreshed.skippedEdited} edited records left alone`,
        );
      }
      s.done = true;
    } catch (error) {
      console.error("[bootstrap] auto-seed skipped:", (error as Error).message);
      s.promise = null;
    }
  })();

  return s.promise;
}
