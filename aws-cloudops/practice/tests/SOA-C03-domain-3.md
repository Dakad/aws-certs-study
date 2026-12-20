# SOA-C03 domain set 3: deployment, provisioning, and automation

**What this is:** 22 original practice questions on SOA-C03 Domain 3 (Deployment, Provisioning, and Automation, 22% of the exam), written for this study plan. They target the authoring gaps from restart plan Part 3.2: CloudFormation change sets, drift, StackSets, DeletionPolicy versus UpdateReplacePolicy, Systems Manager beyond Run Command (State Manager, Patch Manager, maintenance windows, Automation), EC2 Image Builder, and ECS/CodeDeploy deployment controllers. Q19–Q20 (CDK construct levels) and Q21–Q22 (managed-node registration: Default Host Management Configuration versus hybrid activations) were added 2026-12-20 after an external practice quiz exposed those gaps.
**Method:** weekday Daily 10 recall draws from this file; order is easy to hard. Multiple-response questions are written as numbered statements with combinations as the options, so each still has a single letter.
**Answer key:** at the end. Every answer was verified against current AWS documentation on 2026-12-17; Q19–Q22 on 2026-12-20. Each entry's `Source:` line is a live docs.aws.amazon.com URL. Log every miss with its domain and the misconception behind it.

---

## Questions

### 1.

`low`

A team must guarantee that antivirus software is installed and running on every managed node in their fleet, re-checked every day. Which AWS Systems Manager feature fits?

- A. A Run Command one-off invocation scheduled by an EventBridge rate rule
- B. A State Manager association with a schedule and a document that enforces the desired state
- C. A Patch Manager patch baseline
- D. An EC2 Image Builder pipeline

### 2.

`low`

The compliance team wants a report of which managed nodes are missing patches, but nothing may be installed yet. How should Patch Manager be used?

- A. Run the patch baseline with the install operation during a maintenance window
- B. Create an Image Builder pipeline and inspect its build log
- C. Run a scan-only operation so nodes report missing patches without installing anything
- D. Enable AWS Config managed rules on the instances

### 3.

`low`

An SSM Run Command must update a configuration file on 500 managed nodes, but the team must not overwhelm the fleet or hammer a downstream API. Which two Run Command controls address this?

- A. Maximum concurrency and an error threshold (max-errors)
- B. Maximum concurrency and the command timeout
- C. The error threshold and the IAM role's session duration
- D. The command timeout and the document's working directory

### 4.

`low`

A Lambda function must run every day at 05:30 UTC. The team wants the least operational overhead for the schedule itself. What should they use?

- A. A CloudWatch alarm action that invokes the function at a fixed time
- B. An SSM maintenance window with a cron schedule expression
- C. An EventBridge rule with a rate expression of 24 hours
- D. An EventBridge scheduled rule with a cron expression such as `cron(30 5 * * ? *)`

### 5.

`medium`

A CloudFormation template updates an `AWS::RDS::DBInstance` by changing its engine version, which replaces the instance. The team wants CloudFormation to keep a snapshot of the old DB instance when that replacement happens, without changing what happens when the stack is later deleted. Which attribute achieves this?

- A. `DeletionPolicy: Retain` on the DB instance
- B. `UpdateReplacePolicy: Snapshot` on the DB instance
- C. `DeletionPolicy: Snapshot` on the DB instance
- D. Termination protection on the stack

### 6.

`medium`

A company wants to deploy the same CloudFormation stack into every account of its AWS Organization, and automatically into accounts it adds later. Which StackSets configuration fits with the least role management?

- A. Self-managed permissions, creating an IAM role in each account by hand
- B. AWS Resource Access Manager sharing the template with each account
- C. Service-managed permissions with StackSets deployed from the organization's management or delegated administrator account
- D. One CloudFormation stack per account, linked by cross-account IAM roles

### 7.

`medium`

Engineers have been editing security groups directly in the Console, outside CloudFormation. Stack updates now behave unpredictably. Which CloudFormation feature identifies where the actual configuration differs from the template?

- A. Drift detection
- B. Change sets
- C. StackSets account gating
- D. The `aws-attribute-deletionpolicy` exception list

### 8.

`medium`

A CloudFormation stack update failed and the stack is stuck in `UPDATE_ROLLBACK_FAILED`; it can no longer be updated. What is the supported way to get the stack back to a working state?

- A. Delete the stack and recreate it from the template
- B. Force a new stack update, which overrides the failed rollback
- C. Disable termination protection, then update
- D. Use `continue-update-rollback`, fixing the blocking resource or forcing the rollback to complete

### 9.

`medium`

