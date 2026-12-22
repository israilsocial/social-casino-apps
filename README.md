# social-casino-app

Repository for standalone simulated social casino apps.

## Structure

| Path | Purpose |
|---|---|
| `web-host/` | **Live web hosting upload folder** (`app-data/catalog.json`, `index.html`, `_headers`, `lobby/`, and `games/<slug>/` for all 14 games). Upload only this folder's contents to your web host. |
| `jewelglass-arcade/` | **Flutter mobile app** (`com.jewelglass.arcade`, Android & iOS) with offline bundled fallback and `jewelglass-arcade/catalog.json` (`entryUrl`). |
| `docs/` | Store submission checklist & reviewer notes (`JEWELGLASS_STORE_SUBMISSION.md`). |
| `.sdlc/` | Lightweight SDLC workflow, risk guards, and `scripts/check.mjs`. |

## Rebuild `web-host/` after editing games

```powershell
node jewelglass-arcade/scripts/build_web_host.mjs
```

## Quick start (`jewelglass-arcade/`)

```powershell
cd jewelglass-arcade
flutter pub get
flutter analyze
flutter test
```

## Local SDLC checks

```powershell
node .sdlc/scripts/check.mjs
node .sdlc/scripts/check.mjs --flutter
node .sdlc/scripts/check.mjs --all
```

## Signing & release builds

Upload signing credentials (`jewelglass-arcade/android/key.properties` and upload keystores) are intentionally gitignored and must never be committed. Create `jewelglass-arcade/android/key.properties` locally before running `flutter build appbundle --release`.

## Docs

- [AGENTS.md](AGENTS.md)
- [docs/JEWELGLASS_STORE_SUBMISSION.md](docs/JEWELGLASS_STORE_SUBMISSION.md)
- [.sdlc/README.md](.sdlc/README.md)
