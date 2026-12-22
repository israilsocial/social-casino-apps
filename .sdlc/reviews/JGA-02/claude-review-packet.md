# Claude AI Independent Review Packet (JGA-02)

Use this packet to run a fresh, read-only independent code and compliance review of Jewelglass Arcade (`com.jewelglass.arcade`) at commit `e0a90c4`.

## 1. Review Target and Commit Scope

- **Repository root:** `f:\flutter\social-casino-app\github-upload\social-casino-app`
- **Branch:** `main`
- **Reviewed HEAD:** `e0a90c4`
- **Pushed remote baseline (`origin/main`):** `b762d87`
- **Full feature arc since initial catalog wiring:** `5630d2e..e0a90c4`
- **Unpushed local commits under review (`b762d87..e0a90c4`):**
  1. `e775c3e` - Solid gold glowing click/spinning state on Welcome Wheel `.wheel-spin` and slot canvas `.spin` (removed disabled opacity fade).
  2. `9d3db03` - Eliminated brief HTML5 lobby flash when opening/closing bundled games (`_waitForViewReady()` + `_loading = true` before `Navigator.pop()`).
  3. `ce90d33` - Fixed clipped rounded card borders (`_FramedCard` with `foregroundDecoration` + `strokeAlignInside`), registered bundled variable TTF fonts (`Cinzel`, `Fraunces`, `Inter`), sharpened lobby buttons (`_GoldActionButton`), reframed Hero Banner artwork, and optimized `150/158` WebP assets (`2,353.6 KB -> 1,643.4 KB`, `30.2%` smaller) + regenerated `web-host/`.
  4. `e0a90c4` - Eliminated per-spin DOM/canvas teardown (`ye.update()` + `syncGameDom()`), removed `shadowBlur` and per-frame gradient allocations, switched slot canvas to `{ alpha: false }`, pre-decoded symbols for all 9 games, and tightened spin pacing (`380 + 95 * col` normal, `165 + 40 * col` turbo, feature-only anticipation).

**Exact diff commands:**
```bash
git diff --stat b762d87..e0a90c4
git diff b762d87..e0a90c4 -- ':!*.webp'
git diff 5630d2e..e0a90c4 -- jewelglass-arcade/lib/ jewelglass-arcade/test/ jewelglass-arcade/pubspec.yaml
```

## 2. Architecture Map (Key Files to Inspect)

### Flutter Mobile Shell (`jewelglass-arcade/`)
| File | Responsibility |
|---|---|
| `jewelglass-arcade/pubspec.yaml` | Dependencies (`webview_flutter`, `audioplayers`, `appsflyer_sdk`) and bundled `Cinzel`, `Fraunces`, `Inter` variable TTF fonts. |
| `jewelglass-arcade/lib/main.dart` | App bootstrap, orientation policy, early `AppsFlyerService.instance.initialize()`, `Inter` theme default. |
| `jewelglass-arcade/lib/native_lobby_screen.dart` | Native Flutter Lobby (Hero Banner, Daily Rewards Vault, Featured/Recommended sliders, All Games 2-column grid, 18+ compliance footer), concurrent remote `catalogUrl` + AppsFlyer ~9s conversion wait during Welcome Wheel. |
| `jewelglass-arcade/lib/game_webview_screen.dart` | Hardened WebView host for mandatory 18+ Age Gate + Welcome Spin Wheel and individual slot games (`onPermissionRequest` auto-deny, `JGHaptics`, lifecycle audio pause/resume, `_waitForViewReady()` zero-flash handoff). |
| `jewelglass-arcade/lib/game_location.dart` | Strict HTTPS/bundled URL allowlist, `/app-data/` stripping for sibling `lobby/` and `games/`, and allowlisted attribution query keys. |
| `jewelglass-arcade/lib/catalog_model.dart` | Parser and resolver for `app-data/catalog.json` (`banner`, `featured_games`, `recommended_games`, `all_games`). |
| `jewelglass-arcade/lib/appsflyer_service.dart` | Optional AppsFlyer SDK wrapper configured via `--dart-define=APPSFLYER_DEV_KEY` and `--dart-define=APPSFLYER_IOS_APP_ID`; safe no-op returning `Organic` when unset. |
| `jewelglass-arcade/lib/remote_catalog.dart` | HTTPS catalog fetcher with timeout and error fallback to bundled `catalog.json`. |
| `jewelglass-arcade/ios/Runner/Info.plist` | iOS ATT usage description (`NSUserTrackingUsageDescription`) and bundle metadata. |

### HTML5 Game & Hosted Web Bundle (`jewelglass-arcade/assets/game/` & `web-host/`)
| File | Responsibility |
|---|---|
| `jewelglass-arcade/assets/game/index.html` | Strict CSP (`default-src 'none'; connect-src 'self'; img-src 'self' https: data:; style-src 'self'`). |
| `jewelglass-arcade/assets/game/game.js` | Age gate, daily Welcome Spin Wheel (`0.8%` total Free Spins odds across Attempts 2-5, radial labels, solid gold spin button), persistent canvas renderer `an()` + `syncGameDom()`, and snappy spin loop `Rt()`. |
| `jewelglass-arcade/assets/game/engine-v2.js` | 9-game slot math engine (`94.60%` to `96.87%` RTP), fast 2D canvas effects (`drawIdleSheen`, `drawMotionBlur`, `drawWinBurst`), Web Audio synthesizer + `JGHaptics` bridge. |
| `jewelglass-arcade/assets/game/rewards-v2.js` | Daily Login, Daily Gold Chest (`[100, 200, 300, 500]`), Daily Gem Scratch Card (3/day, max `500`), welcome popup chain. |
| `jewelglass-arcade/assets/game/styles.css` | Jewelglass royal amethyst/gold theme, Welcome Wheel styling, responsive portrait/landscape/desktop cabinet layout. |
| `jewelglass-arcade/scripts/build_web_host.mjs` | Generates `web-host/` (`app-data/catalog.json`, `index.html`, `_headers`, `lobby/`, `games/<9 slugs>/`). |

