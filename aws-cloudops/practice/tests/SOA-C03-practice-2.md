# SOA-C03 practice set 2

**What this is:** 30 more original practice questions for the AWS Certified CloudOps Engineer – Associate (SOA-C03) exam. None of them repeats a topic from set 1. They're written for this study plan, not taken from AWS, and nobody at AWS has reviewed them.
**Domain split, by exam weight:** D1 Monitoring, logging, remediation and performance 7 · D2 Reliability and business continuity 6 · D3 Deployment, provisioning and automation 7 · D4 Security and compliance 5 · D5 Networking and content delivery 5.
**Difficulty split:** 8 low, 9 medium, 7 higher, 6 high, ordered from easy to hard, with the domains mixed as on the real exam.
**Rules:** closed book, 60 minutes, which is the real exam's pace of 2 minutes a question. One correct answer per question. Multiple-response questions are written as numbered statements with combinations as the options.
**Answer key:** at the end, with the domain and the AWS documentation section to check. Log every miss with its domain and the misconception behind it.

---

## Questions

### 1.

`low`

A team notices that the CloudWatch Logs part of its bill keeps growing month after month, although the amount of logs ingested each day is stable. What is the most likely cause, and the fix?

- A. Logs Insights queries are billed per log group, so delete unused log groups
- B. Log groups keep data forever by default, so set a retention period on each log group
- C. The CloudWatch agent sends every log line twice, so reinstall the agent
- D. Metric filters double the storage, so remove them

### 2.

`low`

Security wants to be alerted when an EC2 instance communicates with IP addresses known for cryptocurrency mining or command-and-control, without deploying agents or writing analysis rules. Which service does this?

- A. AWS Config
- B. Amazon Inspector
- C. AWS Trusted Advisor
- D. Amazon GuardDuty

### 3.

`low`

Someone changed a security group rule in the Console, although the security group is managed by a CloudFormation stack. How can the team see which stack resources no longer match their template?

- A. Run drift detection on the stack
- B. Create a change set with the same template
- C. Look at the stack's Events tab
- D. Enable termination protection

### 4.

`low`

A stateless web application must keep running if one Availability Zone fails. Which design meets this at the lowest cost?

- A. One large EC2 instance with an Elastic IP address
- B. An Auto Scaling group with two instances, both in the same AZ, behind an ALB
- C. An Auto Scaling group with a minimum of two instances spread across two AZs, behind an ALB
- D. Two EC2 instances in two different Regions with Route 53 simple routing

### 5.

`low`

An Auto Scaling group should keep the group's average CPU utilisation around 50%, adding and removing instances automatically. Which scaling policy is the simplest way to do that?

- A. Target tracking scaling with a target of 50% average CPU
- B. Step scaling with four steps
- C. Scheduled scaling every hour
- D. Manual scaling with a CloudWatch dashboard

### 6.

`low`

A Route 53 private hosted zone is associated with a VPC, but instances in that VPC can't resolve its records. Which VPC settings must be enabled?

- A. DNS resolution only; hostnames don't matter
- B. Both enableDnsSupport and enableDnsHostnames
- C. A DHCP options set pointing to 8.8.8.8
- D. An internet gateway attached to the VPC

### 7.

`low`

A company with 25 AWS accounts wants one view of AWS Config rule compliance across all accounts and Regions. What should it set up?

- A. A CloudTrail organization trail
- B. One Config dashboard opened in each account, one after another
- C. An AWS Config aggregator in a central account, sourcing from the organization
- D. A Security Hub custom insight per account

### 8.

`low`

Every month, the operations team builds a "golden" AMI by hand: they launch an instance, apply OS patches, install the CloudWatch agent, test it and create the image. Which service automates this whole pipeline?

- A. AWS Backup
- B. Amazon Data Lifecycle Manager
- C. Systems Manager Session Manager
- D. EC2 Image Builder

### 9.

`medium`

An application publishes a custom metric, PaymentFailures, only when a failure happens. When there are no failures, no datapoint is sent at all. The alarm on it keeps showing INSUFFICIENT_DATA during quiet periods. How should missing data be treated?

- A. As breaching, so that silence raises the alarm
- B. As missing, which is the default
- C. As not breaching, because no datapoint means no failures
- D. Ignored, so that the alarm keeps its last state forever

### 10.

`medium`

The on-call team gets too many pages: CPU alarms fire during harmless batch jobs. They only want to be paged when high CPU *and* high ALB latency happen at the same time. What should they use?

