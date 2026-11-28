/**
 * Create or update the bootstrap admin account.
 *
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='…' npm run admin:create
 *
 * Behaviour:
 *  - if the email already exists → password/role/name are updated
 *  - else if the default seeded admin still exists → it is renamed to the new email
 *  - else a new admin user is created
 */
import "./env";
import { createUser, findUserByEmail, updateUser, listUsers } from "../src/lib/data/admin";
import { storageMode } from "../src/lib/db";

const BOOTSTRAP_EMAIL = "admin@iotencyclopedia.dev";

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  const name = (process.env.ADMIN_NAME ?? "Site Administrator").trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("Set ADMIN_EMAIL to a valid email address.");
    process.exit(1);
  }
  if (password.length < 8) {
    console.error("Set ADMIN_PASSWORD to at least 8 characters.");
    process.exit(1);
  }
  if (/^\d+$/.test(password) || /^(password|admin|12345678)/i.test(password)) {
    console.warn("⚠ This password is easy to guess — use a long phrase with mixed characters.");
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    await updateUser(existing._id, { name, password, role: "admin", active: true }, "admin:create");
    console.log(`Updated admin ${email} (role: admin, password rotated).`);
  } else {
    const bootstrap = await findUserByEmail(BOOTSTRAP_EMAIL);
    if (bootstrap) {
      await updateUser(bootstrap._id, { email, name, password, role: "admin", active: true }, "admin:create");
      console.log(`Renamed bootstrap admin ${BOOTSTRAP_EMAIL} → ${email} and set a new password.`);
    } else {
      await createUser({ name, email, password, role: "admin", active: true }, "admin:create");
      console.log(`Created admin ${email}.`);
    }
  }

  const everyone = await listUsers();
  console.log(`\nStorage: ${storageMode().label}`);
  console.log("Admins:");
  for (const user of everyone.filter((entry) => entry.role === "admin")) {
    console.log(` - ${user.email} (${user.active ? "active" : "disabled"})`);
  }
}

main().catch((error) => {
  console.error("admin:create failed:", error);
  process.exit(1);
});
