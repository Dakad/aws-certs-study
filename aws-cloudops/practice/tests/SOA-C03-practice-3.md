# SOA-C03 practice set 3

**What this is:** 30 more original practice questions for the AWS Certified CloudOps Engineer – Associate (SOA-C03) exam. They target the coverage blanks flagged in `coverage.md` (SQS/DLQ, Step Functions, RDS Proxy, Managed Prometheus, Synthetics, Contributor Insights, Container Insights, cross-account observability, X-Ray, CDK, Service Catalog, RAM, Trusted-Advisor-adjacent governance, Shield, IAM Identity Center, Access Analyzer, ExternalId, Control Tower, Client VPN, egress-only IGW, Transit Gateway, NLB, PrivateLink, ElastiCache sizing, subnet sizing, EventBridge archive/replay) and none of them repeats a topic from sets 1–2. They're written for this study plan, not taken from AWS, and nobody at AWS has reviewed them.
**Domain split, by exam weight:** D1 Monitoring, logging, remediation and performance 7 · D2 Reliability and business continuity 6 · D3 Deployment, provisioning and automation 7 · D4 Security and compliance 5 · D5 Networking and content delivery 5.
**Difficulty split:** 8 low, 9 medium, 7 higher, 6 high, ordered from easy to hard, with the domains mixed as on the real exam.
**Rules:** closed book, 60 minutes, which is the real exam's pace of 2 minutes a question. One correct answer per question. Multiple-response questions would be written as numbered statements with combinations as the options; this set has none.
**Answer key:** at the end, with the domain and the AWS documentation section to check. Log every miss with its domain and the misconception behind it.

---

## Questions

### 1.

`low`

Remote employees need secure access to application endpoints that run in private subnets of a company VPC. The company does not want to buy, patch, or operate VPN appliance hardware. Which service provides managed remote access for individual users?

- A. AWS Client VPN
- B. AWS Site-to-Site VPN
- C. VPC peering
- D. AWS Transit Gateway

### 2.

`low`

A company runs an internet-facing API behind an Application Load Balancer and CloudFront. The security team wants baseline DDoS protection with no additional cost and no configuration project. What do they already have?

- A. AWS Shield Standard, provided automatically at no extra charge
- B. AWS Shield Advanced, free for the first year
- C. AWS WAF with all managed rule groups, free
- D. AWS Network Firewall, enabled by default on new VPCs

### 3.

`low`

An on-premises application writes files to a local file share. The company wants that share backed by Amazon S3: frequently read files served from a local cache for low latency, while the complete dataset persists in S3. Which service fits?

- A. AWS Storage Gateway in S3 File Gateway mode (cached volume)
- B. Amazon FSx for Windows File Server
- C. Amazon Elastic File System (EFS)
- D. AWS Backup

### 4.

`low`

A team wants to define its infrastructure with loops, conditionals, and reusable components in a general-purpose programming language such as TypeScript or Python, and then deploy it with CloudFormation. What is the AWS CDK?

- A. A framework whose code is synthesized into CloudFormation templates that CloudFormation deploys
- B. A command-line tool that replaces CloudFormation as the deployment engine
- C. A managed service that runs the infrastructure as containers
- D. A linter that validates hand-written JSON templates

### 5.

`low`

A public REST API shows no errors in its server-side metrics during quiet hours, but users still report intermittent failures at those times. The team wants to detect endpoint availability and latency problems proactively, even when no real customer traffic arrives. What should they add?

- A. CloudWatch Synthetics canaries that call the API on a schedule, with an alarm on the canary metrics
- B. A CloudWatch alarm on the load balancer's 5XX count
- C. VPC Flow Logs on the subnets
- D. An Elastic Load Balancing health check on the target group

### 6.

`low`

A web tier posts orders that a worker tier processes. During sale spikes the workers fall behind and the web tier starts timing out while waiting. The team wants the tiers decoupled so order submission succeeds even when workers are slow, and no order is silently lost. What should they add?