- A. A composite alarm that combines the CPU alarm and the latency alarm with AND, with actions only on the composite alarm
- B. A metric math expression that adds CPU and latency together
- C. Two separate alarms with a longer period
- D. CloudWatch anomaly detection on CPU only

### 11.

`medium`

An application caches sessions in an Amazon ElastiCache (Redis OSS / Valkey) cluster made of one node. When that node failed, every user was logged out. What should be changed so that a node failure no longer loses the cache?

- A. Take a daily snapshot of the node
- B. Move the cluster to a larger node type
- C. Put the node behind an ALB
- D. Use a replication group with at least one replica in another AZ, with Multi-AZ and automatic failover enabled

### 12.

`medium`

Every EC2 instance, including instances launched next month, must always have the CloudWatch agent installed and configured, and any manual change must be corrected. Which Systems Manager capability does this?

- A. Run Command, run once on all current instances
- B. A State Manager association applied to targets by tag on a schedule
- C. Session Manager, opening a session on each new instance
- D. Patch Manager with a patch baseline

### 13.

`medium`

An ECS service uses the CODE_DEPLOY deployment controller for blue/green deployments behind an ALB. The team wants 10% of production traffic sent to the new version for 5 minutes, then the remaining 90% at once. Which deployment configuration matches?

- A. CodeDeployDefault.ECSAllAtOnce
- B. CodeDeployDefault.ECSLinear10PercentEvery1Minutes
- C. CodeDeployDefault.ECSCanary10Percent5Minutes
- D. A rolling update with minimumHealthyPercent 10

### 14.

`medium`

An IAM role has an identity policy that allows `s3:*` and `ec2:*`. Its permissions boundary allows only `s3:GetObject` and `s3:PutObject`. No SCP applies. Which call does the role succeed with?

- A. s3:GetObject
- B. ec2:DescribeInstances
- C. s3:DeleteObject
- D. All of them, because the identity policy allows them

### 15.

`medium`

Users get HTTP 503 from an Application Load Balancer for one path. The listener rule for that path forwards to a target group. What is the most likely cause?

- A. The client's DNS resolver is out of date
- B. The ALB's security group blocks the client's IP address
- C. The targets returned malformed HTTP responses
- D. The target group has no registered targets

### 16.

`medium`

A financial application on Aurora MySQL needs a recovery copy in another Region with an RPO measured in seconds and an RTO of under a minute if the primary Region fails. Which option fits?

- A. Daily automated snapshots copied to the other Region
- B. Aurora Global Database with a secondary cluster in the other Region
- C. A Multi-AZ Aurora cluster in the primary Region
- D. AWS DMS full load to the other Region every night

### 17.

`medium`

An application must publish a custom metric with 1-second granularity, and the team wants an alarm that can react within 10 seconds. How should the metric be published?

- A. With PutMetricData and StorageResolution set to 1 (a high-resolution metric), and an alarm with a 10-second period
- B. With detailed monitoring enabled on the instance
- C. As a log line every second, with a metric filter on a 1-minute period
- D. As a standard-resolution metric, with an alarm period of 1 second

### 18.

`higher`

The CloudWatch agent is installed and running on an EC2 instance, and its configuration lists the application log file. No log group or log events appear in CloudWatch Logs. The instance has internet access. What is the most likely cause?

- A. CloudWatch Logs isn't available in that Region
- B. Detailed monitoring is off on the instance
- C. The instance profile's role lacks the permissions to create log groups and put log events, for example CloudWatchAgentServerPolicy
- D. The log file is larger than 1 MB

### 19.

`higher`

A CloudFormation stack launches an EC2 instance whose user data installs the application, which takes about 10 minutes. The stack shows CREATE_COMPLETE after 2 minutes, before the application is ready, and dependent resources then fail. What fixes the order?

- A. Add DependsOn to the EC2 instance
- B. Increase the stack's timeout
- C. Turn on termination protection
- D. Add a CreationPolicy to the instance and send cfn-signal from the user data when the installation succeeds

### 20.

`higher`

An ECS service uses the default rolling update deployment controller. A bad deployment leaves new tasks failing to start over and over, and the old version is never restored automatically. What should the team enable so that ECS stops and rolls back by itself?

- A. A CodeDeploy deployment group on the existing service
- B. The deployment circuit breaker with rollback enabled
- C. A longer health check grace period
- D. Service auto scaling with a minimum capacity of 0

### 21.

`higher`

