// Study schedule data for the v2 home page (resume-study entry point).
//
// This file is the app-side source of truth for the study schedule. Two repo
// documents describe the plan and are compared against the rows below by
// scripts/schedule-sync-check.mjs (mise run app:schedule):
//   - ROADMAP.md "Study timeline" table  → week, dates, focus, labs
//   - .agents/plans/2026-12-17-restart.md Part 4 table → week, weekdays,
//     weekend (the per-week day-type detail)
// When the plan changes: update this file first, then make the repo tables
// match — the sync gate reports any cell that drifted.
//
// Text fields are stored verbatim from the source tables (the gate normalises
// whitespace only), so a gate failure pinpoints the exact cell to fix. `start`
// and `end` are ISO dates used for date math; `domains` and `drills` are
// app-side helpers (which SOA-C03 domains and drill IDs the week touches)
// used for deep links, not compared against the docs.

export const EXAM_DATE = "2027-02-12"; // Fri, Pearson VUE test centre
export const WINDOW_START = "2026-12-17"; // Thu, plan restart; week 0 begins

// One row per week. `dates`, `focus`, `labs` come from ROADMAP.md; `weekdays`
// and `weekend` come from the restart plan's Part 4 table.
export const WEEKS = [
  {
    week: 0,
    start: "2026-12-17",
    end: "2026-12-20",
    dates: "Thu Dec 17 – Sun Dec 20",
    focus:
      "Repo reset, verified set 1 and domain set 1, app. **Learner:** baseline (official question set, then set 1 timed at 60 min); check the lab account's plan; cost guardrails.",
    labs: "—",
    weekdays:
      "LLM: phases 1–3 by Sat Dec 19 (repo reset, set 1 verified, domain set 1), then phases 5–7 if time allows (Part 8). Learner: **book the exam** for Fri 2027-02-12 (D20).",
    weekend:
      "**Check the lab account's plan** and set up the cost guardrails (Part 6.1, learner-approved). **Baseline:** the official SOA question set (untimed, closed book), then **set 1** (verified), timed at 60 min. Log per domain.",
    domains: [],
    drills: null,
  },
  {
    week: 1,
    start: "2026-12-21",
    end: "2026-12-27",
    dates: "Dec 21 – Dec 27",
    focus:
      "Domain 1: monitoring and remediation, emphasis on authoring (agent, alarms, metric filters, Logs Insights, EventBridge, Config remediation). Drills DR1–DR3.",
    labs: "Lab 01",
    weekdays: "Mon–Wed: Daily 10 from domain set 1 and set 1. Thu–Fri (Dec 24–25): PTO, free",
    weekend:
      "**Domain 1, monitoring and remediation** (emphasis on *building*, the 3.2 gap): the CloudWatch agent, alarms (M of N, missing data, composite, EC2 actions), metric filters, Logs Insights, EventBridge rules, Config remediation, performance metrics (EBS gp2/gp3, RDS). **Drills DR1–DR3.** Sat–Sun Dec 26–27 are PTO days, about 2 h each.",
    domains: [1],
    drills: "DR1–DR3",
  },
  {
    week: 2,
    start: "2026-12-28",
    end: "2027-01-03",
    dates: "Dec 28 – Jan 3 (PTO)",
    focus:
      "Domain 3 (Dec 28–29): CloudFormation, SSM, Image Builder, ECS deployment. Domain 2 (Dec 30, Jan 2): ASG, ELB, RDS, AWS Backup, S3 replication. Drills DR4–DR9. **Set 2 timed, Sun Jan 3.** Calibration point 1 (Digital Cloud Training free questions) moves to week 3 if PTO runs short.",
    labs: "Labs 06, 04",
    weekdays:
      "All PTO. Each study day: about 1 h topic + 1 h drills + 20–30 min questions (domain sets 3 and 2). Dec 31–Jan 1 free",
    weekend:
      "**Domain 3, deployment and automation** (Dec 28–29): Systems Manager (Run Command with rate controls, State Manager, Patch Manager plus maintenance windows, Automation runbooks, Session Manager, hybrid activations), CloudFormation (change sets, drift, StackSets, DeletionPolicy and UpdateReplacePolicy, CreationPolicy with cfn-signal, UPDATE_ROLLBACK_FAILED), EC2 Image Builder, ECS deployment controllers and CodeDeploy configs. **Drills DR4–DR6.** **Domain 2, reliability** (Wed Dec 30 and Sat Jan 2): Auto Scaling (health check types, lifecycle hooks, scaling policies), ELB health checks, RDS Multi-AZ instance vs cluster, read replicas, Aurora Global Database, AWS Backup (plans, Organizations policies, Vault Lock), S3 replication (CRR/SRR, RTC), DynamoDB PITR, EBS snapshots and fast snapshot restore, DR strategies. **Drills DR7–DR9.** Sun Jan 3: **set 2**, timed.",
    domains: [3, 2],
    drills: "DR4–DR9",
  },
  {
    week: 3,
    start: "2027-01-04",
    end: "2027-01-10",
    dates: "Jan 4 – Jan 10",
    focus:
      "Domain 4: governance gaps (KMS, Config, GuardDuty, Security Hub, Inspector, SCPs at concept level). Drills DR10–DR12 (plus DR11 on Monday). Calibration point 1: DCT free questions, timed.",
    labs: "Labs 03, 05",
    weekdays:
      "Mon Jan 4 (last PTO day): start Domain 4 with KMS and DR10. Tue–Fri: Daily 10 from domain set 4, weighted towards D1–D3 misses",
    weekend:
      "**Domain 4, security and compliance.** IAM, CloudTrail and secrets are strengths (3.1), so test them in the Daily 10 only. The weekend goes to the **governance gaps**: KMS (key policies, grants, rotation, cross-account use), AWS Config (rules, remediation, aggregators, conformance packs), GuardDuty, Security Hub, Inspector, and SCPs and Control Tower at concept level. Short review: policy evaluation with boundaries and session policies, the managed policies' scope, ACM renewal, Secrets Manager vs Parameter Store, EBS and S3 encryption defaults. **Drills DR11–DR12** (DR10 done on Monday). **Calibration point 1:** the Digital Cloud Training free questions, timed (Part 5.4).",
    domains: [4],
    drills: "DR10–DR12",
  },
  {
    week: 4,
    start: "2027-01-11",
    end: "2027-01-17",
    dates: "Jan 11 – Jan 17",
    focus:
      "Domain 5: VPC, endpoints, Route 53, CloudFront, WAF. Drills DR13–DR15. Set 3 timed, aimed at the weakest domains. **Mocks 1 and 2 written and verified this week** (after calibration point 1, Part 5.4).",
    labs: "Lab 02",
    weekdays: "Daily 10 from domain set 5",
    weekend:
      "**Domain 5, networking:** VPC routing, NAT, security groups vs NACLs (ephemeral ports), Flow Logs, Reachability Analyzer, gateway vs interface endpoints, peering vs Transit Gateway, Route 53 (routing policies, health checks, private zones, Resolver inbound/outbound), CloudFront (OAC, invalidation, cache and origin request policies), WAF (rate-based rules, scope), ALB/NLB error codes. **Drills DR13–DR15.** **Set 3**, timed (aimed at the weakest domains so far).",
    domains: [5],
    drills: "DR13–DR15",
  },
  {
    week: 5,
    start: "2027-01-18",
    end: "2027-01-24",
    dates: "Jan 18 – Jan 24",
    focus:
      "Daily 10 on the two weakest domains. **Mock exam 1** (65 questions, 130 min, timed), review every miss, repair the weakest domains.",
    labs: "—",
    weekdays: "Daily 10 on the two weakest domains",
    weekend:
      "**Mock exam 1** (65 questions, 130 min, timed). Review every miss. Repair the two weakest domains.",
    domains: [],
    drills: null,
  },
  {
    week: 6,
    start: "2027-01-25",
    end: "2027-01-31",
    dates: "Jan 25 – Jan 31",
    focus:
      "Daily 10 on remaining misses. **Mock exam 2.** Calibration point 2: Tutorials Dojo sampler. **Go/no-go Sun Jan 31:** both mocks ≥ 75% and the sampler ≥ 70% → keep Feb 12; otherwise reschedule 2–3 weeks later that day.",
    labs: "—",
    weekdays: "Daily 10 on the remaining misses",
    weekend:
      "**Mock exam 2.** **Calibration point 2:** the Tutorials Dojo sampler, timed, never seen before. **Go/no-go on Sun Jan 31:** both mocks ≥ 75% **and** the sampler ≥ 70% → keep Feb 12. Otherwise reschedule 2–3 weeks later that day (Part 2, item 1).",
    domains: [],
    drills: null,
  },
  {
    week: 7,
    start: "2027-02-01",
    end: "2027-02-07",
    dates: "Feb 1 – Feb 7",
    focus:
      "Daily 10 on misses only, repair the weakest domain, exam-day prep. No new topics after this weekend.",
    labs: "—",
    weekdays: "Daily 10 on misses only",
    weekend:
      "Repair the weakest domain; one second-wave drill if it helps (Part 6.3). **Exam-day prep** (below). No new topics after this weekend.",
    domains: [],
    drills: null,
  },
  {
    week: 8,
    start: "2027-02-08",
    end: "2027-02-14",
    dates: "Feb 8 – Feb 14",
    focus: "Light recall Mon–Wed. **Exam: Fri Feb 12**, Pearson VUE test centre.",
    labs: "—",
    weekdays: "Light recall Mon–Wed, rest on Thu",
    weekend: "**Exam: Fri Feb 12**, Pearson VUE test centre.",
    domains: [],
    drills: null,
  },
];

// Milestone pins for the home-page timeline. `week` references the row above;
// `date` is set only where the plan fixes a calendar day.
export const MILESTONES = [
  { week: 0, label: "Baseline: official SOA-C03 set, then set 1 timed" },
  { week: 2, date: "2027-01-03", label: "Set 2 timed" },
  { week: 3, label: "Calibration point 1: DCT free questions, timed" },
  { week: 4, label: "Set 3 timed; mocks 1–2 written" },
  { week: 5, label: "Mock exam 1" },
  { week: 6, date: "2027-01-31", label: "Mock exam 2; calibration point 2; go/no-go" },
  { week: 8, date: EXAM_DATE, label: "Exam" },
];

// Static exam-format facts (verified against the AWS exam page on 2026-12-17,
// see ROADMAP.md "Exam facts"). Shown on the home page for orientation.
export const EXAM_FACTS = [
  "65 questions: multiple choice or multiple response",
  "130 minutes — pace 2 min per question",
  "Pass mark 720 on a scaled score of 100–1,000",
  "15 of the 65 questions are unscored",
  "No hands-on labs",
];