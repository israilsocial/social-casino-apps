# PROGRESS.md: session memory

Read at the start of a session; update at the end. Current state only (target 1,500 tokens or less).

**Last updated:** 2026-12-18. **Active app:** `jewelglass-arcade` (`com.jewelglass.arcade`, Jewelglass Arcade; `luxury-online-app` kept untouched as backup). Local workspace only; nothing pushed or published; all background tasks stopped.

## Current state

- **Core game & math (`jewelglass-arcade/assets/game/engine-v2.js`):**
  - 9 games across 7 grid shapes, 144/144 unique WebP symbols + 9/9 unique covers (0 duplicates via SHA-256).
  - `2x / 3x / 4x / 5x` dynamic win multipliers active across all 9 games; verified 9/9 PASS at 1,000,000 paid spins/game (`94.60%` to `96.87%` RTP).
  - Dynamic left/center/right fast-rolling anticipation (`+560ms`), Play'n GO-style win celebrations, Web Audio SFX + native `JGHaptics` channel.
- **UI, rewards & Welcome Wheel (`game.js`, `rewards-v2.js`, `styles.css`):**
  - Portrait (`0.00px` layout shift, `scrollH === innerH`), landscape phone, and desktop 3-column side-control layouts verified.
  - Once-a-day **Welcome Spin Wheel** (`welcomeDate` daily lock): 10 wedges (`100`, `200`, `300`, red `Try Again`, `100 FREE SPINS`, `1,000`, `400`, `500`, red `Try Again`, `150 FREE SPINS`); Attempt 1 auto-miss -> clean retry pop-up; Attempts 2–4: `10%` `+150 Free Spins`, `20%` `+100 Free Spins`, `70%` miss; shared cross-game Free Spins pool (`s.sharedFreeSpins`) usable across all 9 games with Auto Spin enabled and Bet +/- / Max Bet locked at the fixed free-spin bet.
  - Once-a-day **Daily Login**, **Daily Gold Chest** (`[100, 200, 300, 500]`), and 3-per-day hold-to-scratch **Daily Gem Scratch Card** (max `500`), chained after the Welcome Spin Wheel (`Daily Free Spins` 5-spin card removed; `3 ready`).
- **Clean branding & bundle parity:**
  - `0` `luxury-online` / `mirage` traces in `jewelglass-arcade/`.
  - `assets/game/`, `build/jewelglass-arcade/`, and `build/webflow-upload/` SHA-256 synced (`node .sdlc/scripts/check.mjs --flutter`: `6 PASS, 0 FAIL`).
- **Final release artifacts & store kit (built 2026-12-18):**
  - `jewelglass-arcade/build/app/outputs/flutter-apk/app-debug.apk` (`152,534,796` bytes)
  - `jewelglass-arcade/build/app/outputs/bundle/release/app-release.aab` (`44,225,328` bytes, `jarsigner -verify`: `jar verified.`)
  - `jewelglass-arcade/build/jewelglass-arcade-hosting-2026-12-18.zip` (`4,673,475` bytes)
  - `jewelglass-arcade/store-assets/` (7 visually verified PNGs: `icon-512x512.png`, `feature-graphic-1024x500.png`, 4x `1080x1920` portrait, 1x `1920x1080` landscape)
  - `docs/JEWELGLASS_STORE_SUBMISSION.md` (Play Console & App Store review packet)

## Next action

Ready for human release actions when desired:
1. Upload `app-release.aab` and `store-assets/` to Google Play Console with `docs/JEWELGLASS_STORE_SUBMISSION.md`.
2. Extract `jewelglass-arcade-hosting-2026-12-18.zip` to web hosting once a domain/subdomain is ready.
3. Archive and test iOS build on macOS + Xcode when ready for App Store Connect.

## Standing rules

- Never reveal keystore passwords or `android/key.properties` contents.
- Never push, deploy, or publish externally without explicit human approval.
- Keep `assets/game/`, `build/jewelglass-arcade/`, and `build/webflow-upload/` in sync on every web bundle edit.
