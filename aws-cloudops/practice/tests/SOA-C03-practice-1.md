# SOA-C03 practice set 1

**What this is:** 30 original practice questions for the AWS Certified CloudOps Engineer – Associate (SOA-C03) exam. They're written for this study plan, not taken from AWS, and nobody at AWS has reviewed them.
**Domain split, by exam weight:** D1 Monitoring, logging, remediation and performance 7 · D2 Reliability and business continuity 6 · D3 Deployment, provisioning and automation 7 · D4 Security and compliance 5 · D5 Networking and content delivery 5.
**Difficulty split:** 8 low, 9 medium, 7 higher, 6 high, ordered from easy to hard, with the domains mixed as on the real exam.
**Rules:** closed book, 60 minutes, which is the real exam's pace of 2 minutes a question. One correct answer per question. The real exam also has multiple-response questions ("choose two"). Here they're written as numbered statements with combinations as the options, so each one still has a single letter.
**Answer key:** at the end, with the domain and the AWS documentation section to check. Log every miss with its domain and the misconception behind it.

---

## Questions

### 1.

`low`

An S3 bucket was deleted five days ago and nobody admits doing it. Which is the fastest way to find out which IAM identity deleted it?

- A. Read the bucket's S3 server access logs
- B. Run an AWS Config advanced query for the bucket's last configuration item
- C. Search CloudTrail event history for the DeleteBucket event and read its userIdentity
- D. Check the AWS Trusted Advisor security checks

### 2.

`low`

An EC2 instance in a private subnet can't download operating system updates from the internet. The subnet's route table sends 0.0.0.0/0 to an internet gateway, and the instance has no public IP address. What fixes it while keeping the instance private?

- A. Route 0.0.0.0/0 from the private subnet to a NAT gateway placed in a public subnet
- B. Attach an Elastic IP address to the instance
- C. Add an outbound rule for 0.0.0.0/0 to the instance's security group
- D. Create a gateway VPC endpoint for the internet

### 3.

`low`

The operations team needs an alarm on memory utilisation for a fleet of Linux EC2 instances. CloudWatch shows CPU, network and disk I/O metrics but no memory metric. What should they do?

- A. Enable detailed monitoring on the instances
- B. Install and configure the CloudWatch agent to collect memory metrics
- C. Enable VPC Flow Logs on the instances' subnets
- D. Turn on CloudWatch Container Insights for the account

### 4.

`low`

A company needs disaster recovery in a second Region for an internal application on EC2 and RDS. The business accepts an RPO of 12 hours and an RTO of 24 hours, and wants the lowest cost. Which strategy fits?

- A. Multi-site active/active
- B. Warm standby
- C. Pilot light
- D. Backup and restore, with backups copied to the second Region

### 5.

`low`

A CloudFormation stack update might replace a production database. Before executing it, an engineer wants to see exactly which resources would be added, modified or replaced. What should they use?

- A. A change set
- B. Drift detection
- C. Stack termination protection
- D. A stack policy

### 6.

`low`

An Auto Scaling group runs EC2 instances behind an Application Load Balancer. The ALB marks one instance as unhealthy because its application has hung, but the Auto Scaling group never replaces it. What is the most likely reason?

- A. The ALB's deregistration delay is too long
- B. The Auto Scaling group's cooldown period is still active
- C. The Auto Scaling group's health check type is EC2, so it ignores the load balancer's health checks
- D. Cross-zone load balancing is disabled

### 7.

`low`

An application on EC2 connects to an RDS for MySQL database. Security requires the database password to be stored encrypted and rotated automatically every 30 days, with as little custom code as possible. Which service fits best?

- A. Systems Manager Parameter Store with a SecureString parameter
- B. AWS Secrets Manager with managed rotation
- C. An encrypted environment variable in the EC2 user data
- D. An S3 object encrypted with SSE-KMS

### 8.

`low`