- A. An Amazon SQS standard queue between the tiers; workers poll it and delete each message after processing
- B. An Elastic IP address per worker instance
- C. An Amazon SNS topic that pushes each order to every worker
- D. A larger Application Load Balancer

### 7.

`low`

Instances with IPv6 addresses in private subnets must initiate outbound connections to the internet over IPv6, but the internet must never be able to initiate inbound connections to them. Which VPC component provides outbound-only internet access for IPv6?

- A. An egress-only internet gateway
- B. An internet gateway
- C. A NAT gateway
- D. A gateway VPC endpoint

### 8.

`low`

A company with 12 AWS accounts wants employees to sign in once with their corporate identity and reach only the accounts and permission levels their job requires, without creating IAM users in every account. What should the company use?

- A. AWS IAM Identity Center with permission sets assigned to users or groups
- B. One IAM user per employee, replicated into all 12 accounts
- C. An S3 bucket policy per account naming the employees
- D. Route 53 Resolver rules per account

### 9.

`medium`

A team runs self-managed Prometheus on EC2, scraping metrics from a Kubernetes cluster. Local disk retention is short, and operating the time-series database is a burden. The team wants longer retention, PromQL queries, and no database to run. What should they add?

- A. An Amazon Managed Service for Prometheus workspace, with the existing Prometheus remote-writing to it and PromQL queries run against the workspace
- B. The CloudWatch agent publishing the metrics as embedded metric format logs
- C. AWS X-Ray active tracing on the cluster
- D. CloudWatch Logs Insights queries over the scrape output

### 10.

`medium`

Workers on an Amazon SQS standard queue crash repeatedly on one malformed message. The message is retried forever, burying the queue in redeliveries. The team wants poison messages isolated for diagnosis while normal processing continues. What should they configure?

- A. A dead-letter queue with a redrive policy whose `maxReceiveCount` moves the message after a set number of receives, plus a CloudWatch alarm on the dead-letter queue
- B. A longer visibility timeout on the source queue
- C. A lifecycle policy that deletes messages older than one hour
- D. A FIFO queue with content-based deduplication

### 11.

`medium`

Several applications publish custom events, and each event must reach only the Lambda function or queue responsible for it, chosen by the event's `source` and `detail-type`. The team does not want one event bus per application. What provides the routing?

- A. EventBridge rules with event pattern filters on the event bus
- B. One SNS topic per application, fanned out to all targets
- C. Separate AWS accounts per application
- D. CloudTrail trails per application

### 12.

`medium`

A company has 30 VPCs across three Regions plus an on-premises network reached over Direct Connect, and needs controlled full connectivity between them. A full mesh of VPC peering connections is not scaling: peering is non-transitive and the connection count grows quadratically. What provides the hub?

- A. AWS Transit Gateway: attach the VPCs and the Direct Connect gateway, peer transit gateways between Regions, and use transit gateway route tables to control routing
- B. More VPC peering connections between every pair of VPCs
- C. An internet gateway in each VPC
- D. Interface VPC endpoints in each VPC

### 13.

`medium`

An auditor asks for a list of resources in the organization that are shared with entities outside the company's AWS accounts and organization, and for IAM roles whose granted access is never used. Which service answers both questions?

- A. IAM Access Analyzer, using its external access findings and unused access analyzers
- B. AWS Config conformance packs
- C. AWS Trusted Advisor
- D. Amazon GuardDuty

### 14.

`medium`

Thousands of short-lived Lambda functions each open their own connections to an Amazon Aurora cluster. At peak, the database runs out of `max_connections` and slows down. The team cannot change how the applications open connections. What reduces the connection load on the database?

- A. Put Amazon RDS Proxy in front of the cluster so it pools and multiplexes the connections
- B. Scale the Aurora instance to a larger class
- C. Add an Aurora read replica
- D. Add an ElastiCache cluster in front of the database

### 15.

`medium`

A log group receives millions of events per hour. Operations wants a continuously maintained, real-time view of the top-N contributor IP addresses generating errors, as a time series, without writing ad-hoc queries each time. What provides this?

