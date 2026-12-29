// Screenshots with Playwright + system Chrome (headless --screenshot hangs on this box).
import { chromium } from "/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox"] });
async function shot(url, file, w, h, full) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(url, { waitUntil: "load", timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "screenshots/" + file, fullPage: full });
  await page.close();
}
await shot("http://[::1]:8090/", "site-top.png", 1280, 900, false);
await shot("http://[::1]:8091/", "events-top.png", 1280, 900, false);
await shot("http://[::1]:8090/", "site-home.png", 1280, 900, true);
await shot("http://[::1]:8091/", "events-home.png", 1280, 900, true);
await shot("http://[::1]:8090/", "site-mobile.png", 390, 844, false);
await browser.close();