To save cost, a team wants development EC2 instances stopped automatically when their average CPU stays below 5% for one hour. They don't want to write or maintain code. What should they set up?

- A. A Lambda function triggered every hour by an EventBridge schedule
- B. An AWS Compute Optimizer recommendation
- C. A Trusted Advisor low-utilisation check
- D. A CloudWatch alarm on CPUUtilization with an EC2 "stop this instance" action

### 9.

`medium`

A CloudWatch alarm watches CPUUtilization with a period of 1 minute, the threshold "greater than 80", and 3 out of 5 datapoints to alarm. The last five datapoints, oldest first, are 85, 70, 90, 60 and 88. No datapoint is missing. What is the alarm state?

- A. OK, because the latest two datapoints don't both breach
- B. ALARM, because 3 of the 5 datapoints breach the threshold
- C. INSUFFICIENT_DATA, because the datapoints alternate
- D. It depends on how the alarm treats missing data

### 10.

`medium`

Instances in private subnets download large files from S3 in the same Region, and the NAT gateway's data processing charges have become the biggest item on the bill. What reduces this cost with the least effort?

- A. Enable S3 Transfer Acceleration on the bucket
- B. Move the instances to public subnets
- C. Create an S3 gateway VPC endpoint and add it to the private subnets' route tables
- D. Replace the NAT gateway with a second internet gateway

### 11.

`medium`

An RDS for PostgreSQL Multi-AZ DB instance deployment (one primary, one standby) is slowed down by heavy monthly reporting queries. What lets the reports run without loading the primary?

- A. Create a read replica and point the reporting tool at the replica's endpoint
- B. Point the reporting tool at the Multi-AZ standby
- C. Enable Performance Insights on the primary
- D. Reboot the instance with failover before each report run

### 12.

`medium`

A CloudFormation template defines an AWS::RDS::DBInstance. The team wants a final snapshot of the database to be kept if someone deletes the stack. What should they add to the resource?

- A. UpdateReplacePolicy: Retain
- B. A stack policy that denies Update:Delete
- C. Stack termination protection
- D. DeletionPolicy: Snapshot

### 13.

`medium`

An engineer with the AWS managed policy PowerUserAccess runs a deployment that creates an S3 bucket and a new IAM role. The bucket is created, but the role fails with AccessDenied. No SCP or permissions boundary applies. Why?

- A. Creating IAM roles requires MFA
- B. PowerUserAccess grants full access to most services but excludes IAM and Organizations management
- C. IAM is a global service, so the engineer must switch to us-east-1
- D. PowerUserAccess is read-only for every service except S3

### 14.

`medium`

The team wants an email whenever any EC2 instance in the account enters the stopped state, whether a person, a script or the operating system stopped it. What should they configure?

- A. An EventBridge rule matching "EC2 Instance State-change Notification" events with state "stopped", targeting an SNS topic
- B. A CloudWatch alarm on StatusCheckFailed for each instance
- C. A CloudTrail metric filter on StopInstances API calls
- D. An AWS Config rule that checks whether instances are running

### 15.

`medium`

A website runs behind an ALB in eu-west-1. If the ALB becomes unhealthy, users must automatically be sent to a static maintenance site hosted on S3. Which Route 53 configuration does this?

- A. Latency-based routing between the ALB and the S3 website
- B. Geolocation routing, with the S3 website as the default location
- C. Failover routing, with the ALB as primary (with a health check or target health evaluation) and the S3 website as secondary
- D. A multivalue answer record containing both endpoints

### 16.

`medium`

A company wants Systems Manager Patch Manager to patch 50 on-premises Linux servers as well as its EC2 fleet. Consider these statements: (1) Install the SSM Agent on each server. (2) Attach an EC2 instance profile to each on-premises server. (3) Create a hybrid activation and register each server with its activation code and ID. (4) Open inbound TCP 443 from AWS to each server. Which two are required?

