# drill ↔ lab linking: many-to-many navigation

> **Status: DONE — executed 2026-12-17.** Q1–Q4 approved by the learner ("yes, go ahead and do it") and recorded: many-to-many mapping with the Drills column in `knowledge/labs/README.md` as source of truth (Q2), back-link lines in all fifteen drill bodies (Q2), no app rendering (Q3), gaps scheduled as cli extensions in [2026-12-17-lab-gap-extensions.md](2026-12-17-lab-gap-extensions.md) (Q4). Roadmap Labs column added the same day. Do not reopen; amend via a new dated plan.

**Written:** 2026-12-17, planning session with an LLM.
**For:** an LLM session working in this repository, and for the learner.

## 0. Context

Two content layers exist and neither points at the other:

- **Drills** (`aws-cloudops/practice/drills/domain-{1..5}.md`, DR1–DR15): the recall surface rendered by the app — timed, task-scoped, self-checked (Find table, good answer, rehearsal log in browser storage).
- **Labs** (`aws-cloudops/knowledge/labs/0{1..6}-*/`): the inquiry surface — six labs, each with a README (objective, safety/cost table, sequence), numbered `cli/*.sh` scripts ending in `99-teardown.sh`, `tofu/` where it applies, and an `EVIDENCE.md` template.

The learner wants to move drill → lab → drill while working, without forcing a one-to-one relationship between the two layers.

## 1. The real difference between a drill and a lab

| | Drill | Lab |
|---|---|---|
| Scope | one exam task statement (DRn ↔ Task X.Y) | one capability/theme, crossing domains |
| Purpose | retrieval practice: recall where signals live and which command/API matches a Console action | inquiry: produce durable evidence about how AWS actually behaves |
| Artifact | the learner's rehearsal log / PROGRESS.md | EVIDENCE.md + knowledge-graph links; `cli/*.sh` as the reproducible procedure |
| Timing | timed (30–45 min budget line) | untimed; bounded by cost ceiling and teardown verification |
| Mutation | incidental practice | the point, bounded by the safety/cost table |
| Home | app-rendered recall surface | repo-rendered procedure; single source of truth for exact commands |

Cardinality follows from this: labs are themes, drills are tasks, so the natural relationship is many-to-many. A one-to-one rule would either fragment labs into thin shells that duplicate cost/safety tables, or stuff unrelated tasks into one lab.

## 2. Design decisions to evaluate (learner evaluates)

| # | Question | Recommendation | Alternatives considered |
|---|---|---|---|
| Q1 | Cardinality | Many-to-many, stated explicitly as lists; no structural constraint | 1:1 (rejected: fragments labs); "lab per domain" (rejected: labs already cross domains) |
| Q2 | Where the mapping lives | Single source of truth: a "Drills" column in the `knowledge/labs/README.md` table (one row per lab). Back-link line `**Labs:** …` inside each drill body for in-repo navigation | Separate mapping file (rejected: second source of truth); hardcoded map in the app (rejected: content would drift) |
| Q3 | App rendering of the link | Not now. The drill parser ignores unknown body lines, so a back-link line is app-inert; Pages-served app cannot link to repo Markdown anyway | New app page/route rendering labs (rejected: re-renders files that already live fine as Markdown) |
| Q4 | Drills with no lab home | Extend an existing lab's `cli/` where the theme fits; otherwise label the drill explicitly lab-less. Never create a new lab directory just to fill a gap | New lab per gap (rejected: duplicates safety/cost tables and inflates the layer) |

## 3. Proposed initial mapping (evaluate with Q1/Q4)

| Lab | Drills | Gap to close (candidate cli extension) |
|---|---|---|
| 01 — disposable instance, alarm, SNS, OpenTofu loop | DR1, DR2, DR3 | EventBridge rule + composite alarm script (DR3) |
| 02 — network reachability, ALB health, Flow Logs | DR13, DR14, DR15 | S3 gateway endpoint (DR14), CloudFront + OAC (DR15) |
| 03 — IAM policy evaluation / AccessDenied trace | DR10 | none (reasoning-only lab) |
| 04 — recovery design and verified restore | DR7, DR8, DR9 | ASG health checks + Terminating:Wait hook (DR7, DR8) |
| 05 — encryption, secrets, audit, compliance | DR10, DR11, DR12 | GuardDuty sample-findings script (DR12) |
| 06 — IaC plan, state, drift | DR4, DR5, DR6 | SSM State Manager / Automation script (DR6), or keep DR6 lab-less |

DR10 deliberately spans two labs (03 for the AccessDenied reasoning, 05 for KMS mechanics): that is the many-to-many model working, not an error.

## 4. Work items (on approval)

1. Add the approved mapping as a "Drills" column in the `knowledge/labs/README.md` table.
2. Add a `**Labs:** …` back-link line under each `## DRn` heading in the five `practice/drills/domain-N.md` files.
3. Run the three gates (`app:parse`, `app:lint`, `app:build`) and confirm nothing regressed.
4. Schedule any Q4 gap extensions as separate dated work orders inside the 6–7 h/week budget, not inside this one.
5. Flip this banner to DONE with a run report when the mapping is approved and recorded.

## 5. Open questions

- Q1–Q4 above: approve, amend, or reject.
- Q5 (later): should the app's drill card ever surface a lab pointer? Needs a rendering decision first (Q3); deferred.