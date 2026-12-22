# Decisions (pointers only)

Do not copy policy text here; link it so there is one source of truth.

| Topic | Where |
|---|---|
| Agent operating rules (communication, evidence, queue, safeguards) | `AGENTS.md` |
| Google Play and App Store compliance checklist (legacy Set A reference) | `STORE_COMPLIANCE_CHECKLIST.md` |
| Jewelglass Arcade store-submission checklist and reviewer notes | `docs/JEWELGLASS_STORE_SUBMISSION.md` |
| Task prompt template | `TASK_PROMPT_TEMPLATE.md` |
| Unified game catalog and disabled-by-default A/B rewards config | `jewelglass-arcade/catalog.json` |
| Flutter WebView origin allowlist and path validation | `jewelglass-arcade/lib/game_location.dart`, `jewelglass-arcade/test/game_location_test.dart` |
| Slot RTP verification harness (1,000,000 spins/game) | `jewelglass-arcade/scripts/simulate_slots.mjs` |
| Risk rules and required local checks | `.sdlc/guards.json` |
| Definition of done and maintainability principles | `.sdlc/review/checklist.md` |

## Standing restrictions

- Local workspace only: no pushes, merges, store uploads, or production deployments without explicit human approval.
- Store compliance: simulated social casino for adults (18+), virtual credits only with no cash value, genuine RNG (`94%` to `97%` RTP), no deceptive ad redirects inside store builds.
- Standalone offline-first architecture: bundled `assets/game/` is the default; keep `build/jewelglass-arcade/`, `build/webflow-upload/`, and `web-host/` synced with `assets/game/`.
- Secrets protection: never print or commit `jewelglass-arcade/android/key.properties` or keystore credentials.
- Branding: use Jewelglass Arcade (`com.jewelglass.arcade`) only; never reuse live casino brand names or third-party assets.