- A. 1 and 2
- B. 2 and 4
- C. 3 and 4
- D. 1 and 3

### 17.

`medium`

An application writes its logs to a CloudWatch Logs log group. Operations wants an alarm when more than 10 lines containing "ERROR" are written within 5 minutes. What is the simplest way?

- A. Stream the log group to Kinesis Data Streams with a subscription filter, then count the errors in Lambda
- B. Create a metric filter on the log group that counts "ERROR" lines, then create an alarm on that metric
- C. Enable CloudTrail data events for CloudWatch Logs
- D. Export the log group to S3 every 5 minutes and query it with Athena

### 18.

`higher`

When an Auto Scaling group scales in, each terminating instance must first copy its application logs to S3, which takes up to 3 minutes. What makes the group wait for that?

- A. A lifecycle hook for the instance-terminating transition, completed by the instance once the upload is finished
- B. Scale-in protection on all instances
- C. A longer default cooldown on the group
- D. Changing the termination policy to OldestInstance

### 19.

`higher`

A security baseline (a CloudTrail trail, an AWS Config recorder and an SNS topic) must be deployed to all 40 accounts in an AWS Organization, and to any account added later, without manual steps per account. What should the team use?

- A. One CloudFormation stack per account, deployed by a pipeline
- B. AWS Config conformance packs in the management account only
- C. CloudFormation StackSets with service-managed permissions and automatic deployment enabled
- D. Systems Manager State Manager associations

### 20.

`higher`

An ECS service on Fargate uses the rolling update deployment type. It has desired count 4, minimumHealthyPercent 100 and maximumPercent 200. A new task definition revision is deployed. What does ECS do?

- A. Stops all 4 old tasks, then starts 4 new ones
- B. Stops 2 old tasks first, then starts 2 new ones, and repeats
- C. Starts 1 new task at a time and never runs more than 5 tasks
- D. Starts up to 4 new tasks (up to 8 in total), then stops old tasks as new ones become healthy

### 21.

`higher`

A web server's security group allows inbound TCP 443 from 0.0.0.0/0, and clients time out. VPC Flow Logs show the inbound request as ACCEPT and the server's outbound response as REJECT. What is the most likely cause?

- A. The security group has no outbound rule for the response
- B. The subnet's network ACL doesn't allow outbound traffic to the clients' ephemeral ports (1024–65535)
- C. The route table has no route to the internet gateway
- D. The instance's OS firewall drops inbound 443

### 22.

`higher`

An existing EC2 instance has an unencrypted EBS data volume. Compliance now requires it to be encrypted with a KMS key. What is the correct approach?

- A. Snapshot the volume, copy the snapshot with encryption enabled, create a new volume from the encrypted copy, then swap the volumes
- B. Modify the volume and switch on encryption in place
- C. Enable EBS encryption by default, which encrypts existing volumes
- D. Turn on S3 default encryption for the bucket that stores EBS snapshots

### 23.

`higher`

An AWS Config managed rule reports S3 buckets that allow public read access. Security wants any such bucket fixed automatically within minutes, with no custom code. What should they configure?

- A. A GuardDuty finding that triggers an S3 Block Public Access change
- B. CloudTrail Insights on the bucket policy API calls
- C. Automatic remediation on the Config rule, using a Systems Manager Automation runbook that disables public access
- D. A Trusted Advisor check with automatic refresh

### 24.

`higher`

For disaster recovery, new objects in an S3 bucket in eu-west-1 must be copied to a bucket in eu-central-1, and the business wants a predictable replication time, with most objects replicated within 15 minutes. What meets this?

- A. A lifecycle rule that moves objects to the other Region after one day
- B. Same-Region Replication with an extra lifecycle rule
- C. S3 Transfer Acceleration on both buckets
- D. Cross-Region Replication with S3 Replication Time Control, with versioning enabled on both buckets

### 25.

`high`

