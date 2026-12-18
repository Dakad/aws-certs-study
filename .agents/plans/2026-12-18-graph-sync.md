# Relationship graph sync: DynamoDB edges, IAM provenance — 2026-12-18

> **Status: DONE — closed 2026-12-18.** Small sync run on branch `task/2026-12-18-graph-sync`, opened off `main` after PR #5 merged.

## Why

Post-merge audit of the relationship graph found two things: the `dynamodb` service node had zero typed edges in either direction (so it was invisible in the map despite having a canonical page), and the `services/13-security-identity-compliance/01-iam` pocket looked like a duplicate of the canonical `services/iam` page.

## Decisions

1. **DynamoDB edges added** (each verified against current AWS documentation on 2026-12-18, sources added to the node front matter):
   - `encrypts-with` kms — encryption at rest encrypts all table data with AWS KMS keys (AWS owned key by default; AWS managed or customer managed keys optional and chargeable).
   - `monitored-by` cloudwatch — DynamoDB publishes metrics and dimensions to CloudWatch.
   - `audited-by` cloudtrail — CloudTrail logs DynamoDB control-plane calls by default; data-plane calls are opt-in; DynamoDB TTL data-plane actions are not logged.
2. **CloudWatch inbound edge added:** `collects-metrics-from` dynamodb on the cloudwatch node, so DynamoDB now appears in the cloudwatch focused view of the atlas.
3. **IAM pocket: no dedup, by design.** The `13-security-identity-compliance/01-iam` pocket is provenance-tracked imported content (`upstream-sources.yml`: upstream repo pinned at revision `14fd84d`, author-permission-no-license-declared, personal-study-only, attribution required, redistribution restricted). Merging or deleting it would destroy those obligations; the generator reads only `services/*/README.md` (one level deep), so the pocket never enters the map and is not a graph duplicate — the flat `services/iam/README.md` remains the single canonical node. An earlier suggestion to collapse the pocket was withdrawn once `upstream-sources.yml` showed it is tracked imported content.
4. **Generated views regenerated** (`mise run graph:generate`) and verified (`mise run graph:check` green) after the front-matter change.