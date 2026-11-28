/**
 * Loads `.env.local` (and `.env`) the same way Next.js does, so CLI scripts
 * behave exactly like the running app.
 */
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