- A. CloudWatch Contributor Insights rules on the log group
- B. A Logs Insights query run once a day
- C. One CloudWatch metric filter per IP address
- D. The X-Ray service graph

### 16.

`medium`

Developers keep deploying infrastructure that violates company standards. The company wants approved, preconfigured infrastructure offerings that developers launch themselves, with governance over what can be created. What should the company use?

- A. AWS Service Catalog: portfolios of products built from CloudFormation templates, with launch role constraints
- B. CloudFormation StackSets alone
- C. AWS Backup plans
- D. Systems Manager State Manager associations

### 17.

`medium`

A legacy TCP-based protocol service runs on EC2, terminating TLS on the service hosts themselves. The application must see each real client source IP address for allowlisting. Which load balancer type fits, and what is the relevant setting?

- A. A Network Load Balancer; client IP preservation is enabled by default for instance ID target groups, and cannot be disabled for UDP-family target groups
- B. An Application Load Balancer; the targets read the client address from the X-Forwarded-For header
- C. A Gateway Load Balancer; the targets read the client address from the GENEVE header
- D. A Classic Load Balancer; the client address appears in the access logs

### 18.

`higher`

A team wants an alarm on a custom business metric whose normal range shifts with the business cycle, without hand-tuning static thresholds every season. What does CloudWatch anomaly detection provide?

- A. A machine-learning model generates a band of expected values for the metric; the alarm triggers when the metric moves outside that band, above, below, or both, with no static threshold
- B. CloudWatch rewrites the alarm's static threshold automatically once per month
- C. CloudWatch runs synthetic canaries against the metric's source
- D. A composite alarm combines the metric with its own history using AND logic

### 19.

`higher`

An ElastiCache (Redis OSS-compatible) cache shows a rising number of evictions, a falling cache hit rate, and increasing load on the backend database. The team wants to reduce evictions and keep popular data cached, with the least operational overhead. What should they do?

- A. Modify the cluster to a larger node type, which increases the memory available for cached items
- B. Decrease the TTL configured on cached items
- C. Add read replicas to the replication group
- D. Migrate the cache to a different engine family

### 20.

`higher`

A central network account owns the VPCs and subnets; workload accounts must launch their instances into those shared subnets, without VPC peering and without duplicating the network per account. Which mechanism enables this?

- A. AWS Resource Access Manager (RAM): share the `ec2:Subnet` resource type with the workload accounts or an organization/OU, so they can create ENIs in the shared subnets
- B. One VPC peering connection per workload account
- C. IAM cross-account roles alone; subnets become usable automatically
- D. CloudFormation StackSets deployed into each workload account

### 21.

`higher`

A SaaS vendor serves customers from other AWS accounts. Customers must reach the vendor's API privately — with no internet gateway, NAT device, public IP, or VPN on either side, and no VPC peering between vendor and customer. What does the vendor expose, and what does each customer create?

- A. The vendor creates a VPC endpoint service backed by a Network Load Balancer; each customer creates an interface VPC endpoint that connects to that endpoint service
- B. The vendor exposes a public Network Load Balancer behind WAF; customers connect through their own NAT gateway
- C. Each customer attaches a Transit Gateway to the vendor's account
- D. The vendor establishes one Site-to-Site VPN connection per customer

### 22.

`higher`

A company grants a third-party consultant access to its account through a cross-account IAM role. The consultant also serves other customers who might try to assume the same role shape. What control in the role's trust policy addresses the confused deputy problem for this grant?

- A. An ExternalId condition that the consultant must present when assuming the role, designating that the role may only be assumed for this company
- B. An MFA requirement on the consultant's identity
- C. An SCP that denies `sts:AssumeRole`
- D. A permissions boundary on the role

### 23.

`higher`

A central monitoring account must display metrics, logs, and alarms from several source accounts in one Region as if the telemetry were native to it. What does CloudWatch provide for this?

- A. CloudWatch cross-account observability: link the source accounts (individually or through AWS Organizations), then view and alarm on the shared telemetry from the monitoring account
- B. CloudTrail event selectors that copy metrics between accounts
- C. Cross-Region replication of the log groups
- D. An AWS Config aggregator in the monitoring account