A command must be run once on 200 EC2 instances without SSH. The output must be saved centrally. No more than 10% of the instances may run it at a time, and the run must stop if more than 5 instances fail. What fits best?

- A. Systems Manager Session Manager, opening one session per instance
- B. Systems Manager Run Command with a concurrency limit of 10%, an error threshold of 5, and output sent to S3
- C. A State Manager association applied on a schedule
- D. An EC2 user data script followed by a reboot of every instance

### 26.

`high`

An RDS for MySQL instance on gp2 storage shows high read latency at peak. CPU is around 30%, ReadIOPS has flattened at a fixed level, and the BurstBalance metric drops to 0 during the peak. What is the best fix?

- A. Move to a larger instance class with more vCPUs
- B. Convert the deployment to Multi-AZ
- C. Change the storage to gp3 and provision enough IOPS for the peak, or switch to Provisioned IOPS storage
- D. Enable Performance Insights

### 27.

`high`

A bug overwrote items in a DynamoDB table 40 minutes ago. Point-in-time recovery is enabled. What happens when the team restores to a point just before the bug?

- A. DynamoDB creates a new table with the data from that point; the application must be pointed at it, or the data copied back
- B. The existing table is rolled back in place
- C. The restore fails, because PITR only covers the last 30 minutes
- D. DynamoDB needs an on-demand backup taken before the bug to restore anything

### 28.

`high`

A CloudFormation stack is in UPDATE_ROLLBACK_FAILED because someone deleted one of its resources by hand during a failed update. The team wants the stack back in a working state without deleting it. What should they do?

- A. Delete the stack and redeploy it
- B. Run drift detection, which repairs the stack
- C. Run the same update again
- D. Continue the update rollback, skipping the resource that no longer exists

### 29.

`high`

An ACM certificate requested in ACM and used on an ALB expires in 20 days. Its renewal status is "Pending validation", and it was validated by email when it was issued. Why hasn't ACM renewed it automatically?

- A. ACM never renews certificates that are attached to load balancers
- B. Renewing an email-validated certificate needs the domain owner to approve the renewal email
- C. The certificate must be moved to us-east-1 for renewal
- D. ACM only renews certificates 1 day before they expire

### 30.

`high`

A CloudFront distribution serves a website from an S3 bucket. Users can still bypass CloudFront and download objects straight from the bucket URL. The bucket must accept requests only through this distribution. What should the team do?

- A. Make the bucket public and add a WAF rule on the bucket
- B. Enable S3 Transfer Acceleration and turn off the website endpoint
- C. Configure origin access control (OAC) on the distribution and a bucket policy that allows only the CloudFront service principal for that distribution, with public access blocked
- D. Use signed URLs on the bucket's website endpoint

---

## Answer key

These answers were verified against the current AWS documentation on 2026-12-17; each entry's `Source:` line is a live docs.aws.amazon.com URL. Corrections found during verification are noted in the affected entries. Log every miss with its domain and the misconception behind it.

**1. C.** CloudTrail event history keeps 90 days of management events for free, and DeleteBucket is a management event. Its userIdentity names the caller. Server access logs (A) are written to a bucket and record requests, which makes them slow and incomplete for this. Config (B) shows what changed, but the who comes from CloudTrail. Domain 4.
Source: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events-console.html.

**2. A.** A private instance reaches the internet through a NAT gateway in a public subnet, and the private subnet routes 0.0.0.0/0 to it. An internet gateway route only works for instances with a public IP, which would make them public. Gateway endpoints (D) exist only for S3 and DynamoDB. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-working-with.html.

**3. B.** Memory and disk-space usage happen inside the operating system, so EC2 can't see them from the hypervisor. The CloudWatch agent publishes them, for example `mem_used_percent`. Detailed monitoring (A) only changes the period from 5 minutes to 1 minute. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Install-CloudWatch-Agent.html.

