# Domain 3 drills: deployment, provisioning, and automation

These drills train the Domain 3 authoring gap: the learner reads Terraform plans and CloudTrail at work but has not authored CloudFormation stacks, change sets, drift detections, or the Systems Manager features beyond Run Command by hand. All drills run in the personal lab account (profile `personal-cloudops-lab`, region `eu-north-1`) and are safe to repeat.

**Safety reminder (every drill):** confirm identity with `aws sts get-caller-identity --profile personal-cloudops-lab --region eu-north-1` before mutating; tag every resource `study=soa-c03` and `drill=<id>`; end every drill with the teardown step and its verification. Never create an AWS Organization or Control Tower landing zone in this account. Cost guardrails (Budgets alerts at $10 and $25) must exist before DR4.

## DR4 (Task 3.1): CloudFormation by hand — change set replacement and DeletionPolicy Retain (45 min)
**Labs:** [Lab 06](../../knowledge/labs/06-iac-plan-state-and-drift/README.md)

**Cost:** cents (one small S3 bucket plus one security group; the retained bucket costs storage until you delete it). **Setup:** write a two-resource template locally: an `AWS::S3::Bucket` with `DeletionPolicy: Retain` and a globally unique `BucketName`, plus an `AWS::EC2::SecurityGroup` in the default VPC; tag both `study=soa-c03`, `drill=DR4`. **Teardown:** delete the stack, then empty and delete the retained bucket; verify with describe/head calls that nothing remains.

| Find | Where it is (answer) |
|---|---|
| Where the Retain policy lives and what it does | The template's `DeletionPolicy` attribute; the CloudFormation docs state it applies when the stack is deleted, and explicitly **not** to resources replaced during a stack update |
| The change set's Replacement section | `aws cloudformation describe-change-set --change-set-name <name> --stack-name <stack>` → the `Replacement` section names the resource and reason |
| What survived the stack deletion | `aws s3api head-bucket --bucket <bucket>` still succeeds (Retain); `aws ec2 describe-security-groups` filtered by your tags returns nothing |
| The stack events that show the replacement | CloudFormation console → the stack → Events, or `aws cloudformation describe-stack-events` |

1. Create the stack: `aws cloudformation create-stack --stack-name dr4-soa --template-body file://dr4-template.json --region eu-north-1`, then `aws cloudformation wait stack-create-complete`. Inspect both resources in the Console and note the bucket's name.
2. Edit a local copy of the template so the bucket's `BucketName` changes (keep the rest identical). Run `aws cloudformation create-change-set --stack-name dr4-soa --change-set-name dr4-replace --change-set-type CHANGE_SET --template-body file://dr4-template-v2.json`, then `aws cloudformation describe-change-set --change-set-name dr4-replace --stack-name dr4-soa`. Find the `Replacement` section: which resource, and what reason does CloudFormation give? Predict before you execute.
3. Execute the change set (`aws cloudformation execute-change-set --stack-name dr4-soa --change-set-name dr4-replace`) and watch the events. Note what happened to the old bucket — the DeletionPolicy docs say the policy does not apply to replacement during an update, and the events are your evidence.
4. Delete the stack: `aws cloudformation delete-stack --stack-name dr4-soa`, then `aws cloudformation wait stack-delete-complete`. Now check what remained: the Retain policy kept the bucket. Explain why CloudFormation leaves it (it cannot know whether you still need the data) and why the security group disappeared with the stack.
5. Teardown: empty the retained bucket (`aws s3 rm s3://<bucket> --recursive`), delete it (`aws s3api delete-bucket --bucket <bucket>`), then verify: `aws s3api head-bucket` fails and `aws ec2 describe-security-groups` filtered by `study=soa-c03,drill=DR4` returns nothing.

**Good answer:** "The change set marked the bucket for Replacement because its `BucketName` changed — a property CloudFormation cannot change in place — and the `Replacement` section named it with that reason. DeletionPolicy Retain did not protect the old bucket during the replacement, because the docs say the policy applies to stack deletion, not to replacement during updates; it only saved the bucket when I deleted the whole stack. The security group had no policy, so it went with the stack."

## DR5 (Task 3.1): Drift detection and a failed update's rollback states (30 min)
**Labs:** [Lab 06](../../knowledge/labs/06-iac-plan-state-and-drift/README.md)