Every object uploaded to a bucket must be encrypted with one specific customer managed KMS key, even when the uploading application doesn't ask for encryption. The team also wants to keep KMS request costs low. What should they configure?

- A. A bucket policy that denies every PutObject call
- B. SSE-S3 default encryption plus an IAM policy on the KMS key
- C. Default bucket encryption with SSE-KMS using that key, with S3 Bucket Keys enabled
- D. Client-side encryption in every application

### 22.

`higher`

VPC A is peered with VPC B, and VPC B is peered with VPC C. Routes and security groups are correct for each peering. Instances in VPC A still can't reach VPC C. What is the cause, and the scalable fix?

- A. VPC peering isn't transitive; connect the VPCs to a transit gateway, or peer A and C directly
- B. Peering only works within the same AWS account; use PrivateLink
- C. The NACLs in VPC B drop forwarded traffic; open them
- D. VPC C needs an internet gateway

### 23.

`higher`

An EBS-backed EC2 instance becomes unreachable whenever its underlying AWS hardware fails. The team wants automatic recovery that keeps the same instance ID, private IP addresses and Elastic IP. What should they configure?

- A. A CloudWatch alarm on StatusCheckFailed_Instance with a reboot action
- B. An Auto Scaling group with a desired capacity of 1
- C. A Lambda function that creates a new instance from the latest AMI
- D. A CloudWatch alarm on StatusCheckFailed_System with the EC2 recover action

### 24.

`higher`

A company with many accounts must enforce a daily backup policy for all tagged resources across the organization. The backups must be immutable: nobody, not even the root user, may delete them before their retention period ends. What fits?

- A. Data Lifecycle Manager policies created in each account
- B. AWS Backup with backup policies defined in AWS Organizations, and Backup Vault Lock in compliance mode on the vaults
- C. S3 Versioning on every bucket
- D. EBS snapshots with a deletion SCP that can be lifted at any time

### 25.

`high`

EC2 instances in a private subnet with no NAT gateway and no internet access must be managed with Session Manager. The SSM Agent is installed, and the instance profile has AmazonSSMManagedInstanceCore, but the instances don't appear as managed nodes. Consider these statements: (1) Create interface VPC endpoints for ssm, ssmmessages and ec2messages. (2) Create a gateway VPC endpoint for Systems Manager. (3) Allow HTTPS (443) from the instances to the endpoints in the endpoints' security group. (4) Open inbound port 22 on the instances. Which two are needed?

- A. 1 and 3
- B. 2 and 3
- C. 1 and 4
- D. 2 and 4

### 26.

`high`

A production EC2 instance needs more IOPS on its gp2 data volume. The volume can't be detached, and downtime must be avoided. What should the operator do?

- A. Stop the instance, snapshot the volume, and restore it as gp3
- B. Create a RAID 0 array with a second volume while the instance runs
- C. Modify the volume type to gp3 with higher IOPS using Elastic Volumes while it stays attached, knowing that each modification must complete before the next one and modifications are capped at four per rolling 24-hour period
- D. Enable EBS-optimised mode, which doubles the IOPS

### 27.

`high`

A database volume is restored from an EBS snapshot during a recovery test. The database starts, but the first reads are very slow for a long time. What explains it, and what removes the problem for the next restore?

- A. The snapshot was corrupted, so take a new one
- B. The instance type is too small, so resize it
- C. EBS encryption slows reads, so restore without encryption
- D. Blocks of a restored volume are fetched from S3 on first access; enable fast snapshot restore on the snapshot, or initialise the volume by reading every block

### 28.

`high`

Account A's bucket holds objects encrypted with SSE-KMS under a customer managed key in account A. The bucket policy grants a role in account B s3:GetObject, and that role's IAM policy allows s3:GetObject and kms:Decrypt on the key. The role still gets AccessDenied. What is missing?

- A. The bucket must be made public
- B. The KMS key policy in account A must allow account B (or its role) to use the key for kms:Decrypt
- C. Account B must create its own copy of the key
- D. Default encryption must be switched to SSE-S3 in account B

### 29.

`high`

On-premises servers connected over Site-to-Site VPN must resolve names in a Route 53 private hosted zone associated with a VPC. What should the network team set up?

- A. A Route 53 Resolver inbound endpoint in the VPC, with the on-premises DNS servers forwarding the zone's domain to its IP addresses
- B. A Route 53 Resolver outbound endpoint with a forwarding rule
- C. Make the hosted zone public
- D. A NAT gateway in front of the VPC's DNS server