## 3. Priority Review Checklist for Claude AI

Please audit against `.sdlc/review/checklist.md` with particular focus on:

1. **WebView & URL Security (`game_location.dart`, `game_webview_screen.dart`, `index.html`)**
   - Can any untrusted origin, scheme, open redirect, or unallowlisted query parameter bypass `GameLocation.permits()`?
   - Does `AppsFlyerService.appendAttributionParams()` avoid leaking attribution parameters to untrusted hosts?
   - Does `_waitForViewReady()` or `onPageFinished` have any race condition, stuck loading overlay, or XSS/injection vector when injecting `widget.catalogJson` or `initialHash`?
2. **State & Race Conditions in Persistent Canvas (`game.js` `syncGameDom()` + `an()`)**
   - Are there any game states (Auto Spin start/stop, Bet Picker modal, Free Spins start/end, Cascade drops, Refill Credits, Pause/Resume, Wallet Cap, `leftHand` toggle, game switch `#game` -> `#game-8`, or `luxury-pause`/`luxury-resume`) where `syncGameDom()` can leave stale DOM attributes, stale canvas buttons, or mismatched disabled states?
   - Does `ye.update()` clean up animation frames properly on dispose or view change?
3. **Store Compliance & Privacy (`native_lobby_screen.dart`, `game.js`, `appsflyer_service.dart`, `docs/JEWELGLASS_STORE_SUBMISSION.md`)**
   - Does the privacy disclosure inside `game.js` (`Vn("privacy")`) accurately match the presence of optional `appsflyer_sdk` in `pubspec.yaml`? (Flag any wording mismatch for Play Store / App Store review!)
   - Are 18+ age verification, virtual-credits-only messaging, and Welcome Wheel daily lock intact?
   - Are any hardcoded secrets, Dev Keys, keystore paths/passwords, or legacy third-party brand names (`luxury-online`, `mirage`) present?
4. **Flutter UI & Accessibility (`native_lobby_screen.dart`, `pubspec.yaml`, `main.dart`)**
   - Are variable TTF font declarations (`Cinzel`, `Fraunces`, `Inter`) safe across Android, iOS, and Flutter Web?
   - Are there any layout overflow risks on narrow (`320px`) or wide/landscape screens?
5. **Web Hosting & Bundle Parity (`web-host/`, `scripts/build_web_host.mjs`)**
   - Do `web-host/lobby/` files match `jewelglass-arcade/assets/game/`?
   - Are `web-host/app-data/catalog.json` URLs and relative asset paths valid when deployed to a root domain or subfolder?

## 4. Recorded Verification Evidence (LOCAL)

All checks below ran locally on Windows (`2026-12-22`); none are CI runs.

| Check | Command | Result |
|---|---|---|
| Workspace SDLC fast + bundle parity | `node .sdlc/scripts/check.mjs` | `4 PASS, 0 FAIL` (`json-valid`, `js-syntax`, `bundle-sync` across 3 bundles incl. `catalog.json`, `secret-hygiene`). |
| Repo SDLC + Flutter checks | `node .sdlc/scripts/check.mjs --flutter` | `5 PASS, 0 FAIL` (`flutter analyze`: `0 issues`; `flutter test`: `15/15` passed). |
| Playwright persistent-canvas spin test | `node verify_spin_perf.mjs` (against `web-host/`) | PASS: `0` console/page errors, `sameDuring: true`, `sameAfter: true`, `sameAfterBet: true`, `same5x5: true`, 3x3 spin settle `691ms`. |
| Android Debug APK + Emulator | `flutter build apk --debug` + `adb install` on `emulator-5556` | Built cleanly (`26.9s`), installed, visually verified lobby screenshots (`lobby_final_top.png`, `lobby_final_grid.png`). |
| Slot RTP 1,000,000-spin simulation | `node jewelglass-arcade/scripts/simulate_slots.mjs` | **NOT_RE-RUN on `e0a90c4`** (math in `engine-v2.js` lines 1-640 was unchanged; last full run passed 9/9 games at `94.60%` to `96.87%` RTP). |
| Signed Android Release AAB | `flutter build appbundle --release` + `jarsigner -verify` | **NOT_TESTED on `e0a90c4`** (pending review and human approval). |
| iOS Xcode Archive & Live AppsFlyer Key | macOS Xcode + live AppsFlyer Dev Key / Apple App ID | **NOT_TESTED** (Windows host; AppsFlyer runs in disabled no-op mode until keys are supplied via `--dart-define`). |

## 5. Prompt to Paste to Claude AI

```text
Perform a read-only independent code, security, and store-compliance review of Jewelglass Arcade at commit e0a90c4.
Read .sdlc/reviews/JGA-02/claude-review-packet.md and .sdlc/review/checklist.md first, then inspect the actual source files and git diff (b762d87..e0a90c4 and key Flutter/WebView files from 5630d2e..e0a90c4).
Report findings strictly with exact file:line citations, severity (High / Medium / Low / Info), concrete reproduction or impact, and a recommended fix.
Write your completed review into .sdlc/reviews/JGA-02/implementation-claude-r1.md using the existing table format and end with a clear verdict: APPROVE, CHANGES_REQUESTED, or BLOCKED.
Do not modify application code during the review.
```
