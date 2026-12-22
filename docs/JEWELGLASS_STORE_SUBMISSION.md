# Jewelglass Arcade: Store Submission Checklist & Review Notes

App: **Jewelglass Arcade** (`jewelglass-arcade-app`)
Package / Bundle ID: `com.jewelglass.arcade`
Version: `1.0.0+1` (`pubspec.yaml:4`)
Last verified: 2026-12-18 (local builds and checks; not yet submitted to any store)

---

## 1. Technical Readiness Checklist (Verified in Code)

### Android (`jewelglass-arcade-app/android/`)
- [x] **Unique application ID & namespace:** `com.jewelglass.arcade` (`android/app/build.gradle.kts:22,36`).
- [x] **Target API level 36:** `targetSdk = 36` (`android/app/build.gradle.kts:38`).
- [x] **Minimal permissions:** The app's own manifest declares only `android.permission.INTERNET` (`android/app/src/main/AndroidManifest.xml:2`). No `CAMERA`, `LOCATION`, or `MICROPHONE`.
- [ ] **Advertising ID permission:** `appsflyer_sdk` adds `com.google.android.gms.permission.AD_ID` to the merged manifest of every build, even with no AppsFlyer key. Either answer **Yes** to the Play Console advertising ID declaration, or remove the permission before release.
- [x] **Cleartext traffic disabled:** `android:usesCleartextTraffic="false"` (`android/app/src/main/AndroidManifest.xml:3`).
- [x] **Portrait & landscape supported:** `android:screenOrientation="fullSensor"` (`android/app/src/main/AndroidManifest.xml:11`) and Flutter orientation allowlist (`lib/main.dart:18-22`).
- [x] **Signed release AAB built & verified:** `jewelglass-arcade-app/build/app/outputs/bundle/release/app-release.aab` (`42.2 MB`, `jarsigner -verify` passed `jar verified.`).

### iOS (`jewelglass-arcade-app/ios/`)
- [x] **Display & bundle name:** `Jewelglass Arcade` (`ios/Runner/Info.plist:10,18`).
- [x] **Export compliance flag:** `ITSAppUsesNonExemptEncryption = false` (`ios/Runner/Info.plist:27-28`).
- [x] **Orientations configured:** Portrait + Landscape Left/Right (`ios/Runner/Info.plist:58-63`).
- [ ] **macOS / Xcode archive & physical iOS device test:** Not run on this Windows machine (requires macOS + Xcode + Apple Developer signing profile).

### App Security, Privacy & Store Policy
- [x] **Optional build-time AppsFlyer attribution (`appsflyer_sdk`):** Configured exclusively via `--dart-define=APPSFLYER_DEV_KEY=...` and `--dart-define=APPSFLYER_IOS_APP_ID=...` (`lib/appsflyer_service.dart`); disabled no-op when empty, zero hardcoded keys in Git, `showDebug: kDebugMode`, iOS ATT string declared in `ios/Runner/Info.plist`. No Firebase, Facebook SDK, or Sentry shipped (`pubspec.yaml:9-16`).
- [x] **WebView permissions auto-denied:** `onPermissionRequest: (request) => unawaited(request.deny())` (`lib/main.dart:106`).
- [x] **Strict origin allowlist & path-traversal guard:** Enforced by `lib/game_location.dart` and verified by `flutter test` (`11/11` passed).
- [x] **Offline bundled default & ads disabled:** `entryUrl: null` and `rewarded_ad_enabled: false` (`catalog.json:2,5`).
- [x] **18+ age gate & virtual-credits-only disclosures:** Verified on launch (`emulator-launch.png`) and footer across all views.
- [x] **Genuine RNG & RTP in target band:** `node scripts/simulate_slots.mjs` passed 9/9 games at 1,000,000 paid spins/game (`94.60%` to `96.87%` RTP).
- [x] **Clean branding (0 legacy references):** `0` hits for `mirage` across `lib/`, `assets/game/*.js`, `index.html`, and `catalog.json`; 144/144 unique symbol assets and 9/9 unique covers.

### Human / Store Console Actions Remaining Before Publish
- [ ] **Privacy Policy URL:** Host a live public Privacy Policy page and enter its URL in Play Console and App Store Connect (and link it inside the app if switching from the bundled policy view).
- [x] **Store graphics:** Generated and visually verified in `jewelglass-arcade-app/store-assets/` (`icon-512x512.png`, `feature-graphic-1024x500.png`, 4x `1080x1920` portrait phone screenshots, and 1x `1920x1080` landscape screenshot).
- [ ] **Google Play App Signing:** Enroll the upload key when creating the app in Play Console; keep `android/key.properties` and the upload keystore backed up securely outside source control.
- [ ] **IARC & Apple Age Rating questionnaires:** Complete honestly (see exact answers below).
- [ ] **Physical device smoke test:** Test the release build on a physical Android device (and physical iOS device once archived on macOS).

---

## 2. Google Play Console Submission Packet

### App Metadata
- **App name:** Jewelglass Arcade
- **Category:** Casino (Simulated Gambling / Social Casino)
- **Target audience:** 18+ only (NOT enrolled in Designed for Families)
- **Pricing:** Free, no in-app purchases, no real-money wagering

### Short Description (<= 80 chars)
> 9 original simulated slot games with virtual credits only. 18+ entertainment.

