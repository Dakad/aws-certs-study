# SOA-C03 domain set 2: reliability and business continuity

**What this is:** 20 original practice questions on SOA-C03 Domain 2 (Reliability and Business Continuity, 22% of the exam), written for this study plan. They target the largest hands-on gap from restart plan Part 3.2: AWS Backup, ElastiCache failover, DynamoDB global tables, Aurora Serverless, ELB target group attributes, Route 53 health checks, Auto Scaling (grace period, instance refresh, scheduled scaling, lifecycle hooks, termination policy), and S3 replication (SRR vs CRR, versioning prerequisites — Q19–Q20 added 2026-12-19).
**Method:** weekday Daily 10 recall draws from this file; Q1–Q18 are ordered easy to hard, Q19–Q20 follow. Multiple-response questions are written as numbered statements with combinations as the options, so each still has a single letter. Topics deliberately avoid the exact facts already used in sets 1–2 (health check type, target tracking, PITR restore, RTC, Vault Lock, FSR lazy loading).
**Answer key:** at the end. Every answer was verified against current AWS documentation on 2026-12-17 (Q19–Q20 verified 2026-12-19); each entry's `Source:` line is a live docs.aws.amazon.com URL. Log every miss with its domain and the misconception behind it.

---

## Questions

### 1.

`low`

A developer accidentally deletes a critical object from an S3 bucket that has versioning enabled. What does S3 do, and how is the object recovered?

- A. The object is permanently deleted after 24 hours; restore requires a backup
- B. S3 inserts a delete marker as the current version; the previous version remains and can be restored
- C. S3 keeps the object but makes it private until restored
- D. S3 rejects the deletion because versioning enables immutable storage

### 2.

`low`

An ElastiCache for Redis cluster mode disabled deployment has Multi-AZ enabled. The primary node's Availability Zone fails. What happens?

- A. The cluster stops accepting writes until an administrator provisions a new primary
- B. Read replicas are promoted and the cluster is rebuilt from the last backup
- C. The primary endpoint DNS record is deleted until the node recovers
- D. A read replica is automatically promoted to primary, and the primary endpoint DNS follows the promotion

### 3.

`low`

A team wants to protect EBS volumes and DynamoDB tables across accounts with a consistent schedule and retention rules. Which AWS Backup concept provides the schedule and lifecycle?

- A. A backup plan, which defines when backups run and how long they are kept
- B. A backup vault access policy
- C. An S3 lifecycle configuration
- D. A DynamoDB point-in-time recovery setting

### 4.

`low`

Newly launched instances in an Auto Scaling group are sometimes replaced before they finish booting. Which setting prevents this by delaying health-check-based replacement after launch?

- A. The ELB health check interval
- B. The group's maximum size
- C. The health check grace period
- D. The lifecycle hook heartbeat timeout

### 5.

`medium`

A DynamoDB global table uses multi-Region eventual consistency (MREC). The same item is written in two Regions at nearly the same time. How does DynamoDB resolve the conflict?

- A. The write with the latest internal timestamp wins; resolution applies to the entire item
- B. Both writes are kept as separate item versions and merged attribute by attribute
- C. The write from the Region with the lower latency always wins
- D. The write is rejected with a conditional check failure

### 6.

`medium`

An Aurora cluster uses Aurora Serverless. The team sets a minimum capacity of 0 ACUs and a maximum of 64 ACUs. What does this configuration mean?

- A. The cluster scales capacity within the 0–64 ACU range and can scale to zero when there is no workload
- B. The cluster always runs at 64 ACUs and bills per second above that
- C. Capacity is fixed at the average of the range; the range only sets billing limits
- D. The cluster scales only during scheduled maintenance windows

### 7.

`medium`

During a scale-in event, an Application Load Balancer target group keeps requests flowing to a target that is being deregistered. Which target group attribute controls how long that takes, and what is its default?