An ECS service has a desired count of 4, `minimumHealthyPercent` 50, and `maximumPercent` 100. During a rolling update, how many existing tasks can the scheduler stop before it starts new ones?

- A. 0
- B. 2
- C. 4
- D. It depends on the task IAM role

### 10.

`medium`

A team uses CodeDeploy with the Amazon ECS compute platform for blue/green deployments. What happens to traffic during the deployment?

- A. CodeDeploy stops the original task set first, then starts the replacement task set
- B. Traffic is split 50/50 between the original and replacement task sets for the whole deployment
- C. CodeDeploy creates a replacement task set, validates it, and reroutes traffic from the original target group to the replacement target group
- D. CodeDeploy edits the ECS service in place with a rolling update and no load balancer involvement

### 11.

`higher`

An ECS service has the deployment circuit breaker enabled. Which statements about its behavior are correct?

1. When the circuit breaker determines the deployment failed, it rolls back to the most recent deployment that reached the `COMPLETED` state.
2. If no deployment is in the `COMPLETED` state, the circuit breaker stops launching new tasks and the deployment stalls.
3. The circuit breaker can only be enabled when the service is first created; it cannot be changed later.

- A. 1 and 2 only
- B. 1 and 3 only
- C. 2 and 3 only
- D. 1, 2, and 3

### 12.

`higher`

A CloudFormation template uses a `CreationPolicy` with `Count: 2` and a 900-second `Timeout` on an Auto Scaling group; two instances are expected to call `cfn-signal` when they finish bootstrapping. One instance crashes before signaling. What does CloudFormation do when the timeout expires?

- A. It keeps the stack in `CREATE_IN_PROGRESS` until the instance is repaired manually
- B. It fails the stack creation (`CREATE_FAILED`) and rolls back
- C. It completes the stack and logs a warning event
- D. It automatically replaces the crashed instance and waits again

### 13.

`higher`

A company registers on-premises servers with Systems Manager through a hybrid activation. The activation's expiry date passes. What is the effect on the servers that were already registered with it?

- A. They are deregistered and stop reporting within 24 hours
- B. They keep running but lose Run Command access until re-registered
- C. They remain registered managed nodes; only new registrations through that activation are blocked
- D. Their SSM Agent is downgraded to the default version

### 14.

`higher`

The team wants every Linux fleet managed by Systems Manager to scan for missing patches at 03:00 on the second Tuesday of each month, and install approved patches only after a review. Which combination schedules this with the least custom code?

- A. An SSM maintenance window whose task runs the patching Run Command document on a schedule expression
- B. An EventBridge rate rule that invokes a Lambda function doing the patching
- C. A State Manager association that runs `AWS-RunPatchBaseline` with the install operation
- D. A CloudWatch scheduled alarm that publishes a patch-compliance metric

### 15.

`higher`

A company maintains a custom AMI used by hundreds of instances. They want it rebuilt automatically so it always contains the latest OS patches, distributed to two Regions, with AMI sharing to a partner account. Which EC2 Image Builder feature provides the recurring rebuild?

- A. A component library attached to a base image
- B. An infrastructure configuration instance profile
- C. A recipe's `update_os_packages` phase run manually before each launch
- D. A pipeline with a build schedule

### 16.

`higher`

A Lambda function is triggered by S3 event notifications for every new object. During a burst upload the team observes the same event delivered more than once. What must the function design account for?

- A. S3 event notifications are exactly-once, so duplicates indicate a bug in S3
- B. At-least-once delivery: the function must be idempotent or deduplicate by event
- C. Event notifications are ordered per bucket, so duplicates mean out-of-order processing
- D. Duplicates come only from Lambda retries, never from S3

### 17.

`high`

Managed nodes run in private subnets with no internet gateway, NAT device, or VPN, and they use Session Manager. Which statements are correct?

1. The VPC needs interface (PrivateLink) endpoints for the Systems Manager services so the nodes can reach Session Manager privately.
2. Each node needs an inbound security group rule allowing port 22 from the internet so operators can connect.
3. The nodes' security group must allow outbound HTTPS (443) to the Systems Manager endpoints (for example `ssmmessages`, `ssm`, and `ec2messages`).

- A. 1 only
- B. 2 only
- C. 1 and 3 only
- D. 1, 2, and 3

### 18.

`high`

Before applying a CloudFormation template update that will replace a production RDS instance, the team wants to see exactly which resources will be added, modified, replaced, or deleted — without touching production. What is the least-risk way to preview this?

- A. Apply the update during a change freeze and watch the events
- B. Create a second stack from the same template in the production account and compare
- C. Run drift detection against the production stack
- D. Create a change set, review its resource impact, and execute it only when satisfied

