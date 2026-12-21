// End-to-end Playwright test verifying Jewelglass Arcade inside a parent <iframe>
// (simulating Webflow) and confirming the parent receives the welcome_wheel_completed postMessage.

import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("../app/node_modules/playwright");

const GAME_URL = "http://127.0.0.1:43930/";

async function run() {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    page.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("Blocked autofocusing")) errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));

    await page.setContent(`<!doctype html>
      <html>
      <head><meta charset="utf-8"><title>Webflow Host Mock</title></head>
      <body style="margin:0;background:#08091b">
        <iframe id="game-frame" src="${GAME_URL}" style="width:100vw;height:100vh;border:0" allow="autoplay"></iframe>
        <script>
          window.__receivedEvents = [];
          window.addEventListener("message", function (e) {
            if (e.data && e.data.source === "jewelglass-arcade") {
              window.__receivedEvents.push(e.data);
            }
          });
        </script>
      </body>
      </html>`, { waitUntil: "networkidle" });

    const frame = page.frameLocator("#game-frame");
    await frame.locator("#birth-date").fill("1990-05-15");
    await frame.locator('button[type="submit"]').click();
    await page.waitForTimeout(250);

    await frame.locator(".wheel-welcome details summary").click();
    await page.waitForTimeout(150);
    await frame.locator('button[data-action="welcome-gift"]').click();
    await page.waitForTimeout(400);

    const events = await page.evaluate(() => window.__receivedEvents);
    const hasWelcomeEvent = events.some(
      (ev) => ev.source === "jewelglass-arcade" && ev.event === "welcome_wheel_completed"
    );

    console.log(JSON.stringify({
      iframeLoaded: true,
      receivedEvents: events,
      hasWelcomeEvent,
      errors,
    }, null, 2));

    await ctx.close();
    process.exit(hasWelcomeEvent && errors.length === 0 ? 0 : 1);
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
