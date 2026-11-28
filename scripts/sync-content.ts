/**
 * Inserts catalogue records that exist in the repository but not in the database.
 *
 *   npm run db:sync-content
 *
 * Inserts missing slugs, then (unless --insert-only) refreshes editorial content on records that
 * are still untouched by an editor, or fills fields that are empty. Prices, images, status and
 * verification are never overwritten by a refresh.
 * The same routine runs on deploy when AUTO_SYNC_CONTENT=true.
 */
import "./env";
import { storageMode } from "../src/lib/db";
import { refreshSeedContent, syncMissingContent } from "../src/lib/seed";

async function main() {
  console.log(`Storage: ${storageMode().label}`);
  const result = await syncMissingContent();
  console.log("Inserted:", JSON.stringify(result.inserted));
  console.log("Already present:", JSON.stringify(result.present));
  const total = Object.values(result.inserted).reduce((sum, count) => sum + count, 0);
  console.log(total > 0 ? `\n${total} record(s) added.` : "\nNothing to add — every repository slug already exists.");

  if (process.argv.includes("--insert-only")) return;

  const refreshed = await refreshSeedContent();
  console.log("Refreshed:", JSON.stringify(refreshed));
  if (refreshed.updated === 0 && refreshed.filled === 0) {
    console.log("Editorial content is already current.");
  } else {
    console.log(`${refreshed.updated + refreshed.filled} record(s) brought up to date from the repository.`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