### 24.

`higher`

A Lambda function consumes an Amazon SQS standard queue through an event source mapping. The function throws an unhandled exception while processing a batch; nine messages in the batch were processed successfully but were not individually acknowledged. What happens by default, and what prevents the successful messages from being reprocessed?

- A. By default the whole batch becomes visible again and may be processed again; implementing partial batch responses lets the function acknowledge the successful items and return only the failures
- B. SQS automatically deletes the nine successfully processed messages once the invocation fails
- C. The failing message is moved to a dead-letter queue immediately, and the batch is discarded
- D. Lambda creates a replacement queue for the failed messages

### 25.

`high`

An ECS deployment runs tasks on both Fargate and EC2. The team wants cluster-, service-, task-, and container-level CPU and memory metrics plus the raw performance logs, all in CloudWatch, with alarms on them. What should they enable?

- A. CloudWatch Container Insights for Amazon ECS, which collects performance log events in embedded metric format and creates the aggregated CloudWatch metrics and log group
- B. Detailed monitoring on the EC2 instances only
- C. X-Ray active sampling on every task
- D. VPC Flow Logs on the cluster subnets

### 26.

`high`

A payments workflow runs on AWS Step Functions. Each execution must run exactly once, may take hours, and must be auditable from its full execution history. Which workflow type fits, and on what grounds?

- A. A Standard workflow: exactly-once execution model, runs up to one year, execution history retrievable for 90 days, billed per state transition
- B. An Express workflow: at-least-once model, runs up to five minutes, billed per execution, duration, and memory
- C. An Express workflow, because its at-least-once model guarantees each payment is processed
- D. Either type; the workflow type can be changed after creation if the business requirements change

### 27.

`high`

A CloudFormation stack that launches an Auto Scaling group fails partway: some instances create, then resource creation fails because the private subnets run out of available IPv4 addresses. The subnets were sized for a small pilot and never resized. What is the correct fix?

- A. Plan subnet sizing: use larger subnet CIDR blocks (or add a secondary CIDR block to the VPC and add subnets from it), remembering that each instance and ENI consumes an address from its subnet's range
- B. Increase the EC2 instance type so fewer instances are needed
- C. Enable stack termination protection and redeploy
- D. Run drift detection on the stack

### 28.

`high`

A company onboards new AWS accounts every week. Every account must arrive preconfigured with the same guardrails, central logging, and approved product portfolios, with no manual per-account setup. What provides this governed multi-account environment?

- A. An AWS Control Tower landing zone, whose guardrails and baselines orchestrate AWS Organizations, Service Catalog, and IAM Identity Center to set up and govern the accounts
- B. A runbook that an administrator executes manually in each new account
- C. AWS Config conformance packs enabled from the management account only
- D. AWS Trusted Advisor checks reviewed weekly

### 29.

`high`

Latency spikes appear intermittently in a chain of microservices behind an ALB. Server-level CPU metrics look normal, and per-service logs show no errors. The team needs to see where each request spends its time across the services and identify the slow segment. What should they instrument?

- A. AWS X-Ray: service segments grouped into traces, viewed as a service graph and trace details, with sampling and filter expressions to find slow or errored requests
- B. More CloudWatch alarms on CPUUtilization
- C. VPC Flow Logs on every subnet
- D. ELB access logs alone, with no tracing

### 30.

`high`

A bug in an event consumer mishandled every event for two days before it was fixed. The producers cannot be changed to resend, and no dead-letter queue was configured. The team wants to reprocess exactly the events from the outage window. What should have been in place?

- A. An EventBridge archive on the event bus, retaining events so they can be replayed to the targets after the fix
- B. A longer SQS visibility timeout on the consumer's queue
- C. A CloudTrail event data store covering the window
- D. An AWS Config snapshot of the consumer's state

---

## Answer key

These answers were verified against the current AWS documentation on 2026-12-19; each entry's `Source:` line is a live docs.aws.amazon.com URL. Log every miss with its domain and the misconception behind it.