**4. D.** Loose targets (hours to a day) mean backup and restore, the cheapest strategy: copy the backups to the other Region (with AWS Backup cross-Region copy, for example) and rebuild when needed. Pilot light, warm standby and multi-site cost progressively more for faster recovery. Domain 2.
Source: https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/plan-for-disaster-recovery-dr.html.

**5. A.** A change set shows the proposed changes, including whether each resource would be replaced, before anything happens. Drift detection (B) compares the stack with live resources, not with a new template. Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-changesets.html.

**6. C.** With health check type EC2, the group only replaces instances that fail EC2 status checks. Set it to ELB so that load balancer health checks count too. Domain 2.
Source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/healthcheck.html.

**7. B.** Secrets Manager stores secrets encrypted with KMS and has managed rotation for RDS credentials, with no Lambda to write. A SecureString in Parameter Store (A) is encrypted but has no built-in rotation. Domain 4.
Source: https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html.

**8. D.** CloudWatch alarms can run EC2 actions directly: stop, terminate, reboot or recover. Here that's CPUUtilization below 5% over one hour, for example 12 periods of 5 minutes. A (Lambda) works, but it's code to maintain. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/US_AlarmAtThresholdEC2.html.

**9. B.** "M out of N" counts breaching datapoints anywhere in the last N periods: here 85, 90 and 88 are above 80, so 3 of 5 → ALARM. They don't have to be consecutive. D is a trap: missing-data treatment only matters when datapoints are missing. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html.

**10. C.** A gateway endpoint for S3 adds a route to S3 in the route tables, so the traffic bypasses the NAT gateway. Gateway endpoints have no hourly or data charge. Transfer Acceleration (A) speeds up long-distance uploads and costs extra. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html.

**11. A.** In a Multi-AZ DB *instance* deployment, the standby only exists for failover and can't serve reads. A read replica is a separate, readable copy with its own endpoint. Watch out: a Multi-AZ DB *cluster* deployment does have readable standby DB instances, so read the wording carefully. Verified against the current RDS docs on 2026-12-17. Domain 2.
Source: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html.

**12. D.** DeletionPolicy controls what happens to the resource when the stack deletes it. `Snapshot` takes a final snapshot. UpdateReplacePolicy (A) only applies when an update replaces the resource. Termination protection (C) blocks deleting the stack at all, which isn't what was asked. Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/aws-attribute-deletionpolicy.html.

**13. B.** PowerUserAccess allows everything except most IAM and Organizations actions. It keeps a few exceptions, such as creating service-linked roles and listing roles. So the bucket succeeds and the role fails partway through the apply. Domain 4.
Source: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/PowerUserAccess.html.

**14. A.** EC2 sends a state-change event to EventBridge for every transition, however it was caused. A CloudTrail filter on StopInstances (C) misses stops that don't go through that API, such as a shutdown from inside the OS. Domain 1.
Source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/monitoring-instance-state-changes.html.

**15. C.** Failover routing answers with the primary record while it's healthy and with the secondary when it isn't. For an alias to an ALB, "evaluate target health" can stand in for a separate health check. Domain 5.
Source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover.html.

**16. D.** On-premises servers become managed nodes through a hybrid activation: install the SSM Agent and register it with the activation code and ID. The activation names an IAM service role for the servers. Instance profiles (2) only exist for EC2. The agent connects out to Systems Manager over 443, so no inbound port is needed (4). Domain 3.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/hybrid-activation-managed-nodes.html.

**17. B.** A metric filter turns matching log lines into a CloudWatch metric, and you alarm on it like any other metric. Here that's Sum > 10 over one 5-minute period. A and D work but are far more complex. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CreateMetricFilterProcedure.html.

**18. A.** A lifecycle hook holds the instance in `Terminating:Wait` until it's completed or times out (1 hour by default). Scale-in protection (B) stops the instance being chosen at all. Domain 2.
Source: https://docs.aws.amazon.com/autoscaling/ec2/userguide/lifecycle-hooks.html.

