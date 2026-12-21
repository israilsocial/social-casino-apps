# Spec template additions (STANDARD and FULL specs)

These additions extend `.sdlc/plans/TEMPLATE.md` for `STANDARD` and `FULL` tasks. The shared checklist lives in `.sdlc/review/checklist.md`.

1. **Acceptance examples.** Number them `E1`, `E2`, ... Each states inputs and expected behavior in one or two sentences. Each example has a corresponding test or verification step exercising the real path. Any missing check is stated in the spec results with the reason.
2. **Safety section (required when changing persisted state or storage):** applies to `localStorage` daily locks, reward claims, Free Spins balances, `catalog.json` parsing, or build/sync scripts. Answer before coding:
   - **Idempotency / runs twice:** what happens if a claim, daily reset, or sync runs twice or after a partial first run? (Example: no double-credited daily reward, no overwritten exclusive Free Spins lock.)
   - **Backward compatibility:** how do existing saved states (nulls, missing keys, prior schema values) behave?
   - **Safety fact and its check:** one sentence that must stay true (for example, "Exclusive Free Spins won on one game never carry over to the other 8 games") and the check that fails when it breaks.
3. **Out of scope, Risks, and Verification (local, not CI)** stay as defined in `.sdlc/plans/TEMPLATE.md`.