### 19.

`medium`

A compliance baseline requires the CloudFormation template synthesized from a team's CDK app to contain exactly the resources the team declares — no extra resources and no property defaults injected by the toolkit. Which construct level should the team use for those resources?

- A. L1 constructs, the `Cfn`-prefixed classes generated from the CloudFormation resource specification
- B. L2 constructs, which add sensible defaults and helper methods on top of one resource
- C. L3 constructs, patterns that combine several resources behind one interface
- D. Custom resources implemented by a Lambda function

### 20.

`medium`

The same team relaxes the baseline: they now want the toolkit to apply encryption and access-control defaults per resource with minimal code, while each resource still appears as its own resource in the synthesized template. Which construct level fits?

- A. L1 constructs, with the defaults written by hand in every construct
- B. L2 constructs, which apply curated defaults while each construct maps to one resource
- C. L3 patterns, which replace each resource with a multi-resource pattern
- D. Custom resources, which call the service APIs during deployment

### 21.

`medium`

Every EC2 instance launched in one account and Region must appear as a Systems Manager managed node within a day of launch. The platform team forbids per-instance IAM roles or instance profiles: rotating them across the launch templates owned by several teams is the cost they are trying to remove. All instances run the current SSM Agent with IMDSv2 enforced. Which change meets the requirement?

- A. Create a hybrid activation and register each instance from its user data
- B. Enable Default Host Management Configuration for that account and Region
- C. Add an instance profile with the AmazonSSMManagedInstanceCore policy to every launch template
- D. Create a State Manager association that installs and registers the agent

### 22.

`medium`

The organization extends managed-node coverage to on-premises Linux servers and to servers in another cloud. The EC2 fleet keeps using Default Host Management Configuration. Which mechanism registers the non-EC2 servers as managed nodes?

- A. Extend Default Host Management Configuration to the other cloud's account and Region
- B. Hybrid activations: register each server with an activation code and ID
- C. Attach an instance profile through the on-premises hypervisor
- D. Target a State Manager association at the servers' IP addresses

---

## Answer key

These answers were verified against the current AWS documentation on 2026-12-17; each entry's `Source:` line is a live docs.aws.amazon.com URL. Log every miss with its domain and the misconception behind it.

**1. B.** A State Manager association defines the desired state (an SSM document), its targets, and a schedule, so it re-applies and repairs drift on a recurring basis. Run Command is one-off (A); Patch Manager handles patches, not antivirus (C); Image Builder builds images (D). Domain 3.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/state-manager-about.html.

**2. C.** Patch Manager can scan nodes and report missing patches without installing anything; installation is a separate operation tied to patch baselines and maintenance windows. Domain 3.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager.html.

**3. A.** Run Command rate control has two knobs: maximum concurrency (how many nodes receive the command at once) and an error threshold (`max-errors`), which stops sending when too many nodes fail. Timeout controls how long a single command may run, not the send rate. Domain 3.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/send-commands-multiple.html.

**4. D.** EventBridge Scheduler supports six-field cron expressions (UTC unless a schedule expression timezone is given), e.g. `cron(30 5 * * ? *)` for 05:30 daily. A rate expression like 24 hours drifts from the clock and doesn't express "05:30" (C); CloudWatch alarm actions don't invoke Lambda on a fixed wall-clock time (A); maintenance windows are an SSM concept for managed-node tasks (B). Domain 3.
Source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-scheduled-rule-pattern.html.

**5. B.** `UpdateReplacePolicy` applies only when a resource is replaced during a stack update (a new physical ID); `Snapshot` creates a snapshot of the old resource first. `DeletionPolicy` governs stack deletion or removal of the resource from the template, not replacement (A, C). Termination protection blocks stack deletion entirely (D). Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/aws-attribute-updatereplacepolicy.html.

**6. C.** Service-managed StackSets deploy to accounts managed by AWS Organizations; StackSets creates the needed IAM roles for you and supports automatic deployment to accounts added later. Self-managed works too but requires you to create and maintain the roles in each account (A). RAM shares resources, not stacks (B); manual per-account stacks defeat the purpose (D). Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-concepts.html.

**7. A.** Drift detection compares a stack's actual configuration with its template definition and reports which resources drifted. Change sets preview planned changes (B); account gating is a StackSets deployment target control (C); the distractor in D is not a feature. Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/detect-drift-stack.html.

**8. D.** `UPDATE_ROLLBACK_FAILED` means CloudFormation could not roll back everything (for example a resource was deleted or changed outside the stack). `continue-update-rollback` lets you fix the blocking issue and resume, or force the rollback to complete; the stack cannot be updated while in that state. Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-continueupdaterollback.html.