### 30.

`high`

A website behind CloudFront is hit by a flood of requests from a small number of IP addresses. The team wants each IP limited to a set number of requests per 5 minutes, enforced at the edge. What should they do, and where?

- A. Add a NACL rule in the ALB's subnets in the origin Region
- B. Lower the CloudFront cache TTL
- C. Create an AWS WAF web ACL with CloudFront scope (managed in us-east-1) containing a rate-based rule, and associate it with the distribution
- D. Create a security group on the CloudFront distribution

---

## Answer key

These answers were verified against the current AWS documentation on 2026-12-17; each entry's `Source:` line is a live docs.aws.amazon.com URL. Corrections found during verification are noted in the affected entries. Log every miss with its domain and the misconception behind it.

**1. B.** New log groups default to "Never expire", so storage grows even with steady ingestion. Set a retention period, and export to S3 if logs must be kept longer but cheaply. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatchLogsConcepts.html.

**2. D.** GuardDuty analyses VPC Flow Logs, DNS logs and CloudTrail events against threat intelligence, without agents for that core detection. Inspector (B) scans for software vulnerabilities, and Config (A) checks configuration. Domain 4.
Source: https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html.

**3. A.** Drift detection compares each supported resource's live configuration with the template's expected values. Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html.

**4. C.** Surviving the loss of one AZ needs capacity in at least two AZs behind a load balancer. Two Regions (D) is more than the requirement asks for and costs more. Domain 2.
Source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/attach-load-balancer-asg.html.

**5. A.** Target tracking works like a thermostat: you set the target value, and Auto Scaling creates and manages the alarms. Domain 2.
Source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html.

**6. B.** Private hosted zones need both VPC attributes, enableDnsSupport and enableDnsHostnames, set to true. Resolution goes through the VPC's Route 53 Resolver, not through the internet (D). Domain 5.
Source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/hosted-zone-private-considerations.html.

**7. C.** A Config aggregator collects configuration and compliance data from several accounts and Regions, or from a whole organization, into one account. Domain 4.
Source: https://docs.aws.amazon.com/config/latest/developerguide/aggregate-data.html.

**8. D.** Image Builder pipelines build, test and distribute AMIs on a schedule, using components for the patching and the agent installation. DLM (B) automates snapshot and AMI *lifecycle* (retention), not builds. Domain 3.
Source: https://docs.aws.amazon.com/imagebuilder/latest/userguide/what-is-image-builder.html.

**9. C.** For a metric that only reports when something bad happens, no data means all is well, so treat missing data as `notBreaching`. Breaching (A) is right for the opposite case, a heartbeat metric whose silence is the problem, like the killswitch alarms at work. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html.

**10. A.** Composite alarms combine other alarms' states with AND, OR and NOT. Put the actions only on the composite alarm to cut the noise. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Create_Composite_Alarm.html.

**11. D.** Multi-AZ with automatic failover promotes a replica when the primary fails, and it needs at least one replica. Snapshots (A) restore data later but leave the cache down. Domain 2.
Source: https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/multi-az.html.

**12. B.** State Manager associations reapply a desired configuration on a schedule. Targeting by tag picks up new instances. Run Command (A) runs once. Domain 3.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/state-manager-about.html.

**13. C.** Canary means two steps: a percentage, a wait, then the rest. Linear (B) shifts equal increments at fixed intervals. A rolling update (D) isn't available with the CODE_DEPLOY controller. This is the kind of exact name the exam checks. Domain 3.
Source: https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html.

**14. A.** A permissions boundary sets the maximum: the effective permissions are the intersection of the identity policy and the boundary. Only s3:GetObject (and s3:PutObject) are in both. Domain 4.
Source: https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html.

**15. D.** An ALB returns 503 when the target group has no registered targets. If targets are registered but all unhealthy, the ALB fails open and still sends them traffic. Malformed responses (C) produce a 502. A request that reached the ALB had already resolved DNS (A). Domain 5.
Source: https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-troubleshooting.html.

**16. B.** Aurora Global Database replicates storage across Regions with typical lag under a second. A secondary cluster can be promoted in about a minute. Multi-AZ (C) doesn't survive the loss of a Region. Domain 2.
Source: https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html.

**17. A.** High-resolution custom metrics (StorageResolution 1) keep 1-second datapoints, and alarms on them can use 10- or 30-second periods. Detailed monitoring (B) only gives 1-minute EC2 metrics. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/publishingMetrics.html.