### Full Description Template
> Welcome to Jewelglass Arcade, a standalone social casino collection featuring 9 original slot games with distinct grid layouts, cascading wins, dynamic multipliers (2x to 5x), and daily virtual rewards.
>
> Features:
> - 9 unique games: Prism Stacks, Copper Columns, Ember Crossing, Fourfold Garden, Bramble Mosaic, Aerie Trail, Dynamo Hall, Storm Loom, and Moonwood Patrol
> - Welcome Spin Wheel, Daily Gold Chest, Daily Login Bonus, Daily Free Spins, and Daily Gem Scratch Card
> - Smooth portrait and landscape play with responsive side controls, Turbo Spin, and tactile haptic feedback
> - Guest-only offline play with no account registration required
>
> Important Notice (18+):
> Jewelglass Arcade is a simulated casino intended for an adult audience (18+) for entertainment purposes only. All coins, credits, and rewards are strictly virtual and have no real-world monetary value. Gameplay does not offer real-money gambling or any opportunity to win real money or physical prizes. Practice or success at social casino gaming does not imply future success at real-money gambling.

### IARC / Content Rating & Data Safety Guidance
- **Simulated Gambling:** Yes (simulated slot machines using virtual credits with no cash value).
- **Real-Money Gambling / Prizes:** No.
- **Ads:** No third-party ad networks or gambling ads (`rewarded_ad_enabled: false`).
- **Data Safety:**
  - **Offline/no-key build (`APPSFLYER_DEV_KEY` unset):** No user data collected or shared (no account login, AppsFlyer not started, no server transmission).
  - **Attribution build (`APPSFLYER_DEV_KEY` set):** Data is collected and shared with AppsFlyer. Declare at least device or other IDs and app interactions (`welcome_wheel_completed`, `game_opened`). Check the full list against AppsFlyer's current Data Safety guidance.

### Google Play Reviewer Notes (Copy-Paste)
> App Overview:
> Jewelglass Arcade (com.jewelglass.arcade) is an offline, guest-only simulated social casino for adult audiences (18+). No login or account creation is required. All credits, free spins, and daily rewards are strictly virtual with no cash value, no real-money wagering, no in-app purchases, and no cash-out or real prizes.
>
> How to Test:
> 1. Launch the app and complete the on-device 18+ Date of Birth age verification gate (e.g., enter 01/01/1990 and tap "Verify age"). The date is verified locally on-device and never transmitted.
> 2. Spin the Welcome Reward wheel (or tap "Skip") to enter the lobby.
> 3. Optionally claim the once-a-day Daily Gold Chest and Daily Login virtual credit pop-ups.
> 4. Tap any of the 9 games (e.g., Prism Stacks) to play in portrait or landscape orientation. Tap "Reset Balance" at any time to replenish virtual credits if needed.
>
> Technical Notes:
> - The app runs fully offline from bundled assets (`catalog.json` has `entryUrl: null` and `rewarded_ad_enabled: false`).
> - The app shows no third-party ads.
> - [Use ONE of the two lines below. Delete the other line and this one.]
> - AppsFlyer OFF (`APPSFLYER_DEV_KEY` unset): The AppsFlyer install attribution SDK is included but is not started in this release, so it sends no data.
> - AppsFlyer ON (`APPSFLYER_DEV_KEY` set): The AppsFlyer SDK is included and active. It measures install attribution and receives device or install identifiers and app events. It does not receive the date of birth or virtual balance.

---

## 3. Apple App Store Connect Submission Packet

- **Bundle ID:** `com.jewelglass.arcade`
- **Age Rating:** Mark **Frequent/Intense Simulated Gambling** (17+ / 18+ per regional tier).
- **Export Compliance:** `ITSAppUsesNonExemptEncryption` is set to `false` in `Info.plist`.
- **App Privacy (Nutrition Labels):** Depends on the release. `appsflyer_sdk` is included in every build (`pubspec.yaml:15`). The age gate and virtual balance stay on the device in both cases.
  - **AppsFlyer off (`APPSFLYER_DEV_KEY` unset):** **Data Not Collected**. The SDK is not started (`lib/appsflyer_service.dart`).
  - **AppsFlyer on (`APPSFLYER_DEV_KEY` set):** Do not select Data Not Collected. Declare at least Device ID and Product Interaction, and say whether they are used for tracking. Check the full list against AppsFlyer's current App Privacy guidance.
  - [ ] **App Tracking Transparency:** `Info.plist` has the usage text, but no code in `lib/` shows the permission prompt. Add the prompt before an AppsFlyer release that tracks users on iOS.
- **Guideline 5.3 (Gaming & Gambling) & 4.2 (Minimum Functionality) Notes:**
  - All 9 games are original, self-contained HTML5 Canvas + Web Audio slot engines bundled locally with native Flutter shell integration (native haptics bridge `JGHaptics`, native orientation handling, native lifecycle audio pause/resume, offline-first asset bundle).
  - No remote executable code is downloaded; no real-money links or external gambling promotions exist anywhere in the app.

### App Store Reviewer Notes (Copy-Paste)
> Jewelglass Arcade is an offline, guest-only simulated social casino for adult audiences (18+) with 9 original slot games. No login or account is required. All credits and rewards are strictly virtual with no monetary value, no in-app purchases, and no real-money gambling or prizes.
>
> Test Steps:
> 1. On the 18+ Age Verification screen, enter any adult date of birth (e.g., 1990-01-01) and tap "Verify age". Verification runs strictly on-device.
> 2. Spin the Welcome Reward wheel or tap "Skip" to reach the 9-game lobby.
> 3. Open any game and test portrait and landscape orientations. Native haptics (`JGHaptics`) and Web Audio SFX trigger on reel stops and wins.
