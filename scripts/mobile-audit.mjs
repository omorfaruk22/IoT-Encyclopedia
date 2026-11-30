/**
 * Mobile overflow audit.
 *
 *   BASE_URL=https://iot-encyclopedia.vercel.app node scripts/mobile-audit.mjs
 *
 * Loads a set of pages at a 390x844 phone viewport and reports every element whose
 * box reaches outside the viewport. Exits non-zero when anything overflows, so it can
 * run in CI and fail loudly instead of relying on someone noticing on a phone.
 *
 * Requires Playwright (dev-only): npm i -D playwright && npx playwright install chromium
 */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const WIDTH = Number(process.env.VIEWPORT_WIDTH ?? 390);
const HEIGHT = Number(process.env.VIEWPORT_HEIGHT ?? 844);
const PAGES = (process.env.PAGES ?? [
  "/",
  "/sensors",
  "/sensors/dht22",
  "/sensors/max6675",
  "/categories",
  "/categories/gas-air-quality",
  "/boards",
  "/boards/esp32-devkit",
  "/communication",
  "/projects",
  "/tutorials",
  "/glossary",
  "/manufacturers",
  "/prices",
  "/about",
  "/contact",
  "/search?q=sensor",
]
  .join(","))
  .split(",")
  .map((p) => p.trim())
  .filter(Boolean);

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
});

let failing = 0;

for (const path of PAGES) {
  const page = await context.newPage();
  try {
    const response = await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 90_000 });
    await page.waitForTimeout(600);

    const report = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const offenders = [];
      for (const el of document.querySelectorAll("body *")) {
        const rect = el.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) continue;
        const style = getComputedStyle(el);
        if (style.visibility === "hidden" || style.opacity === "0") continue;
        if (rect.right > vw + 1 || rect.left < -1) {
          offenders.push({
            tag: el.tagName.toLowerCase(),
            cls: (el.getAttribute("class") || "").slice(0, 160),
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            width: Math.round(rect.width),
            text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60),
          });
        }
      }
      return {
        viewport: vw,
        scrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
        count: offenders.length,
        offenders: offenders.slice(0, 12),
      };
    });

    const status = response?.status() ?? 0;
    const overflowing = report.scrollWidth > report.viewport + 1 || report.count > 0;
    if (overflowing) failing += 1;
    console.log(
      `${overflowing ? "FAIL" : "ok  "} ${path} [${status}] viewport=${report.viewport} scrollWidth=${report.scrollWidth} offenders=${report.count}`,
    );
    for (const o of report.offenders) {
      console.log(`       ${o.tag}.${o.cls} → left=${o.left} right=${o.right} w=${o.width} "${o.text}"`);
    }
    if (process.env.SCREENSHOT_DIR) {
      const { mkdir } = await import("node:fs/promises");
      await mkdir(process.env.SCREENSHOT_DIR, { recursive: true });
      const name = path.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "home";
      await page.screenshot({ path: `${process.env.SCREENSHOT_DIR}/${name}.png`, fullPage: false });
    }
  } catch (error) {
    failing += 1;
    console.log(`ERR  ${path} ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    await page.close();
  }
}

await browser.close();
console.log(`\n${PAGES.length - failing}/${PAGES.length} pages contained at ${WIDTH}px`);
process.exit(failing > 0 ? 1 : 0);