**Cost:** cents (reuse DR4's stack pattern if you kept a template; drift detection itself is not charged). **Setup:** create a small stack (security group plus an S3 bucket, no Retain this time) from a template you control. **Teardown:** delete the stack and any drifted resource you created by hand; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The drift status of a resource | `aws cloudformation describe-stack-resource-drift-status --stack-name <stack> --logical-resource-id <id>` or the Console → the stack → Drifts tab |
| What drifted, property by property | `aws cloudformation describe-stack-resource-drift-status` → `PropertyDrift` per property, or `describe-stack-resource` with `DriftInformation` |
| The failed update's rollback path | `aws cloudformation describe-stack-events --stack-name <stack>` — read the sequence CREATE/UPDATE → failure → UPDATE_ROLLBACK |
| The stack's final state | `aws cloudformation describe-stacks --stack-name <stack>` → `StackStatus` (`UPDATE_ROLLBACK_COMPLETE`, or `UPDATE_ROLLBACK_FAILED` if the rollback itself failed) |

1. Create the stack and confirm `CREATE_COMPLETE`.
2. Break it on purpose outside CloudFormation: add an ingress rule to the stack-created security group with `aws ec2 authorize-security-group-ingress` (for example allow TCP 8080 from 0.0.0.0/0 — the SG is disposable). Then run `aws cloudformation detect-stack-drift --stack-name dr5-soa` and wait for `DETECTION_COMPLETE`.
3. Read the drift result: which resource and which property drifted (`Properties` → the ingress rules)? This is the same "reads Terraform plan for drift" skill you use at work, but against the stack's recorded state.
4. Now force a failing update: edit the template so the security group references a VPC that does not exist (or another property CloudFormation rejects), run `aws cloudformation update-stack`, and watch. Read `describe-stack-events` and identify the failure event and every state the stack passes through on the way to its final status.
5. If the stack ends `UPDATE_ROLLBACK_FAILED`, that is a feature, not a bug: investigate with `describe-stack-events`, and note the `aws cloudformation continue-update-rollback` command you would use after fixing the cause. If it ends `UPDATE_ROLLBACK_COMPLETE`, the stack is back on the last good template.
6. Teardown: delete the stack (`aws cloudformation delete-stack`), remove any hand-created rule that survived, and verify: `aws cloudformation describe-stacks` shows no `dr5-soa`, and `aws ec2 describe-security-groups` filtered by your tags returns nothing.

**Good answer:** "Drift detection compares the live configuration against the last known good template state and reports per-property differences — here, the ingress rule I added by hand. The failing update walked the stack through UPDATE_ROLLBACK back to the last successful state; the events file is the evidence trail, and UPDATE_ROLLBACK_FAILED would mean even the rollback could not complete, which is when you read the events and use continue-update-rollback."

## DR6 (Task 3.2): SSM beyond Run Command — State Manager, Session Manager, Patch Manager scan, one Automation runbook (45 min)
**Labs:** [Lab 06](../../knowledge/labs/06-iac-plan-state-and-drift/README.md)

**Cost:** under $0.10 (one t4g.nano for ~45 minutes; SSM State Manager, Session Manager, and standard Run Command operations are free-tier features — check the account plan per restart plan Part 6.1 first). **Setup:** one t4g.nano running Amazon Linux 2023 (SSM Agent preinstalled) in the default VPC, with an instance profile carrying `AmazonSSMManagedInstanceCore` and tagged `study=soa-c03`, `drill=DR6`. **Teardown:** delete the association and maintenance window, deregister targets, terminate the instance; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The association's targets, schedule, and rate controls | Systems Manager → State Manager → the association (or `aws ssm describe-associations`); targets use `Key=tag:study,Values=soa-c03` |
| Whether the session needed any inbound port | The instance's security group has no ingress rules at all, yet `aws ssm start-session --target <id>` opens a shell — the agent initiates outbound HTTPS to the SSM endpoints |
| The patch Scan compliance report | Systems Manager → Patch Manager → Compliance (after the Scan task runs), or `aws ssm get-patch-baseline-for-patch-group` plus the compliance items |
| The Automation execution steps | `aws ssm describe-automation-execution --execution-id <id>` → `CurrentStep`/steps (for example the stop/start instance steps of `AWS-RestartEC2Instance`) |

1. **State Manager association by tag.** Create an association that keeps a state on every instance tagged for this study: the documented pattern targets nodes by tag and applies an AWS-owned document on a schedule (the docs' example uses `AWS-UpdateSSMAgent` with `--targets Key=tag:Environment,Values=...` and a cron schedule). Use `aws ssm create-association` with your own tag target (`Key=tag:drill,Values=DR6`) and a `rate(...)` schedule. Watch the execution history, then explain what "rate control" (max errors / concurrency) would do at fleet scale.
2. **Session Manager without port 22.** Confirm the instance's security group has zero inbound rules, then `aws ssm start-session --target <instance-id>` and run `hostname` and `uptime` inside the session. Note what never happened: no key pair, no SSH, no open port. Explain why a private subnet would need interface endpoints instead (sets 1–2 Q25/Q23 territory).
3. **Patch Manager Scan, not Install.** Register the instance with a patch baseline, create a maintenance window (`aws ssm create-maintenance-window`), register it as a target, and run a one-time task using `AWS-RunPatchBaseline` with `Operation=Scan`. Read the compliance result: Scan identifies missing approved patches and reports them; it installs nothing and reboots nothing. Then explain in one sentence what would change with `Operation=Install` (it installs approved updates and reboots as needed — do not run Install in this drill).
4. **One AWS-owned Automation runbook.** Run `aws ssm start-automation-execution --document-name "AWS-RestartEC2Instance" --parameters "InstanceId=<instance-id>"` (the official docs use exactly this runbook as their simple-automation example). Track it with `aws ssm describe-automation-executions` and identify the steps it executed. Note the cost warning from the State Manager docs: an association with an Automation runbook that targets all instances re-runs on every new instance launch.
5. Teardown: delete the association (`aws ssm delete-association`), cancel/delete the maintenance window and its task, deregister targets, terminate the instance, and verify: `aws ssm describe-associations` and `aws ec2 describe-instances` filtered by your tags return nothing.

**Good answer:** "State Manager is the schedule-and-state layer: an association binds a document, tag-based targets, and a cron/rate schedule, and it re-applies when targets change — which is why runbook associations need rate controls to avoid surprise charges. Session Manager works because the agent makes outbound HTTPS connections to the SSM endpoints; there is no inbound port to secure. Patch Manager Scan is read-only compliance reporting — the baseline decides what is approved, and Scan tells you what is missing without touching the node. Automation runbooks execute multi-step AWS API operations as one document, and the restart runbook's steps are visible in the execution history."