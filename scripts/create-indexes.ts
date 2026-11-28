/**
 * Create the indexes declared in INDEX_DEFINITIONS on the configured MongoDB.
 *   npm run db:indexes
 */
import "./env";
import { ensureIndexes, isMongoConfigured, storageMode } from "../src/lib/db";

async function main() {
  if (!isMongoConfigured()) {
    console.error(
      "MONGODB_URI is not set — nothing to index. The app is running on the offline file datastore.\n" +
        "Add MONGODB_URI to .env.local (or your host's environment) and run this again.",
    );
    process.exit(1);
  }

  console.log(`Storage: ${storageMode().label}`);
  await ensureIndexes({ throwOnError: true });
  console.log("Indexes created (idempotent).");
}

main().catch((error) => {
  console.error("db:indexes failed:", error);
  process.exit(1);
});
