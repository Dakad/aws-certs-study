---
id: "dynamodb"
kind: "service"
domains: [1, 2]
services: ["dynamodb"]
related:
  - relation: "encrypts-with"
    target: "kms"
  - relation: "monitored-by"
    target: "cloudwatch"
  - relation: "audited-by"
    target: "cloudtrail"
sources:
  - title: "DynamoDB throughput capacity"
    url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/ProvisionedThroughputIntro.html"
  - title: "Point-in-time backups for DynamoDB"
    url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery.html"
  - title: "Multi-Region eventual consistency (MREC)"
    url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/global-tables-mrec.html"
  - title: "DynamoDB Metrics and dimensions"
    url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/metrics-dimensions.html"
  - title: "DynamoDB encryption at rest"
    url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/EncryptionAtRest.html"
  - title: "Logging DynamoDB operations by using AWS CloudTrail"
    url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/logging-using-cloudtrail.html"
  - title: "Gateway endpoints"
    url: "https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html"
  - title: "AWS Certified CloudOps Engineer - Associate: Domain 1"
    url: "https://docs.aws.amazon.com/aws-certification/latest/sysops-administrator-associate-03/sysops-administrator-associate-03-domain1.html"
  - title: "AWS Certified CloudOps Engineer - Associate: Domain 2"
    url: "https://docs.aws.amazon.com/aws-certification/latest/sysops-administrator-associate-03/sysops-administrator-associate-03-domain2.html"
last_verified: 2026-12-18
---

# Amazon DynamoDB

## In one paragraph

Amazon DynamoDB is a managed NoSQL key-value and document database; the customer owns table design, capacity mode, and recovery choices, while DynamoDB manages the storage engine and scaling. For CloudOps work the operationally decisive facts are the throughput mode (provisioned vs on-demand), how exhaustion of provisioned capacity appears in errors and CloudWatch metrics, and the recovery options: point-in-time recovery (PITR), multi-Region global tables, and gateway VPC endpoints for private-subnet access.

## Behavior and boundaries

- **Throughput modes.** Provisioned mode requires specifying read and write capacity and bills against the provisioned amount; on-demand mode is the default and recommended option, scales automatically, and bills per request. [DynamoDB throughput capacity](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/ProvisionedThroughputIntro.html)
- **Throttling.** Requests that exceed a table's or global secondary index's provisioned capacity are throttled. A throttled request is an HTTP 400 `ProvisionedThroughputExceededException`, and it is counted in `ThrottledRequests` and the read/write throttle-event metrics — not in `UserErrors`. [DynamoDB Metrics and dimensions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/metrics-dimensions.html)
- **MREC global tables.** Multi-Region eventual consistency replicates changes asynchronously (typically within a second). Concurrent writes to the same item in different Regions are resolved last-writer-wins by internal timestamp, and conflict resolution applies to the entire item, not to individual attributes; replicas eventually converge. [Multi-Region eventual consistency (MREC)](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/global-tables-mrec.html)
- **PITR.** Provides automatic continuous backups with up to 35 days of recovery points at per-second granularity. `RecoveryPeriodinDays` defaults to 35 and can be set between 1 and 35; shortening it does not change PITR pricing. A PITR restore creates a new table — the restore of a global-table replica is an independent table that is not part of the global table; cross-Region restores are supported. [Point-in-time backups for DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery.html)
- **Gateway endpoints.** Gateway VPC endpoints exist for S3 and DynamoDB: no additional charge, they do not use AWS PrivateLink (unlike interface endpoints), and subnet route tables get a prefix-list route to the endpoint. [Gateway endpoints](https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html)

## Operational signals

- `ConsumedReadCapacityUnits` and `ConsumedWriteCapacityUnits` show consumed capacity for the table; with `GlobalSecondaryIndexName` they can be scoped to an index. CloudWatch aggregates these at one-minute intervals; use the `Sum` statistic to compare consumption against provisioned capacity. [DynamoDB Metrics and dimensions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/metrics-dimensions.html)
- `ThrottledRequests` counts throttled requests: for a batch call it increments only when every request in the batch is throttled, while `ReadThrottleEvents`/`WriteThrottleEvents` increment per throttled event (a single `PutItem` on a table with GSIs produces one table event plus one per index).
- `UserErrors` excludes `ProvisionedThroughputExceededException` and `ConditionalCheckFailedException`; each has its own metric (`ThrottledRequests`, `ConditionalCheckFailedRequests`).
- MREC global tables publish `ReplicationLatency` per source/destination Region pair. An isolated replica accepts local writes while unreachable; unreplicated changes arrive after recovery, so RPO depends on replication delay. [Multi-Region eventual consistency (MREC)](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/global-tables-mrec.html)
- DynamoDB auto scaling (provisioned mode with scaling configured) triggers when consumed capacity breaches the configured target utilization for two consecutive minutes; the subsequent `UpdateTable` takes several minutes, during which requests above the previous capacity throttle. [DynamoDB Metrics and dimensions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/metrics-dimensions.html)