**19. C.** StackSets with service-managed permissions use Organizations to deploy to target OUs. Automatic deployment adds the stack to accounts that join later. Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/what-is-cfnstacksets.html.

**20. D.** minimumHealthyPercent 100 means ECS may never drop below 4 running healthy tasks, and maximumPercent 200 lets it run up to 8. So it starts new tasks first, then drains the old ones. (With maximumPercent 100 instead, ECS must stop old tasks before it can start new ones.) Domain 3.
Source: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html.

**21. B.** Security groups are stateful, so the response to an allowed inbound request is always allowed (A is wrong). Network ACLs are stateless: the response goes out to the client's ephemeral port and needs its own outbound rule. An inbound ACCEPT with an outbound REJECT is the classic Flow Logs pattern for this. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/userguide/flow-log-records.html.

**22. A.** An existing volume can't be encrypted in place. You go through a snapshot: copy it with encryption (or create an encrypted volume directly from the snapshot), then swap the volumes. Encryption by default (C) only affects new volumes. Domain 4.
Source: https://docs.aws.amazon.com/ebs/latest/userguide/ebs-encryption.html.

**23. C.** Config rules can have automatic remediation actions, which are Systems Manager Automation runbooks, for example AWS-DisableS3BucketPublicReadWrite. Domain 1 (remediation) with Domain 4 overlap.
Source: https://docs.aws.amazon.com/config/latest/developerguide/setup-autoremediation.html.

**24. D.** Cross-Region Replication needs versioning on both buckets. Replication Time Control adds an SLA: the current S3 documentation states RTC replicates most objects in seconds and 99.9 percent of objects within 15 minutes (verification note 2026-12-17: earlier materials said 99.99%; the docs now say 99.9 percent), with replication metrics. Existing objects aren't replicated by default, which is what S3 Batch Replication is for. Domain 2.
Source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-time-control.html.

**25. B.** Run Command is for one-off commands at scale. Its rate controls are concurrency (a number or a percentage) and an error threshold, and it can send output to S3 or CloudWatch Logs. State Manager (C) keeps a configuration in place on a schedule rather than running something once. Domain 3.
Source: https://docs.aws.amazon.com/systems-manager/latest/userguide/run-command.html.

**26. C.** gp2 IOPS come from a baseline (3 IOPS per GiB) plus burst credits. BurstBalance at 0 and a flat ReadIOPS mean the volume is throttled at its baseline. gp3 or io1/io2 let you set IOPS independently of size. CPU isn't the bottleneck (A), and Performance Insights (D) only diagnoses. Domain 1 (performance).
Source: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_Storage.html.

**27. A.** A PITR restore always creates a new table. You then repoint the application or copy the needed items back. PITR covers up to the last 35 days: the recovery period is configurable between 1 and 35 days (default 35) — verified against the current docs on 2026-12-17. Domain 2.
Source: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/PointInTimeRecovery.html.

**28. D.** ContinueUpdateRollback can skip resources that can no longer roll back (ResourcesToSkip) and brings the stack back to UPDATE_ROLLBACK_COMPLETE. Drift detection (B) only reports differences and repairs nothing. Domain 3.
Source: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-continueupdaterollback.html.

**29. B.** DNS-validated ACM certificates renew automatically while the CNAME record stays in place and the certificate is in use; for email-validated certificates the current ACM documentation says ACM "will send you email notices when expiration is approaching" instead of renewing automatically, so someone must act on them. Imported certificates are never renewed by ACM at all. Verified against the current docs on 2026-12-17. Domain 4.
Source: https://docs.aws.amazon.com/acm/latest/userguide/acm-renewal.html.

**30. C.** Origin access control signs CloudFront's requests to S3. The bucket policy then allows only `cloudfront.amazonaws.com` for that distribution (an `AWS:SourceArn` condition), and Block Public Access stays on. OAC replaces the older origin access identity (OAI). Domain 5.
Source: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html.