- A. Connection draining, default 60 seconds
- B. Slow start, default 300 seconds
- C. Health check interval, default 30 seconds
- D. Deregistration delay, default 300 seconds

### 8.

`medium`

A Route 53 health check monitors a public endpoint. How does Route 53 decide the endpoint is unhealthy?

- A. A single health checker marks it unhealthy on the first failed check
- B. Route 53 aggregates checkers worldwide and uses a configurable failure threshold of consecutive failed checks
- C. Health checkers in different locations coordinate so exactly one reports failure
- D. Unhealthiness is decided only by the associated CloudWatch alarm

### 9.

`medium`

A team must roll out a new AMI to 200 instances in an Auto Scaling group, replacing instances gradually so capacity is maintained, with the ability to undo if something goes wrong. Which feature fits?

- A. A scheduled scaling action
- B. Detaching and re-attaching the launch template
- C. An instance refresh
- D. A lifecycle hook on termination

### 10.

`medium`

A scale-out lifecycle hook has a heartbeat timeout and a Default result configured. The hook's external process crashes and never completes the action. What happens when the heartbeat timeout expires?

- A. Auto Scaling takes the configured Default result (ABANDON terminates the instance immediately on a scale-out hook; CONTINUE proceeds with remaining actions)
- B. The hook retries forever until the process is fixed manually
- C. The entire Auto Scaling group is suspended
- D. The instance is terminated only if the group has a termination lifecycle hook too

### 11.

`higher`

Which statements about S3 versioning are correct?

1. Deleting an object in a versioning-enabled bucket inserts a delete marker as the current version.
2. Versioning is enabled by default on every new bucket.
3. To keep the same permanent-delete behavior an unversioned bucket had, a noncurrent expiration lifecycle configuration is needed.

- A. 1 and 3 only
- B. 1 and 2 only
- C. 2 and 3 only
- D. 1, 2, and 3

### 12.

`higher`

A Route 53 health check is configured to be based on a CloudWatch alarm. How does Route 53 determine health in this setup?

- A. It sends its own HTTP checks to the alarm's endpoint
- B. It copies the alarm state once per hour
- C. It requires the alarm to be in ALARM state for the endpoint to be healthy
- D. It monitors the alarm's data stream: OK state means healthy, and the alarm state drives the health check

### 13.

`higher`

Traffic predictably doubles every weekday morning and drops every evening. Which Auto Scaling feature fits with the least ongoing management?

- A. Target tracking on CPU utilization with a fixed target
- B. Scheduled scaling actions that adjust capacity at specific times
- C. A step scaling policy driven by a CloudWatch alarm
- D. Manual capacity changes by the on-call team

### 14.

`higher`

An Auto Scaling group needs to terminate instances in a specific order during scale-in (for example, instances without an Elastic IP first). What does the documentation say about termination policies?

- A. The termination policy can only be the default policy; custom order is impossible
- B. Termination policies are set per instance at launch time
- C. The default policy is used automatically; after the group exists you can replace it with one or more policies applied in order
- D. Termination order is controlled by the launch template's user data

### 15.

`higher`

Which statements about failover and endpoints are correct?

1. When an ElastiCache Multi-AZ primary fails, a read replica is promoted and the primary endpoint DNS follows the promotion.
2. In a Multi-AZ DB *cluster* deployment, the standby DB instances can serve read traffic.
3. In a Multi-AZ DB *instance* deployment, the standby DB instance serves read traffic.

- A. 1 only
- B. 3 only
- C. 2 and 3 only
- D. 1 and 2 only

### 16.

`higher`

Which statements are correct?

1. DynamoDB MREC global tables resolve concurrent writes with last-writer-wins, applied to the entire item.
2. Route 53 health checkers in different locations coordinate with one another so that duplicate requests are avoided.
3. An Application Load Balancer target group's deregistration delay defaults to 300 seconds.

- A. 1 only
- B. 2 only
- C. 1 and 3 only
- D. 1, 2, and 3

### 17.

`high`

