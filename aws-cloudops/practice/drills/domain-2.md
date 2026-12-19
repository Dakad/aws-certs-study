# Domain 2 drills: reliability, high availability, and business continuity

These drills train the Domain 2 hands-on gap — the largest one in restart plan Part 3.2: Auto Scaling health-check types, lifecycle hooks, and the AWS Backup backup/restore cycle, which the learner has only read about. DR17–DR18 (added 2026-12-19) cover the replication and failover gaps: S3 replication prerequisites and a forced RDS Multi-AZ failover. All drills run in the personal lab account (profile `personal-cloudops-lab`, region `eu-north-1`). DR7 creates billable resources (an ALB and two instances): run it as one session and tear everything down the same day. DR18 creates a billable Multi-AZ DB instance: tear it down the same session and decide the final-snapshot question deliberately.

**Safety reminder (every drill):** confirm identity with `aws sts get-caller-identity --profile personal-cloudops-lab --region eu-north-1` before mutating; tag every resource `study=soa-c03` and `drill=<id>`; end every drill with the teardown step and its verification. Cost guardrails (Budgets alerts at $10 and $25) must exist before DR7.

## DR7 (Task 2.1): ASG health checks — EC2 vs ELB behind an ALB (45 min)
**Labs:** [Lab 04](../../knowledge/labs/04-recovery-design-and-verified-restore/README.md)

**Cost:** about $0.10 if torn down the same session (two t4g.nano instances plus one ALB for under an hour; the ALB is the main item, roughly $16/month if left running). **Setup:** a launch template (t4g.nano, Amazon Linux 2023, user data that serves a page and registers with the load balancer), an ALB with a target group whose health check hits the served page, and an ASG with desired capacity 2 spread across two Availability Zones. **Teardown:** delete the ASG, then the ALB, target group, and launch template; terminate any instance that outlives the group; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The group's health check type and grace period | `aws autoscaling describe-auto-scaling-groups --auto-scaling-group-names <asg>` → `HealthCheckType` (default `EC2`) and `HealthCheckGracePeriod` |
| Why an instance was replaced | `aws autoscaling describe-scaling-activities` and the instance's `LifecycleState`/`HealthStatus`; the ELB target's state in EC2 → Target Groups → Targets |
| What each health-check type actually watches | EC2 type: EC2 instance status checks and scheduled events (always on). ELB type: the load balancer's target health — must be turned on for the group; when ELB reports an instance unhealthy, ASG marks it unhealthy and replaces it |
| The replacement behavior when an app is broken but the instance is fine | With health check type `EC2` only, nothing is replaced; with `ELB` enabled, the instance is replaced after the next periodic health check |

1. Create the launch template, ALB, target group, and ASG (desired 2, across two AZs). Before you break anything, predict: if you stop the web server on one instance, will the ASG replace it under each health-check type? Write the prediction down.
2. With the default `EC2` health-check type, break the app on one instance (for example stop the service the target group health checks, or block the health-check path) so the ELB target shows `unhealthy`. Watch the ASG: does it replace the instance? Explain why not, using what the EC2 health-check type actually checks (instance status checks — the instance itself is fine).
3. Enable ELB health checks for the group (`aws autoscaling update-auto-scaling-group --health-check-type ELB`), keep the app broken, and watch the group's activity: the ELB-reported-unhealthy instance is now marked unhealthy and replaced. Note how long the replacement took relative to the ELB health check interval.
4. Fix the app on both instances and confirm both targets return to `healthy`; observe the grace period behavior when new instances launch.
5. Teardown: delete the ASG and wait for completion, delete the target group and ALB, delete the launch template, terminate any leftover instance, and verify: `aws autoscaling describe-auto-scaling-groups`, `aws elbv2 describe-load-balancers`, and `aws ec2 describe-instances` filtered by your tags all return nothing.

**Good answer:** "The EC2 health-check type watches EC2 status checks, so an instance with a broken application but healthy status checks is never replaced — ASG only sees the instance-level signal. Turning on ELB health checks makes the group consume the load balancer's target health, so the same broken app triggers a replacement. The ASG replaces unhealthy instances gradually (it waits for replacements to pass health checks before continuing), which is why a whole group of bad targets is not terminated in one instant."

## DR8 (Task 2.1): Terminating:Wait lifecycle hook (30 min)
**Labs:** [Lab 04](../../knowledge/labs/04-recovery-design-and-verified-restore/README.md)