## Must-remember numbers

| Figure | Value | SOA-C03 decision and source |
|--------|-------|------------------------------|
| PITR recovery period | Default 35 days; configurable 1–35; shortening it does not change pricing | A point-in-time restore recovers up to the configured recovery window; the restore is a new table. [Point-in-time backups for DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery.html) |
| Consumed-capacity metrics granularity | One-minute intervals | Compare `ConsumedRead/WriteCapacityUnits` (`Sum`) against provisioned capacity when sizing or alarming. [DynamoDB Metrics and dimensions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/metrics-dimensions.html) |
| Throttled request status | HTTP 400 (`ProvisionedThroughputExceededException`); excluded from `UserErrors` | Alarm on `ThrottledRequests`/throttle-event metrics, not on `UserErrors`, to detect capacity exhaustion. [DynamoDB Metrics and dimensions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/metrics-dimensions.html) |

## Good to know

| Figure | Value | Operational context and source |
|--------|-------|--------------------------------|
| On-demand mode | Default and recommended for most workloads | Pay-per-request, no capacity planning; provisioned mode suits steady, forecastable load with cost predictability. [DynamoDB throughput capacity](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/ProvisionedThroughputIntro.html) |
| MREC replicated TTL deletions | Consume write capacity in the destination Region | Provisioned replicas can throttle when application writes plus replicated TTL deletions exceed capacity. [Multi-Region eventual consistency (MREC)](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/global-tables-mrec.html) |
| Disabling a Region with an MREC replica | Replica converts to a single-Region table 20 hours later | Review replication impact before disabling a participating Region. [Multi-Region eventual consistency (MREC)](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/global-tables-mrec.html) |

## Common confusion

- **Common mistake** — A PITR restore rolls the existing table back in place.
- **Actual AWS behavior** — A point-in-time restore creates a new table; for a global-table replica the restored table is independent and not part of the global table, and the application must be repointed or the data copied back. [Point-in-time backups for DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery.html)
- **Why it matters** — Domain 2 Task 2.3 backup-and-restore choices turn on this: restoring "to before the bug" produces a new table, so the recovery plan must include the repoint or copy-back step.

- **Common mistake** — Throttled DynamoDB requests appear in `UserErrors` because they are HTTP 400 responses.
- **Actual AWS behavior** — `UserErrors` explicitly excludes `ProvisionedThroughputExceededException` (and `ConditionalCheckFailedException`); throttling is tracked in `ThrottledRequests` and the per-direction throttle-event metrics. [DynamoDB Metrics and dimensions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/metrics-dimensions.html)
- **Why it matters** — Domain 1 Task 1.1 capacity monitoring: an alarm built on `UserErrors` never sees sustained read-capacity exhaustion, while `ConsumedReadCapacityUnits` and the throttle metrics do.

- **Common mistake** — MREC global tables merge concurrent writes attribute by attribute.
- **Actual AWS behavior** — Conflict resolution uses the item version with the latest internal timestamp (last writer wins) and applies to the entire item, not to individual attributes; replicas eventually converge. [Multi-Region eventual consistency (MREC)](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/global-tables-mrec.html)
- **Why it matters** — Domain 2 designs that write the same item from two Regions must tolerate whole-item replacement; per-attribute merging does not happen.

## Exam mapping

- [Domain 1](../../../domains/01-monitoring-logging-analysis-remediation-performance-optimization/README.md): Task 1.1 — consumed-capacity metrics, M-of-N alarm evaluation, and anomaly detection on DynamoDB consumption.
- [Domain 2](../../../domains/02-reliability-business-continuity/README.md): Task 2.1, Skill 2.1.3 (scaling in managed databases, DynamoDB named); Task 2.3, Skills 2.3.1–2.3.2 (backups including DynamoDB tables; point-in-time restore against RTO/RPO).