A company runs an RDS database that must survive the loss of an Availability Zone and also serve read traffic from the standby capacity during normal operation. Which deployment shape meets both requirements?

- A. A single-AZ DB instance with a read replica in the same AZ
- B. A Multi-AZ DB *cluster* deployment (two readable standby DB instances)
- C. A Multi-AZ DB *instance* deployment (one standby that only supports failover)
- D. A provisioned Aurora Single-Writer failover configuration

### 18.

`high`

Which statements about Auto Scaling are correct?

1. Scheduled scaling actions adjust the group's desired capacity at specific times, matching predictable load.
2. The console lets you set a custom termination policy while first creating the group.
3. An instance refresh can be cancelled and rolled back.

- A. 1 and 2 only
- B. 2 and 3 only
- C. 1 and 3 only
- D. 1, 2, and 3

### 19.

`medium`

A company keeps access logs in several S3 buckets, one per team account, all in the same Region. It wants every newly written log object to land in one aggregation bucket automatically, with no cross-Region requirement and the lowest transfer cost. Which meets this requirement?

- A. Same-Region Replication rules from each source bucket to the aggregation bucket
- B. Cross-Region Replication to an aggregation bucket in another Region
- C. An S3 Batch Replication job run once to copy the existing objects
- D. S3 Event Notifications delivering each PUT event to an Amazon SNS topic

### 20.

`high`

Consider these statements about S3 replication requirements:

1. Both the source and destination buckets must have versioning enabled.
2. If versioning is disabled on the destination bucket, replication fails and the source object's replication status becomes FAILED.
3. While a replication configuration exists on the source bucket, you can disable versioning on that bucket.

Which statements are correct?

- A. 1 only
- B. 1 and 2 only
- C. 2 and 3 only
- D. 1, 2, and 3

---

## Answer key

These answers were verified against the current AWS documentation on 2026-12-17; each entry's `Source:` line is a live docs.aws.amazon.com URL. Log every miss with its domain and the misconception behind it.

**1. B.** With versioning enabled, a delete inserts a delete marker that becomes the current version; the previous version is retained and can be restored. Versioning is not enabled by default (see Q11), and it is not immutable storage (D). Domain 2.
Source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html.

**2. D.** With Multi-AZ enabled, ElastiCache automatically fails over: the primary role moves to a read replica and the primary endpoint DNS name is propagated to the promoted node, so applications writing to the primary endpoint need no change. Domain 2.
Source: https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/AutoFailover.html.

**3. A.** An AWS Backup backup plan defines the schedule (when backups run) and the lifecycle (retention, transition, deletion); restore happens from the resulting recovery points. Domain 2.
Source: https://docs.aws.amazon.com/aws-backup/latest/devguide/about-backup-plans.html.

**4. C.** All instances start with a Healthy status; Auto Scaling performs EC2 status checks immediately and any optional health checks after the grace period. A grace period that is too short causes replacement of instances still booting. Domain 2.
Source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-health-checks.html.

**5. A.** MREC global tables resolve concurrent writes to the same item with last-writer-wins based on the internal timestamp, applied to the entire item, not per attribute; replicas eventually converge. Domain 2.
Source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/global-tables-mrec.html.

**6. A.** Aurora Serverless capacity is measured in ACUs (each roughly 2 GiB of memory plus corresponding CPU and networking); you specify a minimum and maximum capacity range and the cluster scales within it, down to 0 ACUs when the minimum is 0 and there is no workload. Domain 2.
Source: https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.how-it-works.html.

**7. D.** The target group attribute `deregistration_delay.timeout_seconds` ranges 0–3600 and defaults to 300 seconds; during that window the target keeps receiving traffic while it drains. Domain 2.
Source: https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-target-groups.html.

**8. B.** Route 53 aggregates results from health checkers in multiple locations (they do not coordinate with each other) and declares the endpoint unhealthy based on the configured failure threshold of consecutive failed checks. Domain 2.
Source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-determining-health-of-endpoints.html.

