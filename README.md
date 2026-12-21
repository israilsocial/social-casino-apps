# social-casino-app

Repository for standalone simulated social casino apps.

## Apps

| Subfolder | App Name | Package / Bundle ID | Stack |
|---|---|---|---|
| `jewelglass-arcade/` | Jewelglass Arcade | `com.jewelglass.arcade` | Flutter + bundled HTML5/Canvas WebView (9 original slot games) |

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
