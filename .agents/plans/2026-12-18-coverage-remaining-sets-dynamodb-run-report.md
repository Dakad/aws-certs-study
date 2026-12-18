# Coverage mapping extension + DynamoDB node: run report (2026-12-18)

**Run:** 2026-12-18, content work. Work order: `2026-12-18-coverage-remaining-sets-dynamodb.md`; follow-up to the pilot in `2026-12-18-quiz-node-links.md`, whose "Remaining gaps" this run closes.

## What shipped

- **DynamoDB knowledge node** — `aws-cloudops/knowledge/services/dynamodb/README.md`, front-matter `id: "dynamodb"`, domains [1, 2]. Mutable facts verified against current official documentation on 2026-12-18 (all opened during the run): capacity modes (`ProvisionedThroughputIntro.html`), PITR restore-creates-a-new-table and 1–35-day recovery period (`PointInTimeRecovery.html`), MREC last-writer-wins whole-item conflict resolution (`global-tables-mrec.html`), consumed-capacity/throttle metrics and the `UserErrors` exclusion of `ProvisionedThroughputExceededException` (`metrics-dimensions.html`), gateway endpoints for S3/DynamoDB (VPC `gateway-endpoints.html`). Exam-guide Domain 1/2 scope confirmed against the live guide pages (Skills 1.1.x, 2.1.3, 2.3.1–2.3.2).
- **Services index** — `aws-cloudops/knowledge/services/README.md` lists the new node (Domains 1 and 2).
- **Coverage mapping** — `aws-cloudops/practice/coverage.md` "Question → knowledge node" table now covers all seven sets: D1 (pilot, unchanged except `D1:18` → `dynamodb`), plus 132 new rows (S1:1–30, S2:1–30, D2:1–18, D3:1–18, D4:1–18, D5:1–18). 150 mapping rows total. The header note now states the mapping rule: a cell links the node that is the review home for the question's focus (canonical node for the service area under test, plus a concept node when one covers the tested distinction); "—" records that no node exists yet for that focus.

## Mapping decisions worth recording

- Duplicate topics across sets keep the pilot's mapping (e.g. S1:3 = D1:2 → `cloudwatch, ec2`; S1:14 = D1:11 → `eventbridge, sns`; S2:10 = D1:5 → `cloudwatch, elb`).
- EBS-focused questions (S1:22, S2:26, S2:27) map to `ec2`, the graph's EC2 storage home; no EBS node exists.
- SSM-feature questions (S1:16, S1:25, S2:12, S2:25, D3:1–3, D3:13, D3:14, D3:17) map to `ssm-automation` as the graph's SSM-area home. Caveat: that page's body covers Automation runbooks and rate controls only — State Manager, Patch Manager, maintenance windows, hybrid activations, and Session Manager are content gaps, not mapping gaps.
- D3:16 (S3 event-notification at-least-once delivery) maps to `lambda`: the tested answer is consumer-side design, and the lambda page covers S3→Lambda notification behavior.
- D5 is 17/18 "—" (only D5:17 → `elb`): no VPC, Route 53, CloudFront, WAF, Global Accelerator, or Site-to-Site VPN node exists yet, so the D5 set currently has almost no review-link surface.

## Verification

- `mise run app:parse`, `app:schedule`, `app:lint`, `app:test`, `app:build` all green.
- `mise run graph:check` caught the new service node (atlas header count 19 → 20); `graph:generate` re-synced `relationships/service-graph.md` (the four focused diagrams are unchanged — the DynamoDB node declares no `related:` edges yet).
- Negative test: injected bogus node id `bogus-node-xyz` into S1:1; `app:parse` failed with exactly that problem, then the file was restored clean and the gate passed again.

## Remaining gaps (not this run)

- Node-less areas behind the "—" cells: VPC networking (NACLs, Flow Logs, peering, endpoints, DNS Firewall), Route 53, CloudFront, WAF, CloudFormation, Auto Scaling, ECS/CodeDeploy, ElastiCache, AWS Backup, Image Builder, ACM, Macie, Network Firewall, Global Accelerator, Site-to-Site VPN. The D5 set is the largest beneficiary of VPC/Route 53/CloudFront nodes.
- `ssm-automation` page expansion for State Manager/Patch Manager/maintenance windows/hybrid activations/Session Manager.
- Mapping rows remain human-authored; the parse-check gate keeps them honest but cannot know intent.