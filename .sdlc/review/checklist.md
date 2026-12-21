# What "done" means here

Shared by the author and every reviewer. Check each item the change touches; skip the rest and state which items were skipped. Does not replace `AGENTS.md` or `STORE_COMPLIANCE_CHECKLIST.md`.

## Acceptance criteria
- Every acceptance criterion in the spec has recorded evidence: a test, deterministic check, or rendered screenshot that exercises the real path.
- Nothing the spec promises is silently skipped or half done; nothing outside the spec's allowed paths changed.
- A bug fix has a failing reproducer before the fix and a passing check after, or a stated reason why not.
- Tests were not weakened, deleted, or skipped to get a pass.

## Store compliance and RNG/RTP integrity
- Virtual-credits-only disclosures and 18+ age verification remain intact.
- Slot math changes keep genuine RNG with verified RTP in the `94%` to `97%` target band (`node scripts/simulate_slots.mjs`, 1,000,000 paid spins per game).
- No deceptive external ad redirects or live third-party casino brand names are introduced into store builds.
- Branding remains unique to Jewelglass Arcade (`com.jewelglass.arcade`).

## Bundle sync and offline-first safety
- Edited web assets in `luxury-online-app/assets/game/` are synced with matching SHA-256 hashes to `luxury-online-app/build/luxury-online/` and `luxury-online-app/build/webflow-upload/`.
- Localhost-only dev URL flags (`?reset-daily=1`, `?reset-welcome=1`) stay strictly gated to `127.0.0.1` / `localhost`.
- Offline bundled playback works without network access.

## Flutter, WebView, and secrets
- `GameLocation` origin allowlist and path-traversal guards stay enforced (`flutter test` passes).
- Only allowlisted JS channels (`JGHaptics`) are exposed to WebView.
- Secrets (`android/key.properties`, keystores, credentials) never appear in logs, outputs, screenshots, or source control.

## Tests and visual verification
- Record the exact commands run and their results; separate local results from CI/store results.
- Visual or layout changes are verified with actual rendered screenshots inspected directly (not assumed from code alone).
- Interactive flows (buttons, pop-ups, storage persistence) are verified by interaction, not screenshots alone.

## Process
- The same diff or file hashes were reviewed; a changed diff requires a new review; the author never approves.
- Every review finding has a recorded disposition (accepted, rejected with reason, or deferred with owner).
- No push, merge, dependency change, signing change, paid API use, or external deploy happened without explicit human approval.

## Maintainability principles
- **DRY:** one definition of each rule, list, or reward configuration.
- **KISS:** the simplest mechanism that meets the criterion; no unrequested layers or options.
- **SOLID:** single responsibility, narrow interfaces, explicit inputs instead of hidden global coupling.
- **Readability over cleverness:** clear names, clear failure messages, comments explaining why rather than what.
- **Observability:** checks and failures report exact diagnostic state; never treat an unavailable or skipped check as a pass.

## Minimality
- No features, options, or refactoring outside the approved request; no dead code or leftover debug hooks.
