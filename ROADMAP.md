# AWS CloudOps Engineer Associate roadmap

**Exam target:** AWS Certified CloudOps Engineer – Associate (SOA-C03), **Friday 2027-02-12**, Pearson VUE test centre, booked with the 50% SAA discount voucher (D20).  
**Study window:** Thu 2026-12-17 → Fri 2027-02-12, about 6–7 h/week, with the PTO block Thu 2026-12-24 → Mon 2027-01-04 as the largest study period.  
**AWS access:** labs run only in the learner's personal account (profile `personal-cloudops-lab`, region `eu-north-1`, D7/D16). Never create an AWS Organization or Control Tower landing zone there.

This file holds the exam plan: scope, schedule, constraints, and intended evidence. Record completed work, learner strengths, corrections, and current status in [PROGRESS.md](PROGRESS.md); use the [domain task guides](aws-cloudops/domains/README.md) for structured practice and the original domain notes for learner-specific study records. The full decision record and content plan is [.agents/plans/2026-12-17-restart.md](.agents/plans/2026-12-17-restart.md).

## Exam facts

Verified against the [AWS certification page](https://aws.amazon.com/certification/certified-cloudops-engineer-associate/) on 2026-12-17: 65 questions (multiple choice or multiple response), 130 minutes, 150 USD before the voucher, pass mark 720 on a scaled score of 100–1,000, compensatory scoring. **No hands-on labs:** the exam format lists only multiple-choice and multiple-response questions; AWS removed lab questions from this exam line with the 2023 SOA-C02/SOA-C03 transition. 15 of the 65 questions are unscored, so one strange question is not worth worrying about. Pacing: 2 minutes per question.

## Exam coverage

Weights below are from the AWS SOA-C03 exam guide (v1.1, local copy in `assets/docs/`). All five domains receive planned study time.

| Exam domain | Weight | Planned coverage |
|---|---:|---|
| [1. Monitoring, Logging, Analysis, Remediation, and Performance Optimization](aws-cloudops/domains/01-monitoring-logging-analysis-remediation-performance-optimization/README.md) | 22% | Metrics, alarms (M-of-N, missing data, composite), logs and metric filters, EventBridge, Config remediation, performance tuning. |
| [2. Reliability and Business Continuity](aws-cloudops/domains/02-reliability-business-continuity/README.md) | 22% | Auto Scaling, ELB, RDS/Aurora HA, backup and restore, RTO/RPO, DR strategies. |
| [3. Deployment, Provisioning, and Automation](aws-cloudops/domains/03-deployment-provisioning-automation/README.md) | 22% | CloudFormation authoring, Systems Manager, Image Builder, ECS deployment controllers, event-driven automation. |
| [4. Security and Compliance](aws-cloudops/domains/04-security-compliance/README.md) | 16% | IAM, KMS, Secrets Manager, Config, GuardDuty/Security Hub/Inspector, SCPs at concept level. |
| [5. Networking and Content Delivery](aws-cloudops/domains/05-networking-content-delivery/README.md) | 18% | VPC routing, endpoints, Route 53, CloudFront, WAF, Flow Logs troubleshooting. |

## Study timeline (weeks start on Monday)

Method (D13): question-first. Weekdays are recall (Daily 10 from the domain sets plus a review of misses); weekends take new material, one drill block, and one timed set (D14). The full week-by-week table, including the PTO-day allocation, is Part 4 of the restart plan; the shape is:

| Week | Dates | Focus | Labs |
|---|---|---|---|
| 0 | Thu Dec 17 – Sun Dec 20 | Repo reset, verified set 1 and domain set 1, app. **Learner:** baseline (official question set, then set 1 timed at 60 min); check the lab account's plan; cost guardrails. | — |
| 1 | Dec 21 – Dec 27 | Domain 1: monitoring and remediation, emphasis on authoring (agent, alarms, metric filters, Logs Insights, EventBridge, Config remediation). Drills DR1–DR3. | Lab 01 |
| 2 | Dec 28 – Jan 3 (PTO) | Domain 3 (Dec 28–29): CloudFormation, SSM, Image Builder, ECS deployment. Domain 2 (Dec 30, Jan 2): ASG, ELB, RDS, AWS Backup, S3 replication. Drills DR4–DR9. **Set 2 timed, Sun Jan 3.** Calibration point 1 (Digital Cloud Training free questions) moves to week 3 if PTO runs short. | Labs 06, 04 |
| 3 | Jan 4 – Jan 10 | Domain 4: governance gaps (KMS, Config, GuardDuty, Security Hub, Inspector, SCPs at concept level). Drills DR10–DR12 (plus DR11 on Monday). Calibration point 1: DCT free questions, timed. | Labs 03, 05 |
| 4 | Jan 11 – Jan 17 | Domain 5: VPC, endpoints, Route 53, CloudFront, WAF. Drills DR13–DR15. Set 3 timed, aimed at the weakest domains. **Mocks 1 and 2 written and verified this week** (after calibration point 1, Part 5.4). | Lab 02 |
| 5 | Jan 18 – Jan 24 | Daily 10 on the two weakest domains. **Mock exam 1** (65 questions, 130 min, timed), review every miss, repair the weakest domains. | — |
| 6 | Jan 25 – Jan 31 | Daily 10 on remaining misses. **Mock exam 2.** Calibration point 2: Tutorials Dojo sampler. **Go/no-go Sun Jan 31:** both mocks ≥ 75% and the sampler ≥ 70% → keep Feb 12; otherwise reschedule 2–3 weeks later that day. | — |
| 7 | Feb 1 – Feb 7 | Daily 10 on misses only, repair the weakest domain, exam-day prep. No new topics after this weekend. | — |
| 8 | Feb 8 – Feb 14 | Light recall Mon–Wed. **Exam: Fri Feb 12**, Pearson VUE test centre. | — |

Lessons kept from the abandoned 2026 plan: diagnostic first (the week-0 baseline plays that role), slack around lab days (weekends carry overruns), and scheduled question volume — at least ~300 practice questions before the exam, with every miss reviewed (Part 2, item 2).

## Practice content plan

- Verified original sets in `aws-cloudops/practice/tests/`: sets 1–2 (30 questions each), domain sets 1–5 (15–20 questions per domain, written before that domain's week), set 3 (30 questions, week 4, aimed at the weakest domains), and two mock exams in `aws-cloudops/practice/mocks/` (week 4, after calibration). Coverage is tracked in [`aws-cloudops/practice/coverage.md`](aws-cloudops/practice/coverage.md).
- Free calibration sources, in order: the AWS Skill Builder official SOA-C03 practice question set (week-0 baseline), Digital Cloud Training's 20 free questions (week 3), and the Tutorials Dojo 30-question sampler (week 6). Their scores are recorded in PROGRESS.md; their questions are never imported (Part 2, item 3).
- Practical drills DR1–DR19 in `aws-cloudops/practice/drills/`, three per domain originally; DR16–DR19 added 2026-12-19 per [.agents/plans/2026-12-19-lab-drill-gap-filling.md](.agents/plans/2026-12-19-lab-drill-gap-filling.md), written as the timeline reaches each domain (restart plan Part 6).
- Live-AWS labs are scheduled in the Labs column of the weekly table above; the drill→lab mapping is the Drills column of [`knowledge/labs/README.md`](aws-cloudops/knowledge/labs/README.md), and each drill carries its back-link line. Gap coverage for drills whose lab scripts do not exist yet is scheduled in [`.agents/plans/2026-12-17-lab-gap-extensions.md`](.agents/plans/2026-12-17-lab-gap-extensions.md).
- The app's read-only Knowledge center (renders `knowledge/{concepts,services,labs}` in-app; dev-only, tree + search) is **built** (2026-12-17): plan [`.agents/plans/2026-12-17-app-knowledge-center.md`](.agents/plans/2026-12-17-app-knowledge-center.md) (DONE), run report [`.agents/plans/2026-12-17-app-knowledge-center-run-report.md`](.agents/plans/2026-12-17-app-knowledge-center-run-report.md). Dev-only like mocks; excluded from the Pages build. Drill→lab in-app pointers (deferred Q4 of that plan) remain an open follow-up.

## Scheduling constraints

These are calendar facts, not judgement calls:

1. **The exam is booked: Fri 2027-02-12** (D20). Rescheduling or cancelling is free up to 24 hours before, at most twice. The week-6 go/no-go decides whether to keep it.
2. **PTO Thu Dec 24 – Mon Jan 4** is the biggest study block (D19): 8 study days of about 2 h each; Dec 24–25 and Dec 31–Jan 1 are free. Domains 3 and 2 are scheduled inside it because they carry the largest hands-on gaps (Part 3.2).
3. **Time budget is 6–7 h/week, never more** (D4). Weekday slots are 20–30 min recall only; anything needing setup happens at weekends (D14).
4. **Every live-AWS drill needs slack, not just a slot.** Drill days carry teardown verification the same day; the NAT-gateway-class cost traps in Part 6.1 are torn down immediately.
5. **Content precedes its week.** Each domain set and drill file is written and verified before that domain's study week; mocks are written in week 4 only, after calibration point 1 shows whether to harden them.

## Updating the roadmap

Revise planned dates and evidence when access constraints or practice results change. After completing a planned item, record what actually happened in [PROGRESS.md](PROGRESS.md); do not turn plan rows into completion claims. The [official SOA-C03 exam guide](assets/docs/soa-c03-exam-guide.pdf) defines exam scope; check the [AWS-hosted guide](https://docs.aws.amazon.com/aws-certification/latest/sysops-administrator-associate-03/sysops-administrator-associate-03.html) for updates.

## Previous plan (Sep–Oct 2026, abandoned 2026-10-15)

The first plan targeted 2026-10-31 and depended on an employer sandbox account that ended on 2026-10-15; progress stopped 2026-10-05, partway through its Phase 1. What it produced that still holds: the 23/25 mixed-domain diagnostic baseline (2026-10-04), the Domain 4 exit gate (2026-10-04), and the lab evidence rows kept in [PROGRESS.md](PROGRESS.md). Its lessons — diagnostic first, slack around live-AWS phases, scheduled question volume — carry into the timeline above. Its schedule is preserved in the repository history (commit `ef37f96f` and earlier).