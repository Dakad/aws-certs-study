# Run report — drill ↔ lab linking (2026-12-17)

> **Status: DONE.** Final artifact of [2026-12-17-drill-lab-linking.md](2026-12-17-drill-lab-linking.md) (DONE). Learner approval for Q1–Q4: "yes, go ahead and do it", 2026-12-17.

## What was executed

| Plan item | Result |
|---|---|
| §4.1 mapping source of truth | Drills column added to the `knowledge/labs/README.md` table: 01→DR1-3, 02→DR13-15, 03→DR10, 04→DR7-9, 05→DR10-12, 06→DR4-6 (DR10 spans 03+05) |
| §4.2 back-link lines | `**Labs:** …` line under all fifteen `## DRn` headings in `practice/drills/domain-{1..5}.md` (commit `2dc2258`) |
| §4.3 gates | `app:parse`, `app:lint`, `app:build` green before commits `a24e91c` and `2dc2258` |
| §4.4 gap extensions | Scheduled in [2026-12-17-lab-gap-extensions.md](2026-12-17-lab-gap-extensions.md) (pending): G1 lab 01 EventBridge/composite, G2 lab 02 S3 endpoint + CloudFront, G3 lab 04 ASG hooks, G4 lab 05 GuardDuty, G5 lab 06 SSM (learner's call) |
| §4.5 banner + report | Linking plan banner flipped to DONE; this file is the report |
| Timeline scheduling | `ROADMAP.md` weekly table gained a Labs column (wk1 Lab 01, wk2 Labs 06+04, wk3 Labs 03+05, wk4 Lab 02); Practice content plan notes the mapping source |

## Decisions as executed

- Q1 many-to-many: accepted as recommended.
- Q2 mapping home: Drills column in the labs README; back-link lines in drill bodies; no app rendering.
- Q3 app rendering: deferred (Q5 open).
- Q4 gaps: cli extensions to existing labs only; no new lab directories.

## Open

- Q5 (app surfacing lab pointers) deferred until a rendering decision exists.
- G1–G5 unstarted; each is a weekend-slot work order when its domain week arrives.