**1. A.** Client VPN is a managed, client-based VPN (OpenVPN-based) that lets individual users reach AWS resources from any location; each connection gets a client IP and traffic enters the VPC through Client VPN network interfaces. Site-to-Site VPN (B) connects entire on-premises networks, not individual remote users; peering (C) and Transit Gateway (D) connect VPCs and networks to each other, not users to them. Domain 5.
Source: https://docs.aws.amazon.com/vpn/latest/clientvpn-admin/what-is.html.

**2. A.** Shield Standard is provided automatically and at no extra charge with AWS usage, giving baseline detection and mitigation for DDoS attacks on the infrastructure. Shield Advanced (B) is a paid subscription with additional detection, mitigation, and response capabilities; WAF (C) and Network Firewall (D) must be configured and are not free-by-default. Domain 4.
Source: https://docs.aws.amazon.com/waf/latest/developerguide/ddos-overview.html.

**3. A.** S3 File Gateway presents an NFS or SMB file interface into S3 and caches frequently accessed data locally, so the application keeps low-latency file access while S3 holds the durable dataset. FSx for Windows (B) is a file server service in AWS, not an on-premises cache over S3; EFS (C) is an AWS-native file system; AWS Backup (D) protects data, it doesn't serve files. Domain 2.
Source: https://docs.aws.amazon.com/filegateway/latest/files3/what-is-file-s3.html.

**4. A.** The CDK lets you define infrastructure with constructs in TypeScript, Python, Java, C#, and Go; the code synthesizes into CloudFormation templates, and CloudFormation does the provisioning — rollback and all. It is not a replacement deployment engine (B) nor a container service (C). Domain 3.
Source: https://docs.aws.amazon.com/cdk/v2/guide/home.html.

**5. A.** Canaries are configurable scripts that run on a schedule (as often as once per minute) and follow the same routes as a customer, so availability and latency problems are discovered before customers report them; canary results publish CloudWatch metrics that can drive alarms. An alarm on 5XX counts (B) only reacts to traffic that actually arrives; Flow Logs (C) and ELB health checks (D) don't simulate client behavior. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Synthetics_Canaries.html.

**6. A.** A standard queue buffers orders between the tiers: producers keep accepting work while consumers lag, and messages are durably stored until a consumer deletes them after processing. Standard queues deliver at-least-once, so workers must be idempotent and must delete messages only after successful processing. SNS (C) pushes to subscribers and doesn't buffer for slow consumers the way a queue does; an EIP per worker (B) and a bigger ALB (D) don't decouple the tiers. Domain 2.
Source: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/Welcome.html.

**7. A.** An egress-only internet gateway allows outbound IPv6 communication to the internet and prevents the internet from initiating connections to the instances; it is for IPv6 traffic only. A NAT gateway (C) is the IPv4 equivalent; an internet gateway (B) is bidirectional; gateway endpoints (D) exist only for S3 and DynamoDB. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/userguide/egress-only-internet-gateway.html.

**8. A.** IAM Identity Center is the workforce single sign-on solution: one federation point, centralized permission sets for job functions provisioned across accounts, and an access portal — no per-account IAM users required. Replicating IAM users (B) is exactly the admin burden it removes; bucket policies (C) and Resolver rules (D) don't provide identity federation. Domain 4.
Source: https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html.

**9. A.** Amazon Managed Service for Prometheus is a serverless, Prometheus-compatible service: ingest with the same data model and PromQL, automatic scaling, and workspace retention (150 days by default, adjustable up to three years). The other options change what is collected, not where the metrics are stored and queried. Domain 1.
Source: https://docs.aws.amazon.com/prometheus/latest/userguide/what-is-Amazon-Managed-Service-Prometheus.html.

**10. A.** A redrive policy's `maxReceiveCount` is the number of times a consumer can receive a message before SQS moves it to the dead-letter queue; the DLQ must be in the same account and Region as the source, and an alarm on its metrics (for example ApproximateAgeOfOldestMessage) surfaces poison messages. A longer visibility timeout (B) only delays redelivery; retention-based deletion (C) loses messages; FIFO (D) changes ordering guarantees, not poison-message handling. Domain 2.
Source: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html.

