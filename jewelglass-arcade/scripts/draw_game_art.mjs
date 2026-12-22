// Draws the artwork of the code-drawn games (16 symbols and a cover each) as PNG.
// Usage: node scripts/draw_game_art.mjs <output-folder> [game-index ...]
// Convert the PNG files to WebP afterwards. Needs Playwright.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFS } from "./game_art/kit.mjs";
import sunstone from "./game_art/sunstone.mjs";
import clover from "./game_art/clover.mjs";
import emberleaf from "./game_art/emberleaf.mjs";
import honeypot from "./game_art/honeypot.mjs";
import grimoire from "./game_art/grimoire.mjs";

const GAMES = { 9: sunstone, 10: clover, 11: emberleaf, 12: honeypot, 13: grimoire };
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = createRequire(path.join(APP, "..", "vfx-studio", "package.json"))("playwright");
const [out, ...only] = process.argv.slice(2);
if (!out) throw new Error("Give an output folder.");
fs.mkdirSync(out, { recursive: true });

const font = fs.readFileSync(path.join(APP, "assets/game/assets/cinzel.ttf")).toString("base64");
const browser = await chromium.launch();
await Promise.all(Object.entries(GAMES).filter(([i]) => !only.length || only.includes(i)).map(async ([index, art]) => {
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  const shot = async (svg, px, file) => {
    await page.setViewportSize({ width: px, height: px });
    await page.setContent(`<style>@font-face{font-family:CinzelArt;font-weight:400 900;src:url(data:font/ttf;base64,${font})}body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}">${svg}</svg>`);
    await page.evaluate(() => document.fonts.load("900 20px CinzelArt", "JQKA"));
    await page.screenshot({ path: path.join(out, file), omitBackground: true });
  };
  // The newer games leave a small margin, so points and outlines are never cut off.
  const fit = index === "9" ? (s) => s : (s) => `<g transform="translate(100 100) scale(.93) translate(-100 -100)">${s}</g>`;
  for (const [i, s] of art.symbols.entries()) await shot(DEFS + fit(s), 200, `symbol-${index}-${i}.png`);
  await shot(art.cover, 320, `cover-${index}.png`);
}));
await browser.close();
