import { seedDatabase, printReport } from "../src/lib/seed";

const args = new Set(process.argv.slice(2));

async function main() {
  const report = await seedDatabase({
    reset: args.has("--reset"),
    overwriteSettings: args.has("--settings"),
  });
  printReport(report);
  console.log("\nSeed complete.");
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