**11. A.** Each rule is associated with an event bus and evaluates incoming events against its event pattern; matching events are delivered to the rule's targets. Pattern filtering on `source` and `detail-type` is the content-based routing mechanism; SNS fan-out (B) would deliver every event to every subscriber, and separate accounts (C) or trails (D) don't route application events. Domain 3.
Source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-bus.html.

**12. A.** Transit Gateway is a network transit hub that interconnects VPCs and on-premises networks; attachments (VPC, Direct Connect gateway, peering, appliance) and transit gateway route tables control which networks can reach which, and inter-Region peering connects gateways across Regions. Peering meshes (B) are non-transitive and grow quadratically; internet gateways (C) and endpoints (D) don't provide private inter-network routing. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html.

**13. A.** IAM Access Analyzer provides external access analyzers that identify resources shared with entities outside your accounts/organization, and unused access analyzers that identify access never used; it also validates policies and can generate them from CloudTrail activity. Config (B) tracks configuration, Trusted Advisor (C) checks best practices, and GuardDuty (D) detects threats — none answers "what is shared externally and what is unused". Domain 4.
Source: https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html.

**14. A.** RDS Proxy handles the connection management between applications and the database: it pools and multiplexes connections, reducing the memory and CPU the database spends on connections, and its infrastructure is highly available across AZs with serverless scaling. A larger instance (B) buys headroom but doesn't fix the connection storm; a read replica (C) serves reads, not connection counts; ElastiCache (D) caches data, not database connections. Domain 2.
Source: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.howitworks.html.

**15. A.** Contributor Insights analyzes log data in real time and builds time series of the top-N contributors (for example by IpAddress), the unique contributor count, and their usage — a maintained view rather than a query you rerun. Logs Insights (B) can answer the same question ad hoc, but it is not a continuously maintained top-contributor time series; per-IP metric filters (C) don't scale; the X-Ray graph (D) shows service dependencies, not log contributors. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/ContributorInsights.html.

**16. A.** Service Catalog lets administrators prepare products (backed by CloudFormation templates), organize them into portfolios, grant access, and constrain what end users can launch through launch role constraints — self-service within governance. StackSets (B) push stacks into accounts but don't offer an approved-products catalog; Backup (C) and State Manager (D) solve different problems. Domain 3.
Source: https://docs.aws.amazon.com/servicecatalog/latest/adminguide/what-is_concepts.html.

**17. A.** A Network Load Balancer operates at the connection (layer 4) level, so targets see the traffic as it arrives; client IP preservation is enabled by default for instance ID target groups (and cannot be disabled for UDP-family target groups). An ALB (B) terminates HTTP and the target's connection comes from the load balancer, with client information in X-Forwarded-For at layer 7 — not a client source IP for a raw TCP protocol. Domain 5.
Source: https://docs.aws.amazon.com/elasticloadbalancing/latest/network/load-balancer-target-groups.html.

**18. A.** Anomaly detection applies statistical and machine-learning algorithms that build a model of expected values (a band); anomaly-detection alarms compare the metric to that band instead of a static threshold, and you choose above, below, or both. It does not rewrite static thresholds (B), run canaries (C), or combine an alarm with itself (D). Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Anomaly_Detection.html.

**19. A.** Evictions happen when the cache nodes run out of memory and must remove items to make room; the node type determines the memory available, so moving to a larger node type is the direct, lowest-overhead fix. TTL changes (B) control expiration timing, not memory allocation; adding read replicas (C) does not increase the memory of the node serving the evictions; an engine migration (D) changes the problem space, not the capacity. Domain 2.
Source: https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/CacheNodes.SelectSize.html.

**20. A.** RAM shares supported resource types — including EC2 subnets (`ec2:Subnet`) — with other accounts, an organization/OU, or specific accounts, so workload accounts can create ENIs in subnets they don't own. Peering (B) connects networks but isn't what makes foreign subnets usable for ENI placement; IAM roles alone (C) don't share the resource; StackSets (D) deploy stacks, they don't share subnets. Domain 3.
Source: https://docs.aws.amazon.com/ram/latest/userguide/shareable.html.

