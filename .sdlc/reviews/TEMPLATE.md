# Review record: <task-id> <kind: spec | implementation> round <n>

Copy to `.sdlc/reviews/<task-id>/<kind>-r<round>.md`. Redact secrets; do not paste raw transcripts. `source: manual` records are advisory and are not CI results.

| Field | Value |
|---|---|
| Task id | <e.g. JGA-01> |
| Kind and round | <spec or implementation>, round <n> of max 3 |
| Spec revision | <rev n> and spec SHA-256 |
| Base state | <commit hash or pre-edit file SHA-256> |
| Reviewed state | <commit hash or post-edit file SHA-256> |
| Exact diff reviewed | <diff command or file manifest SHA-256> |
| Reviewer | <Codex or fresh reviewer> |
| Model and settings | <actual model identifier, reasoning effort, CLI/tool version> |
| Mode | <read-only, fresh session> |
| Source | <manual or automated> |
| Timestamp (UTC) | <ISO-8601 UTC time> |
| Verdict | <APPROVE or CHANGES_REQUESTED or BLOCKED> |

## Findings
| # | Severity | Finding (with path and line) | Disposition (accepted, rejected with reason, deferred with owner) |
|---|---|---|---|
| 1 | | | |

## Verification results
What actually ran, with results: commands, test counts, checks. Mark each as LOCAL or CI. Anything not run is listed as NOT_TESTED with the reason.

## Notes
Limits of the review, anything the reviewer could not check, and what a changed diff would require (new review).
