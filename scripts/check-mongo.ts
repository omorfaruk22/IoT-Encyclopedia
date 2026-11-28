/**
 * Check that the configured MongoDB Atlas cluster is reachable and list the
 * documents in each encyclopedia collection.
 *
 *   npm run db:check        (add this to package.json if you use it often)
 *   npx tsx scripts/check-mongo.ts
 *
 * The password in MONGODB_URI is never printed.
 */
import "./env";
import { MongoClient } from "mongodb";

const COLLECTIONS = [
  "sensors",
  "categories",
  "manufacturers",
  "boards",
  "communication_devices",
  "projects",
  "tutorials",
  "glossary",
  "users",
  "price_history",
  "settings",
  "submissions",
];

function mask(uri: string): string {
  return uri.replace(/\/\/([^:]+):([^@]+)@/, (_match, user) => `//${user}:***@`);
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not set. Add it to .env.local first.");
    process.exit(1);
  }

  console.log(`Connecting to ${mask(uri)} …`);
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000, connectTimeoutMS: 8000 });

  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB ?? "iot_encyclopedia");
    const pong = await db.command({ ping: 1 });
    console.log(`Connected. ping = ${JSON.stringify(pong)}`);
    console.log(`Database: ${db.databaseName}\n`);

    for (const name of COLLECTIONS) {
      const count = await db.collection(name).countDocuments().catch(() => -1);
      console.log(`  ${name.padEnd(24)} ${count >= 0 ? count : "n/a"}`);
    }

    console.log("\nConnection OK. Run `npm run db:indexes` then seed if the counts are zero.");
  } catch (error) {
    const message = (error as Error).message;
    console.error(`\nConnection failed: ${message}`);
    if (/ENOTFOUND|EAI_AGAIN|getaddrinfo/i.test(message)) {
      console.error(
        "The hostname could not be resolved — this network cannot reach MongoDB Atlas.\n" +
          "Atlas requires outbound TCP 27017 and DNS; sandboxed/offline environments usually block both.",
      );
    }
    if (/Authentication failed|bad auth/i.test(message)) {
      console.error("Credentials were rejected. Check the username/password and the Atlas IP access list.");
    }
    process.exit(1);
  } finally {
    await client.close().catch(() => undefined);
  }
}

main();