**21. A.** PrivateLink connects VPCs to services as if they were local: the vendor publishes a VPC endpoint service (backed by a Network Load Balancer), customers create interface VPC endpoints for it, and no internet gateway, NAT device, public IP, VPN, or peering is involved. Options B–D all reintroduce public paths or per-customer network connections. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html.

**22. A.** The external ID is an optional identifier in a role trust policy designating who can assume the role; its primary function is to address and prevent the confused deputy problem, where a less-privileged party coerces a more-privileged one into acting on its behalf. MFA (B), SCPs (C), and boundaries (D) restrict what the role can do, not who may assume it. Domain 4.
Source: https://docs.aws.amazon.com/IAM/latest/UserGuide/confused-deputy.html.

**23. A.** CloudWatch cross-account observability links source accounts to a monitoring account (individually or through Organizations), and the monitoring account views metrics, logs, and traces as if native, building cross-account dashboards and alarms. Event selectors (B) filter events, not metrics; log group replication (C) and Config aggregation (D) cover other telemetry or configuration, not this unified monitoring model. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Cross-Account-Methods.html.

**24. A.** With an SQS event source mapping, if the function returns an error for the batch, all messages in the batch become visible again by default — including the ones processed successfully — so they can be processed multiple times; partial batch responses let the function report only the failed items so the successful ones are deleted. SQS does not delete on invocation failure (B); dead-letter movement depends on receive count, not immediacy (C); Lambda does not create queues (D). Domain 3.
Source: https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html.

**25. A.** Container Insights for ECS collects performance log events in embedded metric format and creates aggregated CloudWatch metrics at cluster, service, task, and container level, plus the log group; you can alarm on the metrics and analyze the raw events with Logs Insights. Detailed monitoring (B) covers instance-level EC2 metrics only; X-Ray (C) traces requests, not container capacity; Flow Logs (D) record network traffic. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/deploy-container-insights-ECS.html.

**26. A.** Standard workflows follow an exactly-once execution model, run up to one year, keep execution history retrievable for 90 days, and are billed per state transition — matching the audit and duration requirements. Express workflows (B) are at-least-once and capped at five minutes, which fails the exactly-once requirement; at-least-once does not "guarantee" processing (C); and the workflow type is immutable after creation (D). Domain 2.
Source: https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html.

**27. A.** Each instance and ENI consumes IPv4 addresses from its subnet's CIDR block, and subnet blocks cannot overlap; the fix is to plan and size subnet CIDR blocks for the intended capacity — enlarge them or add a secondary CIDR block to the VPC and create subnets from it. Instance size (B) doesn't change addresses consumed per ENI; termination protection (C) and drift detection (D) are unrelated to address exhaustion. Domain 3.
Source: https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html.

**28. A.** Control Tower sets up and governs a multi-account landing zone following prescriptive best practices, orchestrating AWS Organizations, Service Catalog, and IAM Identity Center, and applies guardrails (controls) to keep accounts from drifting. A manual runbook (B) is exactly the per-account effort being avoided; Config conformance packs (C) check compliance after the fact but don't provision accounts; Trusted Advisor (D) advises, it doesn't govern account setup. Domain 4.
Source: https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html.

**29. A.** X-Ray receives segments from the services, groups them into traces for a common request, and builds a service graph; sampling controls volume and filter expressions find the slow or errored requests across the chain. More CPU alarms (B), Flow Logs (C), and ELB access logs (D) each show one layer's view, not per-request time spent across services. Domain 1.
Source: https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html.

**30. A.** EventBridge archives retain events on a bus so they can be replayed to targets after the consumer is fixed — no producer change needed. Visibility timeouts (B) govern in-flight messages on a queue, not a two-day window of already-delivered events; CloudTrail (C) records API calls, not the application events; Config snapshots (D) record configuration state. Domain 3.
Source: https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-tutorial-archive-replay.html.