**Cost:** cents (reuse DR7's ASG the same day, or recreate it). **Setup:** an ASG like DR7's plus a `Terminating:Wait` lifecycle hook on it. **Teardown:** delete the hook, then the ASG and everything from DR7; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The hook definition and its heartbeat timeout | `aws autoscaling describe-lifecycle-hooks --auto-scaling-group-name <asg>` → `LifecycleTransition` (`autoscaling:EC2_INSTANCE_TERMINATING`), `HeartbeatTimeout`, `DefaultResult` |
| An instance waiting in the hook | `aws autoscaling describe-auto-scaling-groups` → the instance's `LifecycleState` is `Terminating:Wait`; lifecycle hooks also send an EventBridge notification you can observe in EventBridge → Events |
| What releases the wait | `aws autoscaling complete-lifecycle-action --lifecycle-action-name <hook> --lifecycle-action-result CONTINUE --instance-id <id>` (or `ABANDON`); or the heartbeat timeout expiring |
| What happens if you never act | Termination hooks are best-effort: if the hook times out or is abandoned, Auto Scaling proceeds with terminating the instance immediately |

1. Add a `Terminating:Wait` lifecycle hook to the ASG (`aws autoscaling put-lifecycle-hook --auto-scaling-group-name <asg> --lifecycle-hook-name dr8-terminating --lifecycle-transition autoscaling:EC2_INSTANCE_TERMINING --heartbeat-timeout 1800 --default-result ABANDON`). Predict what you will see when you scale in.
2. Scale in: `aws autoscaling set-desired-capacity --auto-scaling-group-name <asg> --desired-capacity 1 --honor-cooldown`. Watch the chosen instance's `LifecycleState` become `Terminating:Wait` and confirm it is still running (`aws ec2 describe-instances`) while the hook holds it.
3. While the instance waits, collect evidence of your choice: copy a log file off it, or tag it. Then release the hook with `complete-lifecycle-action ... CONTINUE` and watch the instance terminate. Explain the difference between `CONTINUE` and `ABANDON` for a *terminating* hook (both allow termination; ABANDON stops remaining hooks).
4. Trigger one more scale-in and do nothing: let the heartbeat timeout expire (or abandon it) and observe that Auto Scaling terminates the instance anyway. Note the docs' warning: termination hooks are best-effort, and the global timeout is 48 hours or 100× the heartbeat timeout, whichever is smaller.
5. Teardown: delete the lifecycle hook, then tear down the DR7 resources; verify: `aws autoscaling describe-lifecycle-hooks` and `describe-auto-scaling-groups` return nothing for your group.

**Good answer:** "A Terminating:Wait hook pauses the termination workflow: the instance sits in the wait state while your action runs, and Auto Scaling only proceeds when you call complete-lifecycle-action, when the heartbeat timeout expires, or when you abandon. Because termination hooks are best-effort, an abandoned or timed-out hook still lets the instance terminate — so a hook that must run to completion (draining connections, copying logs) needs either a working release path or an instance lifecycle policy for retention."

## DR9 (Tasks 2.2/2.3): AWS Backup on-demand backup, restore, and a data check against a stated RTO (45 min)
**Labs:** [Lab 04](../../knowledge/labs/04-recovery-design-and-verified-restore/README.md)

**Cost:** cents (one 1 GiB gp3 volume plus AWS Backup storage for the recovery point; delete the vault at the end). **Setup:** a small EBS volume in eu-north-1 with known test data on it, an AWS Backup vault, and the IAM role AWS Backup uses for backup and restore jobs. **Teardown:** delete the recovery point and the vault, delete the test volume, terminate any instance used to write the data; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The backup job and its recovery point | AWS Backup console → Jobs, or `aws backup list-backup-jobs --by-resource-type EBS` → the `RecoveryPointArn` |
| Where the backup lives and how long it is kept | AWS Backup → Backup vaults → the vault; the vault's retention/lifecycle settings (an on-demand backup keeps the recovery point per the retention you set) |
| The restore job and the volume it creates | `aws backup list-restore-jobs` → `aws ec2 describe-volumes` shows the new volume with the volume ID from the restore job metadata |
| The data check result | Mount the restored volume on an instance and compare the file/checksum you wrote before the backup |

1. State your RTO before starting: "from restore request to verified data" must finish inside N minutes (pick N = 20 and write it down). Create a 1 GiB gp3 volume, attach it to a t4g.nano (or use an existing drill instance), format it, mount it, and write a test file with a known checksum (`sha256sum` the file and note the value).
2. Create an on-demand backup of the volume: `aws backup start-job --resource-arn arn:aws:ebs:eu-north-1:<account>:volume/<vol-id> --backup-vault-name dr9-vault --iam-role-arn <role>` (the console flow is Protected resources → Create an on-demand backup; the default service role is created if absent). Track the job until `COMPLETED` and note the recovery point ARN and how long the job took.
3. Modify the source data (append to the file). Prove the recovery point froze the old state: this is the difference between "I have a backup" and "I can restore".
4. Restore: `aws backup start-restore-job --recovery-point-arn <rp-arn> --resource-type EBS --iam-role-arn <role>` with restore metadata for volume type, size, and availability zone. Time the restore against your stated RTO. When the job completes, note the new volume ID.
5. Data check: attach the restored volume to an instance, mount it read-only, and verify the file's checksum matches the value from step 1 — and that the modification from step 3 is *not* there. Record total elapsed time (backup job + restore job + mount + check) against your RTO.
6. Teardown: delete the recovery point (`aws backup delete-recovery-point`), delete the vault, delete both volumes, terminate any instance you launched, and verify: `aws backup list-backup-jobs`/`list-restore-jobs` show no active jobs and `aws ec2 describe-volumes` filtered by your tags returns nothing.

**Good answer:** "An on-demand backup creates a recovery point of the volume as it was at backup time; the restore creates a brand-new volume in the AZ you specify, and the data check proves the restore actually delivered the bytes — the checksum comparison is the evidence, not the job status alone. The RTO is only real if you measure it: request → recovery point → restore job → mounted and verified. An untested backup is a hypothesis, and the restore is the experiment."

## DR17 (Task 2.3): S3 replication end to end — versioning prerequisites, SRR, and the configuration dependency (45 min)
**Labs:** [Lab 04](../../knowledge/labs/04-recovery-design-and-verified-restore/README.md)

**Cost:** cents (same-region replication has no data-transfer charge; a handful of small objects; replication metrics bill at CloudWatch custom-metric rates while enabled). **Setup:** a source bucket and a destination bucket in eu-north-1, versioning enabled on both, an IAM role that allows S3 to replicate, and a replication rule on the source. **Teardown:** remove the replication configuration first, then empty and delete both buckets and the role; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The versioning state of both buckets | `aws s3api get-bucket-versioning` on each bucket — replication requires both to be versioning-enabled |
| The replication rule and the role it uses | `aws s3api get-bucket-replication` on the source → `Rules[]` and `Role` |
| Whether a replica kept the source version ID | `aws s3api head-object` on the destination object vs the source — replication preserves metadata including version IDs |
| What a delete does on a versioning-enabled bucket | The source gets a delete marker; whether the delete marker reaches the destination depends on the rule's `DeleteMarkerReplication` setting |
| The versioning state change the docs forbid while a replication configuration exists | The requirements page: disabling versioning on the source bucket returns an error — you must remove the replication configuration first (test the closest equivalent, `Status=Suspended`, in step 5 and record what happens) |

1. Create the source and destination buckets (tag `study=soa-c03`, `drill=DR17`) and enable versioning on both (`aws s3api put-bucket-versioning --bucket <name> --versioning-configuration Status=Enabled`). Predict what a `delete-object` does on a versioning-enabled bucket, then confirm it.
2. Create the replication IAM role (the console wizard can create it; the trust policy is for `replication.s3.amazonaws.com` and the permission requirements are in the docs' "Setting up permissions for live replication"). Attach it in a replication rule: `aws s3api put-bucket-replication` with a `Destination` of the destination bucket ARN and `DeleteMarkerReplication` `Status=Disabled` for now.
3. Upload an object to the source and watch it appear in the destination. Note the delay, and verify the replica kept the source's version ID (`head-object` on both). Explain why version IDs surviving replication matter for a faithful copy.
4. Delete the object on the source (a versioning-enabled delete creates a delete marker) and observe what the destination does while `DeleteMarkerReplication` is `Disabled`. Then update the rule to `Status=Enabled`, delete another object, and compare the two behaviors.
5. Probe the configuration dependency: attempt `aws s3api put-bucket-versioning --bucket <source> --versioning-configuration Status=Suspended` while the replication configuration exists and record what happens. The docs state that disabling versioning on the source while a replication configuration exists returns an error; note whether the suspension is blocked, allowed, or blocked only after the rule is removed.
6. Optional (time allowing): enable S3 Replication metrics on the rule and watch the pending-replication metrics after a burst of uploads; or add a second rule replicating to a bucket in another Region and note that inter-Region data-transfer charges apply (same-region replication has none).
7. Teardown: `aws s3api delete-bucket-replication` on the source first, then empty and delete both buckets (`aws s3 rb --force` removes all versions and delete markers), delete the replication role, and verify: `aws s3api get-bucket-replication` errors on the source and both buckets are gone.

**Good answer:** "Replication is asynchronous and rule-driven: both buckets must be versioning-enabled before a rule attaches, and S3 refuses to let you disable versioning on the source while a replication configuration exists — the configuration is the dependency, not the other way around. Same-region replication carries no data-transfer charge (cross-region replication does), live replication only copies objects written after the rule exists (pre-existing objects need S3 Batch Replication), and version IDs are preserved on the replica, which is what makes the destination a faithful copy rather than a fresh upload."

## DR18 (Task 2.2): Force an RDS Multi-AZ failover and watch the endpoint and events (45 min)
**Labs:** [Lab 04](../../knowledge/labs/04-recovery-design-and-verified-restore/README.md)

**Cost:** cents (one Multi-AZ DB instance — Multi-AZ roughly doubles the single-AZ rate — for under an hour; the smallest class available in eu-north-1, e.g. db.t4g.micro if offered). **Setup:** a DB subnet group spanning two AZs, a DB security group, and a Multi-AZ DB instance; a client (an in-VPC t4g.nano or your laptop, if you make the instance publicly reachable and allow your IP). **Teardown:** delete the instance (decide the final-snapshot question deliberately), delete the DB subnet group and security group; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The Multi-AZ state and the secondary AZ | `aws rds describe-db-instances --db-instance-identifier <id>` → `MultiAZ: true` and `SecondaryAvailabilityZone` |
| The supported way to force a failover | `aws rds reboot-db-instance --db-instance-identifier <id> --force-failover` — the flag "specifies whether the reboot is conducted through a Multi-AZ failover" and cannot be enabled on a non-Multi-AZ instance |
| The outage window a client sees | A client-side loop that connects or queries every second and logs errors; the docs state a reboot results in a momentary outage with status `rebooting` |
| The event record of the failover | `aws rds describe-events` (and the Console's Events tab) — the failover/reboot event with its timestamp |
| Whether data written before the failover survives | Query the table you wrote to before the failover — the promoted standby should contain it; verify, don't assume |

1. Create the DB subnet group across two eu-north-1 AZs, a DB security group, and a Multi-AZ DB instance (smallest class; master password via a Secrets Manager-managed secret or the console). Confirm `MultiAZ: true` and note the `SecondaryAvailabilityZone`.
2. From a client inside the VPC (or your laptop if you deliberately made the instance publicly reachable — note what that exposes), write a small table with a known row count, then start a one-per-second probe loop (connect/query, log every error with a timestamp). This loop is your outage measurement.
3. Force the failover: `aws rds reboot-db-instance --db-instance-identifier <id> --force-failover`. Watch `describe-db-instances` status transitions, then check whether `SecondaryAvailabilityZone` now reports the other AZ. Stop the probe loop and measure the outage window from its log.
4. Confirm the endpoint behavior: resolve the instance endpoint DNS name before and after (`dig`/`nslookup`) — the hostname is unchanged; note what happened to the resolved address and whether your client reconnected without reconfiguration. Verify the row count written before the failover is still there.
5. Find the event record: `aws rds describe-events` for the instance (and the Console Events tab). Note which event the failover produced and its timestamp relative to your measured outage.
6. Optional (time allowing): contrast with a plain `aws rds reboot-db-instance` (no `--force-failover`) and record what the client probe sees — the docs state any reboot results in a momentary outage.
7. Teardown: delete the DB instance, deciding deliberately about the final snapshot (`--skip-final-snapshot` if you do not want the snapshot storage; automated backups and snapshots persist and bill by storage — see the cost traps in the labs README), delete the DB subnet group and DB security group, and verify: `aws rds describe-db-instances` shows no instance for you and `aws rds describe-db-snapshots` shows no leftover snapshot you did not intend to keep.

**Good answer:** "`--force-failover` on a Multi-AZ instance is the documented way to exercise failover on demand: RDS conducts the reboot as a Multi-AZ failover and promotes the standby in the other AZ. The instance endpoint hostname does not change — DNS resolution moves to the promoted standby — so clients using the endpoint survive the failover with a momentary outage rather than a reconfiguration. The data written before the failover is still there because the standby is synchronously replicated; the client-side outage window you measured is the RTO-relevant number, and the RDS event is the audit trail."