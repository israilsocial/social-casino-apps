# <task-id>: <title> (specification rev <n>)

Status: <DRAFT | sent to reviewer | approved | implementing | BLOCKED | done>. Routing: <LIGHT | STANDARD | FULL> and why.

## Goal
One or two sentences: the outcome and who benefits.

## Scope
- Allowed changes: <exact paths under luxury-online-app/ or workspace root>.
- Not touched: <paths, systems, anything outside the task>.

## Acceptance criteria
Numbered, each testable and tied to evidence (a test name, a command, a screenshot, or a recorded output).
1. E1: <criterion> | evidence: <how it is shown>

## Store compliance and security impact
- Store compliance: does this affect 18+ age gating, virtual-credits-only disclosures, RNG/RTP (`94%` to `97%`), or reward/ad behavior? Say "none" if untouched.
- WebView and network: any change to `GameLocation` origin allowlist, `JavaScriptChannel` (`JGHaptics`), or external URLs? Say "none" if untouched.
- Bundle sync: which files must stay synced across `assets/game/`, `build/luxury-online/`, and `build/webflow-upload/`?
- Secrets and signing: anything touching `android/key.properties`, keystores, or build IDs? Say "none" if untouched.

## Verification plan
- Deterministic checks to run (`node --check`, `flutter analyze`, `flutter test`, `scripts/simulate_slots.mjs`, SHA-256 bundle sync).
- Visual or interactive checks (Playwright screenshots at portrait/landscape/desktop, or Android emulator verification).
- Clearly distinguish local verification from store/CI verification.

## Risks and limits
Known risks, size or performance limits, and the stop conditions that make the task BLOCKED.

## Review plan
Spec review (max 3 rounds when required), implementation review (Codex / fresh reviewer), and human approver.

## Approvals needed
Anything that needs the human before it happens (push, merge, dependency change, signing/release build, paid API, external deploy, or revert).

## Rollback
How to undo the change cleanly.

## Review log and results
Append rounds, dispositions, verification evidence, and final status here (or link review records in `.sdlc/reviews/<task-id>/`).
