# lab-drill-gap-filling: fill the coverage.md blanks for D1 performance, D2 replication, D5 Route 53/WAF

> **Status: DONE — executed 2026-12-19.** The batch below is written, mapped, and gate-checked. Future additions follow the wait-for-baseline policy in "Future policy" — do not generate more drills/questions on demand alone.

**Written:** 2026-12-19, after the learner reviewed the current labs/drills and chose to fill the flagged `coverage.md` blanks now (option 3) plus the Domain 2 hands-on drill (option 2), while saving "wait for baseline evidence" as the policy for further additions (option 1).

## Future policy (the saved option-1 decision)

- **No more drills or questions generated on request alone.** Add them only against observed evidence: the week-0 baseline (AWS official set + timed set 1, per `PROGRESS.md`) and Daily 10 / submitted-test misses in the app's miss log and `LEARNING_NOTES.md`.
- The pending G1–G5 `cli/` script extensions in [2026-12-17-lab-gap-extensions.md](2026-12-17-lab-gap-extensions.md) stay scheduled as written; DR16–DR19 have no `cli/` scripts yet and follow the same rule when their weeks arrive (extend an existing lab's `cli/`, never a new lab directory just to fill a gap).
- Time budget unchanged: ~6–7 h/week. These additions do not move the ROADMAP timeline table; the learner slots DR16–DR19 into weekends as they see fit (the restart plan protects Domain 2 drills during PTO — DR17/DR18 belong there).
- **2026-12-19: the learner explicitly confirmed option A** — keep the rule: no new lab directory just to fill a gap; extend an existing lab's `cli/` where the theme fits. Service-coverage gaps (Lambda/serverless, ECS/EKS, DynamoDB/ElastiCache/Aurora depth, cost tooling, hybrid networking) are tracked as question backlog in `coverage.md` and below — not via lab directories.

## What was added (2026-12-19)

| Item | File | Content |
|---|---|---|
| DR16 (Task 1.3) | `aws-cloudops/practice/drills/domain-1.md` | EBS gp3 elastic modification, S3 multipart mechanics, placement-group strategies, TA region check |
| DR17 (Task 2.3) | `aws-cloudops/practice/drills/domain-2.md` | S3 replication end to end: versioning prerequisites, SRR, delete-marker replication, the configuration dependency |
| DR18 (Task 2.2) | `aws-cloudops/practice/drills/domain-2.md` | Forced RDS Multi-AZ failover via `reboot-db-instance --force-failover`; endpoint, events, outage measurement |
| DR19 (Tasks 5.1/5.2) | `aws-cloudops/practice/drills/domain-5.md` | Route 53 routing policies (weighted, latency, optional failover) and a WAF web ACL in front of a protected resource |
| D1 Q19–Q21 | `aws-cloudops/practice/tests/SOA-C03-domain-1.md` | S3 multipart limits (B), placement strategies (B), gp3 elastic performance (A) |
| D2 Q19–Q20 | `aws-cloudops/practice/tests/SOA-C03-domain-2.md` | SRR vs CRR selection (A), replication requirements multi-statement (B) |
| Mapping updates | `coverage.md`, `aws-cloudops/knowledge/labs/README.md`, `ROADMAP.md` | Task 1.3/2.3 rows, Storage service row, set summaries, question→node rows (D1:19 s3, D1:20 ec2, D1:21 ec2, D2:19 s3, D2:20 s3), Drills column for Labs 01/02/04, drills inventory line |

D5 Route 53/WAF needed no new questions — the D5 set already covers Route 53 latency/weighted routing and WAF web ACL scope/rule actions; the gap was hands-on (DR19) and knowledge-node pages (see "Remaining blanks").

## Facts verified 2026-12-19 (docs pages fetched; sources in the answer keys)

- **S3 multipart limits:** parts 5 MiB–5 GiB (last part no minimum), part numbers 1–10,000, max object 48.8 TiB; list-parts returns ≤ 1,000 parts; incomplete multipart parts bill until complete/abort (`qfacts`, `mpuoverview`).
- **S3 replication:** versioning required on both buckets; disabling versioning on the source errors while a replication configuration exists; disabling destination versioning makes replication fail with status FAILED; SRR has no data-transfer charge, CRR does; live replication does not copy pre-existing objects (Batch Replication does); RTC = most objects in seconds, 99.9% within 15 minutes, SLA-backed (`replication`, `replication-requirements`, `replication-time-control`).
- **Placement groups:** cluster excludes burstable types, single AZ, 10 Gbps single-flow with enhanced networking; partition max 7 partitions/AZ, rack isolation, topology visibility; spread max 7 running instances/AZ; no charge (`placement-strategies`).
- **EBS gp3:** baseline 3,000 IOPS / 125 MiB/s included; provision to 80,000 IOPS (500 IOPS/GiB ratio; max needs ≥ 160 GiB) and 2,000 MiB/s (0.25 MiB/s per provisioned IOPS; max needs ≥ 8,000 IOPS and ≥ 16 GiB); Elastic Volumes modifies online without interruption; gp3 does not burst (`general-purpose`).
- **RDS failover:** `aws rds reboot-db-instance --force-failover` forces a Multi-AZ failover (constraint: instance must be Multi-AZ); a reboot causes a momentary outage; `failover-db-cluster` forces Aurora/Multi-AZ DB cluster failover (typically < 35 s) — not used by DR18, which targets the DB-instance shape (`reboot-db-instance`, `failover-db-cluster` CLI reference).
- **WAF pricing:** through 2027-01-31 — web ACL $5/month + rule $1/month + $0.60/M requests; from 2027-02-01 — per-protected-resource $0.01/h (~$7.30/month) + $0.60/M base requests. The exam (2027-02-12) falls after the change; DR19 step 5 makes the learner read both regimes.
- **Route 53 pricing:** standard hosted zone $0.50/month (first 25), not charged if deleted within 12 h of creation; standard queries $0.40/M, latency-based-routing queries $0.60/M, geo $0.70/M; first 50 AWS-endpoint health checks free.
- **Transfer Acceleration:** bucket-level, uses CloudFront edge locations, `s3-accelerate` endpoint, ListBuckets/CreateBucket/DeleteBucket unsupported through it, up to 20 minutes to realize benefit. The docs' supported-region list does **not** include eu-north-1 — DR16 step 6 verifies empirically; treat the list as mutable.

## Remaining blanks (future work, per the wait-for-baseline policy)

- Questions: Managed Prometheus (task 1.1), Transfer Acceleration, EFS/FSx selection (task 1.3), SQS DLQ mechanics, Step Functions, Cost Explorer/Compute Optimizer, ECR/EKS, DAX/RDS Proxy, Global Accelerator, Site-to-Site VPN, Transit Gateway, Shield, Storage Gateway.
- **Named future-work item (logged 2026-12-19): Lambda event-source-mapping question + possible serverless-ops drill.** Tracked against evidence: promoted only if the week-0 baseline or Daily 10 misses show Lambda/serverless weakness (Lambda is exam task 3.2 in-scope). If promoted: question joins a domain set with a verified `Source:` line; a drill, if evidence still calls for hands-on, extends an existing lab's `cli/` per option A — never a new lab directory. Gap already visible in `coverage.md` (Compute row: "Lambda event-source mapping: none yet").
- Knowledge-node pages for the "—" areas (VPC networking, Route 53, CloudFront, WAF, and the others listed in `coverage.md`) — knowledge-graph skill work.
- EFS docs pages are client-rendered and could not be fetched 2026-12-19; the EFS/FSx selection question needs verified facts first (aws-source-research skill).

## Gates

Run before commit (per AGENTS.md, for any change under `aws-cloudops/practice/` or `app/`): `mise run app:parse`, `app:schedule`, `app:lint`, `app:test`, `app:build`. The ROADMAP study-timeline table and the restart plan Part 4 table were not touched, so `app:schedule` is unaffected by design.
