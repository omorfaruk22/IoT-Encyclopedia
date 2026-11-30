/**
 * Mobile overflow audit.
 *
 *   BASE_URL=https://iot-encyclopedia.vercel.app node scripts/mobile-audit.mjs
 *   VIEWPORT_WIDTHS=390,360,320 BASE_URL=... node scripts/mobile-audit.mjs
 *
 * Loads every public route at phone widths and reports elements that reach outside the
 * viewport *and are not inside a horizontal scroll container* — a wide table in an
 * `overflow-x-auto` wrapper is intended, content clipped by the page is not.
 *
 * Optional: SCREENSHOT_DIR writes one viewport screenshot per page and width.
 *
 * Requires Playwright (dev-only): npm i -D playwright && npx playwright install chromium
 */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const WIDTHS = (process.env.VIEWPORT_WIDTHS ?? process.env.VIEWPORT_WIDTH ?? "390")
  .split(",")
  .map((value) => Number(value.trim()))
  .filter((value) => Number.isFinite(value) && value > 0);
const HEIGHT = Number(process.env.VIEWPORT_HEIGHT ?? 844);
const LOCALE = process.env.LOCALE ?? ""; // "bn" renders the Bangla interface
const BROWSER = process.env.BROWSER ?? "chromium"; // "webkit" emulates iPhone Safari
const TEXT_SCALE = Number(process.env.TEXT_SCALE ?? 0); // e.g. 20 → 20px root font (125%)
const FULL_PAGE = process.env.FULL_PAGE === "1"; // capture the whole document in screenshots

const DEFAULT_PAGES = [
  "/",
  "/sensors",
  "/sensors?page=3",
  "/sensors/dht22",
  "/sensors/max6675",
  "/sensors/bmp180",
  "/sensors/ld2410",
  "/sensors/sct-013-000",
  "/categories",
  "/categories/gas-air-quality",
  "/boards",
  "/boards/esp32-devkit",
  "/communication",
  "/communication/sim800l",
  "/projects",
  "/projects/esp32-air-quality-monitor",
  "/tutorials",
  "/tutorials/i2c-spi-uart-guide",
  "/glossary",
  "/manufacturers",
  "/prices",
  "/compare?slugs=dht22,bme280,hc-sr04",
  "/about",
  "/contact",
  "/search?q=sensor",
  "/admin/login",
];

const PAGES = (process.env.PAGES ? process.env.PAGES.split(",") : DEFAULT_PAGES)
  .map((page) => page.trim())
  .filter(Boolean);

const engine = BROWSER === "webkit" ? (await import("playwright")).webkit : chromium;
const browser = await engine.launch();
let failures = 0;
let checks = 0;

for (const width of WIDTHS) {
  const context = await browser.newContext({
    viewport: { width, height: HEIGHT },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  if (LOCALE) {
    await context.addCookies([
      { name: "locale", value: LOCALE, url: BASE },
    ]);
  }

  console.log(`\n### ${width}px viewport · ${BROWSER}${LOCALE ? ` · locale=${LOCALE}` : ""}${TEXT_SCALE ? ` · root ${TEXT_SCALE}px` : ""}`);

  for (const path of PAGES) {
    checks += 1;
    const page = await context.newPage();
    try {
      const response = await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 90_000 });
      if (TEXT_SCALE) {
        await page.addStyleTag({ content: `html { font-size: ${TEXT_SCALE}px !important; }` });
        await page.waitForTimeout(300);
      }
      await page.waitForTimeout(500);

      const report = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;

        const inScrollBox = (el) => {
          let node = el.parentElement;
          while (node && node !== document.body) {
            const overflowX = getComputedStyle(node).overflowX;
            if (overflowX === "auto" || overflowX === "scroll" || overflowX === "hidden") {
              // a scrollable (or deliberately clipping) ancestor contains the wide child
              if (overflowX !== "hidden" || node.clientWidth >= vw - 1) return true;
            }
            node = node.parentElement;
          }
          return false;
        };

        const offenders = [];
        for (const el of document.querySelectorAll("body *")) {
          const rect = el.getBoundingClientRect();
          if (rect.width < 1 || rect.height < 1) continue;
          const style = getComputedStyle(el);
          if (style.visibility === "hidden" || style.opacity === "0" || style.position === "fixed") continue;
          if (rect.right <= vw + 1 && rect.left >= -1) continue;
          if (inScrollBox(el)) continue;
          offenders.push({
            tag: el.tagName.toLowerCase(),
            cls: (el.getAttribute("class") || "").slice(0, 150),
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            width: Math.round(rect.width),
            text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 55),
          });
        }

        return {
          viewport: vw,
          scrollWidth: document.documentElement.scrollWidth,
          bodyScrollWidth: document.body.scrollWidth,
          count: offenders.length,
          offenders: offenders.slice(0, 10),
        };
      });

      const status = response?.status() ?? 0;
      const pageScrolls = report.scrollWidth > report.viewport + 1;
      const overflowing = pageScrolls || report.count > 0;
      if (overflowing) failures += 1;
      console.log(
        `${overflowing ? "FAIL" : "ok  "} ${path} [${status}] scrollWidth=${report.scrollWidth} offenders=${report.count}`,
      );
      for (const o of report.offenders) {
        console.log(`       ${o.tag}.${o.cls} → left=${o.left} right=${o.right} w=${o.width} "${o.text}"`);
      }

      if (process.env.SCREENSHOT_DIR) {
        const { mkdir } = await import("node:fs/promises");
        await mkdir(process.env.SCREENSHOT_DIR, { recursive: true });
        const name = `${width}${LOCALE ? `-${LOCALE}` : ""}${BROWSER !== "chromium" ? `-${BROWSER}` : ""}${TEXT_SCALE ? `-t${TEXT_SCALE}` : ""}-${path.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "home"}`;
        await page.screenshot({ path: `${process.env.SCREENSHOT_DIR}/${name}.png`, fullPage: FULL_PAGE });
      }
    } catch (error) {
      failures += 1;
      console.log(`ERR  ${path} ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      await page.close();
    }
  }

  await context.close();
}

await browser.close();
console.log(`\n${checks - failures}/${checks} page-width combinations contained`);
process.exit(failures > 0 ? 1 : 0);
