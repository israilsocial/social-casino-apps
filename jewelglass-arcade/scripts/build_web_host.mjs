#!/usr/bin/env node
/**
 * Generates the standalone web-host/ directory outside the Flutter app folder:
 *   web-host/
 *     catalog.json
 *     _headers
 *     index.html
 *     lobby/         (HTML5 lobby, Welcome Wheel, Rewards, engines, assets)
 *     games/<slug>/  (14 individual game entry folders)
 *
 * Usage:
 *   node jewelglass-arcade/scripts/build_web_host.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(APP_ROOT, '..');
const SRC_GAME = path.join(APP_ROOT, 'assets', 'game');
const SRC_CATALOG = path.join(APP_ROOT, 'catalog.json');
const OUT_ROOT = path.join(REPO_ROOT, 'web-host');
const OUT_LOBBY = path.join(OUT_ROOT, 'lobby');
const OUT_GAMES = path.join(OUT_ROOT, 'games');

const GAME_SLUGS = [
  'prism-stacks',
  'copper-columns',
  'ember-crossing',
  'fourfold-garden',
  'bramble-mosaic',
  'aerie-trail',
  'dynamo-hall',
  'storm-loom',
  'moonwood-patrol',
  'sunstone-sands',
  'cloverlight-glen',
  'emberleaf-temple',
  'honeypot-row',
  'starlit-grimoire',
];

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function redirectHtml(title, targetUrl) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url=${targetUrl}">
  <title>${title} - Jewelglass Arcade</title>
</head>
<body style="background:#08091b;color:#fff5d6;font-family:sans-serif;display:grid;place-items:center;min-height:100vh;margin:0">
  <p>Loading ${title}... <a href="${targetUrl}" style="color:#f8d278">Open now</a></p>
</body>
</html>
`;
}

// Clean and rebuild web-host/
fs.rmSync(OUT_ROOT, { recursive: true, force: true });
fs.mkdirSync(OUT_LOBBY, { recursive: true });
fs.mkdirSync(OUT_GAMES, { recursive: true });

// 1. Copy core lobby web bundle (excluding dev-only prism-studio/pixi-preview if any)
const coreFiles = ['index.html', 'game.js', 'engine-v2.js', 'rewards-v2.js', 'styles.css'];
for (const f of coreFiles) {
  fs.copyFileSync(path.join(SRC_GAME, f), path.join(OUT_LOBBY, f));
}
copyDir(path.join(SRC_GAME, 'assets'), path.join(OUT_LOBBY, 'assets'));

// 2. Generate 14 individual game entry folders under web-host/games/<slug>/
const baseCatalog = JSON.parse(fs.readFileSync(SRC_CATALOG, 'utf8'));
const hostedGames = (baseCatalog.all_games || []).map((g, i) => {
  const slug = GAME_SLUGS[i] || `game-${i + 1}`;
  const hash = i === 0 ? '#game' : `#game-${i}`;
  const gameDir = path.join(OUT_GAMES, slug);
  fs.mkdirSync(gameDir, { recursive: true });
  fs.writeFileSync(
    path.join(gameDir, 'index.html'),
    redirectHtml(g.name || slug, `../../lobby/index.html${hash}`),
    'utf8'
  );
  const iconRel = typeof g.icon === 'string' && g.icon.startsWith('assets/') ? `lobby/${g.icon}` : g.icon;
  const otherRel = typeof g.other_images === 'string' && g.other_images.startsWith('assets/') ? `lobby/${g.other_images}` : iconRel;
  return {
    ...g,
    url: `games/${slug}/`,
    icon: iconRel,
    other_images: otherRel,
  };
});

// 3. Write web-host/app-data/catalog.json (clean catalog schema matching app-data/catalog.json)
const hostedCatalog = {
  banner: {
    banner_image:
      typeof baseCatalog.banner?.banner_image === 'string' && baseCatalog.banner.banner_image.startsWith('assets/')
        ? `lobby/${baseCatalog.banner.banner_image}`
        : baseCatalog.banner?.banner_image || 'lobby/assets/jewelglass-feature.webp',
    banner_url: `games/${GAME_SLUGS[0]}/`,
    game_name: baseCatalog.banner?.game_name || hostedGames[0]?.name || 'Prism Stacks',
  },
  featured_games: Array.isArray(baseCatalog.featured_games) ? baseCatalog.featured_games : [1, 2, 3, 4],
  recommended_games: Array.isArray(baseCatalog.recommended_games) ? baseCatalog.recommended_games : [10, 11, 12, 13, 14, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  all_games: hostedGames,
};
const OUT_APP_DATA = path.join(OUT_ROOT, 'app-data');
fs.mkdirSync(OUT_APP_DATA, { recursive: true });
fs.writeFileSync(path.join(OUT_APP_DATA, 'catalog.json'), JSON.stringify(hostedCatalog, null, 2) + '\n', 'utf8');

// 4. Write root web-host/index.html and _headers
fs.writeFileSync(path.join(OUT_ROOT, 'index.html'), redirectHtml('Jewelglass Arcade', './lobby/index.html'), 'utf8');
fs.writeFileSync(
  path.join(OUT_ROOT, '_headers'),
  `/app-data/catalog.json\n  Cache-Control: no-cache\n/lobby/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n`,
  'utf8'
);

console.log(`Generated web-host/ with app-data/catalog.json, lobby/ (${coreFiles.length} core files + assets), and ${hostedGames.length} game folders under games/.`);
