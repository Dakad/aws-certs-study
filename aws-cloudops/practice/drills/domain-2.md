# Domain 2 drills: reliability, high availability, and business continuity

These drills train the Domain 2 hands-on gap — the largest one in restart plan Part 3.2: Auto Scaling health-check types, lifecycle hooks, and the AWS Backup backup/restore cycle, which the learner has only read about. All drills run in the personal lab account (profile `personal-cloudops-lab`, region `eu-north-1`). DR7 creates billable resources (an ALB and two instances): run it as one session and tear everything down the same day.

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