**9. B.** `minimumHealthyPercent` 50 of a desired 4 means at least 2 tasks must stay healthy, so the scheduler can stop 2 old tasks before starting new ones (the percent is rounded up for the minimum). `maximumPercent` 100 caps total running tasks at 4, so no new task can start until an old one stops. Domain 3.
Source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html.

**10. C.** CodeDeploy ECS blue/green creates a replacement task set behind a second target group, validates it (optionally via a test listener), then reroutes the production listener's traffic to the replacement. It does not stop-first (A) or split traffic for the whole deployment (B), and it does use the load balancer (D). Domain 3.
Source: https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-steps-ecs.html.

**11. A.** The circuit breaker rolls a failed deployment back to the most recent `COMPLETED` deployment, and if none exists it stalls without launching new tasks (1, 2). Statement 3 is false: the breaker is a service deployment configuration that can be enabled or changed on an existing service. Domain 3.
Source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-circuit-breaker.html.

**12. B.** A `CreationPolicy` makes stack creation wait for the specified number of success signals until the `Timeout` expires; if the count is not reached, CloudFormation assumes failure, marks the stack `CREATE_FAILED`, and rolls back. Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/aws-attribute-creationpolicy.html.

**13. C.** An expired hybrid activation only blocks new registrations made with that activation; servers already registered remain managed nodes until explicitly deregistered. Domain 3.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/hybrid-activation-managed-nodes.html.

**14. A.** Maintenance windows schedule tasks (Run Command commands, Automation workflows, Lambda functions) with cron/rate expressions; a Run Command task running the patch baseline document gives the scheduled scan. Patch baselines alone define what is approved, not when (C is close but State Manager associations are for desired-state documents, and the scheduled-task mechanism the docs describe for patching is the maintenance window). Domain 3.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/maintenance-windows.html.

**15. D.** Image Builder pipelines automate the build: recipe, base image, components, a build schedule, distribution Regions, AMI sharing, and encryption. Components and infrastructure configuration support the build but don't provide recurring rebuilds by themselves. Domain 3.
Source: https://docs.aws.amazon.com/imagebuilder/latest/userguide/what-is-image-builder.html.

**16. B.** S3 event notifications are delivered at least once, typically in seconds but sometimes a minute or longer; consumers must handle duplicates (idempotency or deduplication). They are not exactly-once (A) and ordering is not guaranteed per bucket (C). Domain 3.
Source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html.

**17. C.** Without internet access, the nodes reach Session Manager through interface VPC endpoints (1), and their security group must allow outbound 443 to the Systems Manager endpoints (3). Session Manager needs no inbound port 22 — that is the point of it (2 is false). Domain 3, with Domain 5 overlap.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-getting-started-privatelink.html.

**18. D.** A change set previews the exact impact of a template update — which resources will be added, modified, replaced, or deleted — and CloudFormation applies changes only when you execute the change set. Drift detection (C) shows divergence from reality, not the planned update's impact. Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-changesets.html.

**19. A.** L1 constructs map one-to-one to a single CloudFormation resource and expose its properties with no added defaults, so the synthesized template contains exactly what the team wrote. L2 constructs add sensible defaults (B), which the baseline forbids; L3 patterns combine several resources behind one construct (C), changing the template shape; custom resources run provider code at deploy time rather than mapping to a resource type (D). Domain 3.
Source: https://docs.aws.amazon.com/cdk/v2/guide/constructs.html.

**20. B.** L2 constructs are the curated layer: sensible defaults and best-practice properties per resource, with one construct per resource in the template. A meets the requirement but re-introduces the hand-written boilerplate the team removed; C changes the template shape beyond what was asked, because patterns compose several resources; D runs code at deploy time instead of synthesizing a resource. Domain 3.
Source: https://docs.aws.amazon.com/cdk/v2/guide/constructs.html.

**21. B.** Default Host Management Configuration is an account-and-Region setting that gives Systems Manager the permissions needed to register eligible EC2 instances (IMDSv2 enabled, current SSM Agent) as managed nodes, with no per-instance profile. Hybrid activations register on-premises and external servers and need per-instance registration (A); C is exactly the mechanism the team forbade; D requires managed nodes to exist before an association can target them. Domain 3.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/default-host-management-configuration.html.

**22. B.** Default Host Management Configuration covers EC2 instances in an account and Region only; on-premises and external machines are registered as managed nodes through hybrid activations (registration code plus IAM), the mechanism built for non-EC2 hosts. A cannot cover machines outside the account's EC2 fleet; C and D are not registration mechanisms for hosts that hold no AWS credentials. Domain 3.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/hybrid-activation-managed-nodes.html.