**9. C.** An instance refresh replaces the group's instances in a controlled rollout when the launch template or AMI changes, and it can be cancelled, rolled back, checkpointed, and skipped-matched. Scheduled scaling (A) changes capacity, not instance configuration. Domain 2.
Source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/asg-instance-refresh.html.

**10. A.** When the heartbeat timeout expires (default 3600 seconds for CLI-created hooks; range 30–7200), Auto Scaling applies the hook's Default result: ABANDON terminates the instance immediately on a scale-out hook, CONTINUE lets remaining actions proceed. Domain 2.
Source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/adding-lifecycle-hooks.html.

**11. A.** Statement 1 is correct (delete marker becomes the current version).
Statement 2 is false: versioning is disabled by default and must be explicitly enabled.
Statement 3 is correct: an unversioned bucket's expiration lifecycle behavior needs a noncurrent expiration configuration once versioning is on.
Domain 2.
Source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html.

**12. D.** For an alarm-based health check, Route 53 monitors the alarm's data stream rather than the alarm state itself: OK data means the health check is healthy. Domain 2.
Source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-determining-health-of-endpoints.html.

**13. B.** Scheduled scaling actions adjust desired capacity at specific times and are built for predictable load patterns; target tracking and step scaling react to metrics, which is more management for a pattern that is already known. Domain 2.
Source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-scheduled-scaling.html.

**14. C.** The console cannot set a custom termination policy at creation (the default policy is used); after the group exists you can replace the default with one or more policies applied in order. Domain 2.
Source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/custom-termination-policy.html.

**15. D.** Statement 1 is correct (ElastiCache Multi-AZ promotes a replica and propagates the primary endpoint DNS).
Statement 2 is correct: a Multi-AZ DB *cluster* deployment has two standby DB instances that can serve read traffic.
Statement 3 is false: a Multi-AZ DB *instance* deployment's single standby provides failover support only and does not serve read traffic.
Domain 2.
Source: https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/AutoFailover.html and https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html.

**16. C.** Statement 1 is correct (last writer wins, whole item).
Statement 2 is false: Route 53 health checkers in different locations do not coordinate, so you may see several requests per second followed by quiet periods.
Statement 3 is correct (default 300 seconds).
Domain 2.
Source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/global-tables-mrec.html, https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-determining-health-of-endpoints.html, and https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-target-groups.html.

**17. B.** A Multi-AZ DB *cluster* deployment has two standby DB instances that provide failover support and can also serve read traffic; a Multi-AZ DB *instance* deployment's standby only supports failover and does not serve read traffic. Domain 2.
Source: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html.

**18. C.** Statement 1 is correct (scheduled actions adjust desired capacity at specific times).
Statement 2 is false: the console cannot set a custom termination policy at creation; the default policy applies until you change it after creation.
Statement 3 is correct: instance refresh supports cancel and rollback.
Domain 2.
Source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-scheduled-scaling.html, https://docs.aws.amazon.com/autoscaling/ec2/userguide/custom-termination-policy.html, and https://docs.aws.amazon.com/autoscaling/ec2/userguide/asg-instance-refresh.html.

**19. A.** Same-Region Replication is the documented fit for aggregating log objects from multiple buckets or accounts into one in-Region bucket, and SRR carries no data-transfer charge; CRR would add inter-Region data-transfer charges the requirement does not ask for (B). Batch Replication is the on-demand tool for pre-existing objects, not live aggregation (C); Event Notifications to SNS deliver event metadata, not object copies (D). Domain 2.
Source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html.

**20. B.** Statement 1 is correct: both source and destination buckets must have versioning enabled for replication. Statement 2 is correct: disabling versioning on the destination makes replication fail, and the source object's replication status becomes FAILED. Statement 3 is wrong: while a replication configuration exists on the source bucket, S3 returns an error if you try to disable versioning there — you must remove the replication configuration first. Domain 2.
Source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-requirements.html.