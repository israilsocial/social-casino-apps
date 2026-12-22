# .sdlc: lightweight SDLC framework (Jewelglass Arcade)

Manual, evidence-based workflow for planning, implementation, independent review (Claude AI / Codex / fresh reviewer), and human approval for `jewelglass-arcade` (`com.jewelglass.arcade`). Agent operating rules live in `AGENTS.md`, not here.

## Files

| Path | Purpose |
|---|---|
| `PROGRESS.md` | Current state, verified builds, next actions, blockers. Read at session start, update at session end. Target 1,500 tokens or less (~60 lines). |
| `DECISIONS.md` | Pointers to governing docs and standing restrictions. No duplicated policy text. |
| `guards.json` | Risk-tier path rules, bundle-sync expectations, and deterministic local verification checks for Flutter + WebView. |
| `capabilities.json` | Capability evidence per CLI invocation fingerprint. Empty by default; all reviewers stay on manual fallback until reviewed canary evidence exists. |
| `plans/TEMPLATE.md` | Copy to `plans/<task-id>.md` for a spec or plan. |
| `review/checklist.md` | Shared definition of "done" used by the author and every reviewer. |
| `review/spec-template.md` | Additional requirements for STANDARD and FULL specs (numbered examples `E1..En` and state-write safety). |
| `reviews/TEMPLATE.md` | Copy to `reviews/<task-id>/<kind>-r<round>.md` for each review record. |
| `scripts/check.mjs` | Local deterministic check runner (`node .sdlc/scripts/check.mjs [--flutter] [--rtp] [--all]`). |
| `evidence/` | Local verification evidence (screenshots, RTP logs, Playwright outputs, hash parity checks). Untracked/local only. |

## Manual workflow

1. Draft a spec from `plans/TEMPLATE.md` for nontrivial or risky changes (`STANDARD` / `FULL`); human approves scope before implementation.
2. Independent spec review (max 3 rounds) when requested or for `HIGH`-risk changes. Resolve findings; escalate disagreements to the human.
3. Implement with focused edits, keep `assets/game/`, `build/jewelglass-arcade/`, `build/webflow-upload/`, and `web-host/` in sync, and run the smallest meaningful deterministic checks (syntax, Flutter analyze/test, Playwright visual check, RTP simulation when math changes).
4. Record independent review from `reviews/TEMPLATE.md` when required. A changed diff invalidates prior approvals; the author never approves.
5. Human approves commits, pushes, releases, store uploads, and production/signing changes.

## Approvals reserved to the human

- Git push, merge, or reverting committed/staged changes.
- Dependency additions/upgrades (`pubspec.yaml`, `package.json`).
- Signing keystore changes, package ID changes, store publishing, or production hosting deploys.
- Paid API usage or external network integrations (e.g., AppsFlyer live keys, remote redirects).
- Any scope change outside an approved spec.

Local verification is not CI verification; always record the exact commands and results that actually ran.
