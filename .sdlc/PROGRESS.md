# PROGRESS.md: session memory

Read at the start of a session; update at the end. Current state only (target 1,500 tokens or less).

**Last updated:** 2026-12-22. **Active app:** `jewelglass-arcade` (`com.jewelglass.arcade`, Jewelglass Arcade). **Repo:** `github-upload/social-casino-app` on `main` at `e0a90c4` (4 local commits ahead of `origin/main` at `b762d87`).

## Current state

- **Native Flutter Lobby & AppsFlyer (`jewelglass-arcade/lib/`):**
  - `NativeLobbyShell` loads `catalog.json` (bundled offline fallback + optional HTTPS `catalogUrl`) concurrently with `AppsFlyerService.instance.waitForConversionData()` (~9s max) during the mandatory 18+ Age Gate / Daily Welcome Spin Wheel.
  - `AppsFlyerService` is configured via `--dart-define=APPSFLYER_DEV_KEY` and `--dart-define=APPSFLYER_IOS_APP_ID`; runs as a safe disabled no-op returning `Organic` when unset.
  - `GameWebViewScreen` enforces `GameLocation.permits()`, denies WebView permissions, and uses `_waitForViewReady()` + `_loading = true` on `#home` pop to eliminate HTML5 lobby flash when opening/closing games (`9d3db03`).
  - Native Lobby UI uses `_FramedCard` (`foregroundDecoration` + `strokeAlignInside`), bundled `Cinzel`/`Fraunces`/`Inter` variable TTF fonts, `_GoldActionButton`, reframed Hero Banner art, and `FilterQuality.high` (`ce90d33`).
- **Welcome Spin Wheel, Rewards & Slot Engine (`assets/game/`):**
  - Mandatory once-a-day Welcome Wheel with radial labels, solid gold active spin button (`e775c3e`), and `0.8%` total Free Spins odds (`0.2%` +150 FS, `0.6%` +100 FS on Attempts 2-5).
  - Persistent `<canvas>` renderer (`ye.update()` + `syncGameDom()`) eliminates per-spin DOM teardown, removes `shadowBlur` and per-frame gradient allocations, pre-decodes all 9 games' symbols, and tightens spin pacing (`380 + 95*col` normal, `165 + 40*col` turbo, feature-only anticipation) (`e0a90c4`).
  - `150/158` WebP assets optimized for web (`2,353.6 KB -> 1,643.4 KB`, `30.2%` smaller) with `web-host/` regenerated (`app-data/catalog.json`, `lobby/`, `games/<9 slugs>/`).
- **Verification (`2026-12-22`):**
  - `node .sdlc/scripts/check.mjs`: `4 PASS, 0 FAIL` (3-bundle SHA-256 parity).
  - `node .sdlc/scripts/check.mjs --flutter`: `5 PASS, 0 FAIL` (`flutter analyze` 0 issues; `flutter test` 15/15).
  - Playwright spin verification on `web-host/`: `0` errors, canvas reused across spin/settle/bet-up, `691ms` 3x3 spin.
  - Claude AI review packet staged at `.sdlc/reviews/JGA-02/claude-review-packet.md` and `implementation-claude-r1.md`.

## Next action

1. Run independent Claude AI review using `.sdlc/reviews/JGA-02/claude-review-packet.md` and record findings in `.sdlc/reviews/JGA-02/implementation-claude-r1.md`.
2. Resolve any accepted findings, then (with human approval) push `main` to `israilsocial/social-casino-apps` and rebuild signed `app-release.aab`.
3. Shut down `emulator-5556` when testing finishes.

## Standing rules

- Never reveal keystore passwords, `android/key.properties`, or live AppsFlyer Dev Keys.
- Never push, deploy, or publish externally without explicit human approval.
- Keep `assets/game/`, `build/jewelglass-arcade/`, `build/webflow-upload/`, `github-upload/social-casino-app/jewelglass-arcade/`, and `web-host/` synced on every web bundle edit.