**18. C.** The agent writes with the instance role's credentials. Without logs:CreateLogGroup, CreateLogStream and PutLogEvents (all in CloudWatchAgentServerPolicy), nothing arrives. The agent's own log, `amazon-cloudwatch-agent.log`, shows the AccessDenied. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Agent-Credentials-Preference.html.

**19. D.** A CreationPolicy makes CloudFormation wait for a success signal (cfn-signal), up to a timeout, before marking the instance complete. DependsOn (A) only orders resource creation, and an instance counts as created as soon as it launches. Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/aws-attribute-creationpolicy.html.

**20. B.** The deployment circuit breaker detects a deployment that can't reach a steady state and, with rollback enabled, returns to the last completed deployment. It only applies to the rolling update (ECS) controller. Domain 3.
Source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-circuit-breaker.html.

**21. C.** Default encryption with SSE-KMS applies the key when the request doesn't name one. S3 Bucket Keys cut KMS calls, and therefore their cost. A bucket policy can also deny uploads that name another key. Since 2023, S3 encrypts new objects with SSE-S3 by default, but that isn't your own KMS key. Domain 4.
Source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingKMSEncryption.html.

**22. A.** Peering connections aren't transitive: traffic can't pass through VPC B. A transit gateway acts as a hub and scales better than a full mesh of peerings. Cross-account peering does exist, so B is wrong. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html.

**23. D.** A system status check failure means a problem on AWS's side. The recover action moves the instance to new hardware and keeps its ID, private IPs, Elastic IPs and metadata. Verification note 2026-12-17: the current EC2 documentation confirms two mechanisms — simplified automatic recovery (enabled by default on supported instances during launch) and CloudWatch action based recovery (the alarm-based approach this question asks about, configured after launch). Domain 1.
Source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-recover.html.

**24. B.** Organizations backup policies push backup plans to member accounts. Vault Lock in compliance mode becomes immutable after its cooling-off period, so even the root user can't delete the recovery points early. Domain 2.
Source: https://docs.aws.amazon.com/aws-backup/latest/devguide/vault-lock.html.

**25. A.** Without internet access, the agent needs interface endpoints for ssm and ssmmessages, plus ec2messages. Verification note 2026-12-17: the current Systems Manager documentation still lists ec2messages.region.amazonaws.com alongside ssm and ssmmessages as required outbound endpoints for Session Manager, so all three are needed here. The endpoint security group must allow 443 from the instances. Gateway endpoints only exist for S3 and DynamoDB (2). Session Manager needs no inbound port (4). Domain 3, with Domain 5 overlap.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-getting-started-privatelink.html.

**26. C.** Elastic Volumes changes type, size and IOPS on an attached, in-use volume. Verification note 2026-12-17: the current EBS documentation no longer states a fixed 6-hour wait between modifications; it says you must wait for each modification to reach the completed state before initiating another, and you may modify a volume up to four times within a rolling 24-hour period (the volume must be in-use or available). Domain 1 (performance).
Source: https://docs.aws.amazon.com/ebs/latest/userguide/ebs-modify-volume.html.

**27. D.** A volume restored from a snapshot loads each block from S3 the first time it's read. Fast snapshot restore pre-initialises volumes for chosen AZs (at a cost), or you can read every block first, for example with `fio` or `dd`. Domain 2.
Source: https://docs.aws.amazon.com/ebs/latest/userguide/ebs-fast-snapshot-restore.html.

**28. B.** Using a KMS key across accounts needs both sides: the key policy in the key's account must allow the other account, and the other account's IAM policy must allow the use. Here the key policy is the missing half. Domain 4.
Source: https://docs.aws.amazon.com/kms/latest/developerguide/key-policy-modifying-external-accounts.html.

**29. A.** An inbound endpoint lets DNS queries from outside (on-premises) into the VPC's Resolver, and so into its private hosted zones. Outbound endpoints (B) go the other way: from the VPC to on-premises DNS. Domain 5.
Source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resolver-forwarding-inbound-queries.html.

**30. C.** WAF for CloudFront is a global web ACL managed in us-east-1. A rate-based rule counts requests per IP (or another key) over a time window and blocks those above the limit. A NACL (A) acts at the origin, behind the edge, and only sees CloudFront's IP addresses. Domain 5.
Source: https://docs.aws.amazon.com/waf/latest/developerguide/waf-rule-statement-type-rate-based.html.
