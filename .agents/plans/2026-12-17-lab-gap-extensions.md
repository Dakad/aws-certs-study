# lab gap extensions: cli coverage for drills without a lab home

> **Status: pending — schedule each item into a weekend slot inside the 6–7 h/week budget; pick items up as separate dated work orders when reached.**

**Written:** 2026-12-17, as Q4 of [2026-12-17-drill-lab-linking.md](2026-12-17-drill-lab-linking.md) (DONE).
**For:** an LLM session working in this repository, and for the learner.

## Context

The drill→lab mapping is many-to-many and lives in the Drills column of
[`knowledge/labs/README.md`](../../aws-cloudops/knowledge/labs/README.md). Six labs cover all
fifteen drills, but five drills reach their lab only after new `cli/` scripts exist. Q4's rule:
extend an existing lab's `cli/` where the theme fits; never create a new lab directory just to
fill a gap. Each extension below must follow the lab rules in that README: personal lab account
only, cost line updated, `99-teardown.sh` extended to verify by tag, EVIDENCE.md left marked
*not yet run* until the learner runs it.

## Items

| # | Lab | Extension | Drills served | Cost note |
|---|---|---|---|---|
| G1 | 01 | EventBridge rule → SNS + composite alarm script | DR3 | EventBridge rules and SNS at this volume are free-tier friendly; keep under the lab 01 ceiling |
| G2 | 02 | S3 gateway endpoint from a private subnet; CloudFront + OAC + invalidation | DR14, DR15 | Gateway endpoint is free; CloudFront bills per GB — tear down the distribution the same day |
| G3 | 04 | ASG health checks (EC2 vs ELB) and a Terminating:Wait lifecycle hook | DR7, DR8 | The ALB is the dominant cost; it is the first thing teardown deletes |
| G4 | 05 | GuardDuty sample-findings script | DR12 | GuardDuty carries a 30-day trial; disable and verify deletion after the run |
| G5 | 06 | SSM State Manager / Session Manager / Automation runbook script — or keep DR6 lab-less | DR6 | Learner's call: G5 only if DR6 keeps needing live practice; SSM Session Manager costs nothing |

## When picked up

1. Write the `cli/NN-*.sh` script(s) and extend `99-teardown.sh` verification.
2. Update the lab README sequence and cost table; add an EVIDENCE.md row only after a real run.
3. Run the three app gates if any `practice/` or `app/` file changed; validate Markdown links.
4. Record execution in PROGRESS.md only as evidenced lab rows, never as plan claims.