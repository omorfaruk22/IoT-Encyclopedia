/**
 * Inserts catalogue records that exist in the repository but not in the database.
 *
 *   npm run db:sync-content
 *
 * Insert-only: existing slugs are never modified, so admin edits survive.
 * The same routine runs on deploy when AUTO_SYNC_CONTENT=true.
 */
import "./env";
import { storageMode } from "../src/lib/db";
import { syncMissingContent } from "../src/lib/seed";

async function main() {
  console.log(`Storage: ${storageMode().label}`);
  const result = await syncMissingContent();
  console.log("Inserted:", JSON.stringify(result.inserted));
  console.log("Already present:", JSON.stringify(result.present));
  const total = Object.values(result.inserted).reduce((sum, count) => sum + count, 0);
  console.log(total > 0 ? `\n${total} record(s) added.` : "\nNothing to add — database already matches the repository.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
