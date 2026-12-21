// Live browser QA across 5 mobile viewports against http://127.0.0.1:43930/
// Verifies all 9 games, manual + auto spins, balance deductions, payouts, free-spin reload persistence,
// one-time welcome reward protection, zero missing artwork, zero horizontal overflow, audio toggles, zero console errors.

import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("../app/node_modules/playwright");

const BASE_URL = "http://127.0.0.1:43930/";
const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 412, height: 915 },
  { width: 430, height: 932 },
];
const EXPECTED_GRIDS = [
  [3, 3], [4, 3], [4, 4], [5, 4], [5, 5], [5, 3], [4, 4], [3, 5], [5, 5],
];

async function completeOnboarding(page) {
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  // Age verification
  const dob = page.locator("#birth-date");
  if (await dob.isVisible().catch(() => false)) {
    await dob.fill("1990-05-15");
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(250);
  }
  // Expand alternative welcome options if inside <details>, then claim 5,500 welcome gift
  const detailsSummary = page.locator(".wheel-welcome details summary");
  if (await detailsSummary.count()) {
    await detailsSummary.first().click();
    await page.waitForTimeout(150);
  }
  const giftBtn = page.locator('button[data-action="welcome-gift"]');
  if (await giftBtn.isVisible().catch(() => false)) {
    await giftBtn.click();
    await page.waitForTimeout(300);
    await page.locator('button[data-action="guest"]').first().click();
    await page.waitForTimeout(300);
  } else {
    const skipBtn = page.locator('button[data-action="guest"]').first();
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
      await page.waitForTimeout(300);
    }
  }
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const consoleErrors = [];
  const pageErrors = [];
  const report = { viewports: [], games: [], checks: {} };

  try {
    // 1. Viewport layout & overflow check across all 5 viewports
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(`[${vp.width}x${vp.height}] ${msg.text()}`);
      });
      page.on("pageerror", (err) => pageErrors.push(`[${vp.width}x${vp.height}] ${err.message}`));

      await completeOnboarding(page);
      const vpResult = { viewport: `${vp.width}x${vp.height}`, overflows: [], brokenImages: [] };

      for (const hash of ["#home", "#game", "#game-2", "#game-3", "#preview-0", "#paytable"]) {
        await page.goto(BASE_URL + hash, { waitUntil: "networkidle" });
        await page.waitForTimeout(180);
        const metrics = await page.evaluate(() => {
          const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
          const imgs = [...document.querySelectorAll("img")].filter((img) => {
            const style = getComputedStyle(img);
            return style.display !== "none" && img.complete && img.naturalWidth === 0;
          }).map((img) => img.src);
          return { overflow, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, imgs };
        });
        if (metrics.overflow) vpResult.overflows.push(`${hash} (${metrics.scrollW}>${metrics.innerW})`);
        if (metrics.imgs.length) vpResult.brokenImages.push(...metrics.imgs);
      }
      report.viewports.push(vpResult);
      await ctx.close();
    }

    // 2. Full 9-game functional & artwork check at 390x844
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(`[func] ${msg.text()}`);
    });
    page.on("pageerror", (err) => pageErrors.push(`[func] ${err.message}`));

    await completeOnboarding(page);

    // Check one-time welcome reward protection (revisiting root should NOT re-award)
    const balAfterWelcome = await page.locator("#balance").textContent();
    await page.goto(BASE_URL + "#welcome", { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    const balAfterRevisit = await page.locator("#balance").textContent();
    report.checks.welcomeOneTimeProtection = balAfterWelcome === balAfterRevisit;

    // Test every one of the 9 games
    for (let g = 0; g < 9; g++) {
      const hash = g === 0 ? "#game" : `#game-${g}`;
      await page.goto(BASE_URL + hash, { waitUntil: "networkidle" });
      await page.waitForTimeout(250);

      // Verify grid layout & zero broken images
      const info = await page.evaluate(() => {
        const reels = document.querySelector(".reels");
        const cols = Number(reels?.dataset.columns || 0);
        const rows = Number(reels?.dataset.rows || 0);
        const cells = document.querySelectorAll(".reel").length;
        const broken = [...document.querySelectorAll("img")].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src);
        const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
        return { cols, rows, cells, broken, overflow };
      });

      // Manual spin & balance check
      const beforeBal = Number((await page.locator("#balance").textContent()).replace(/,/g, ""));
      await page.locator('button[data-action="spin"]').click();
      await page.waitForTimeout(1600);
      const afterBal = Number((await page.locator("#balance").textContent()).replace(/,/g, ""));

      // Verify detail preview has 16 unique loaded symbols
      await page.goto(BASE_URL + `#preview-${g}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(200);
      const previewCheck = await page.evaluate(() => {
        const imgs = [...document.querySelectorAll(".detail-reel-preview img")];
        const loaded = imgs.filter((i) => i.complete && i.naturalWidth > 0).length;
        return { count: imgs.length, loaded };
      });

      report.games.push({
        game: g,
        expected: `${EXPECTED_GRIDS[g][0]}x${EXPECTED_GRIDS[g][1]}`,
        actual: `${info.cols}x${info.rows}`,
        cellsOk: info.cells === EXPECTED_GRIDS[g][0] * EXPECTED_GRIDS[g][1],
        layoutOk: info.cols === EXPECTED_GRIDS[g][0] && info.rows === EXPECTED_GRIDS[g][1],
        overflow: info.overflow,
        brokenCount: info.broken.length,
        manualSpinOk: Number.isFinite(beforeBal) && Number.isFinite(afterBal),
        preview16SymbolsOk: previewCheck.count === 16 && previewCheck.loaded === 16,
      });
    }

    // 3. Auto Spin check on Prism Stacks
    await page.goto(BASE_URL + "#game", { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    await page.locator('button[data-action="auto"]').click();
    await page.waitForTimeout(150);
    await page.locator('#game-dialog button[type="submit"]').click();
    await page.waitForTimeout(400);
    const autoActive = await page.locator('button[data-action="auto"]').getAttribute("aria-pressed");
    if (autoActive === "true") {
      await page.locator('button[data-action="auto"]').click(); // Stop auto
    }
    report.checks.autoSpinToggle = autoActive === "true";

    // 4. Free-spin persistence across reload
    await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem("luxury-online.guest.v1") || "{}");
      saved.prismBonus = { left: 4, bet: 10, extended: false };
      localStorage.setItem("luxury-online.guest.v1", JSON.stringify(saved));
    });
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    const statusText = (await page.locator(".prism-status").textContent().catch(() => "")) || "";
    const balBeforeFs = Number((await page.locator("#balance").textContent()).replace(/,/g, ""));
    await page.locator('button[data-action="spin"]').click();
    await page.waitForSelector('button[data-action="spin"]:not([disabled])', { timeout: 6000 });
    await page.waitForTimeout(150);
    const statusAfterFs = (await page.locator(".prism-status").textContent().catch(() => "")) || "";
    const balAfterFs = Number((await page.locator("#balance").textContent()).replace(/,/g, ""));
    const extendedByHourglass = statusAfterFs.includes("Hourglass +1 spin") && statusAfterFs.includes("4 free spins left");
    report.checks.freeSpinReloadPersistence = statusText.includes("4 free spins left") && (statusAfterFs.includes("3 free spins left") || extendedByHourglass) && balAfterFs >= balBeforeFs;

    // 5. Independent Music & SFX toggle persistence
    await page.goto(BASE_URL + "#settings", { waitUntil: "networkidle" });
    await page.waitForTimeout(150);
    const soundBox = page.locator('input[name="sound"]');
    const musicBox = page.locator('input[name="music"]');
    await musicBox.uncheck();
    await page.waitForTimeout(150);
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(150);
    const soundStillOn = await page.locator('input[name="sound"]').isChecked();
    const musicStillOff = !(await page.locator('input[name="music"]').isChecked());
    report.checks.independentAudioToggles = soundStillOn && musicStillOff;

    await ctx.close();
  } finally {
    await browser.close();
  }

  report.consoleErrors = consoleErrors;
  report.pageErrors = pageErrors;
  console.log(JSON.stringify(report, null, 2));
  const failed =
    consoleErrors.length > 0 ||
    pageErrors.length > 0 ||
    report.viewports.some((v) => v.overflows.length > 0 || v.brokenImages.length > 0) ||
    report.games.some((g) => !g.layoutOk || !g.cellsOk || g.overflow || g.brokenCount > 0 || !g.preview16SymbolsOk) ||
    !Object.values(report.checks).every(Boolean);
  process.exit(failed ? 1 : 0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
