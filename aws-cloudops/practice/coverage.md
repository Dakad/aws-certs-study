# SOA-C03 practice coverage

Maps the [official SOA-C03 exam guide](../../../assets/docs/soa-c03-exam-guide.pdf) (v1.1, 2026-06-01) task statements and in-scope services to the questions that cover them in `tests/`. Update this file with every new set. Question IDs are `set:question`, where set is `S1` (practice set 1), `S2` (practice set 2), or `D1`–`D5` (domain sets).

## Coverage by task statement

| Task | S1 | S2 | Domain sets | Gap |
|---|---|---|---|---|
| 1.1 Metrics, alarms, filters (CloudWatch, CloudTrail, Managed Prometheus) | Q1, Q3, Q8, Q9, Q14, Q17 | Q1, Q9, Q10, Q17, Q18 | D1 (all) | Managed Prometheus: none yet |
| 1.2 Identify and remediate issues (EventBridge, SSM Automation, Config) | Q1, Q8, Q14, Q23 | Q9, Q23 | D1 Q4, Q10–Q12 | — |
| 1.3 Performance optimization (compute, EBS, S3, shared storage, RDS) | Q26 | Q26 | D1 Q13–Q15 | S3 performance strategies (multipart, Transfer Acceleration), EFS/FSx selection, placement groups: none yet |
| 2.1 Scalability and elasticity (scaling, caching, managed database scaling) | Q6, Q18 | Q4, Q5 | D2 Q2, Q4, Q6, Q9, Q13, Q14, Q18 | Caching (CloudFront/ElastiCache as scaling): S2 Q11 partial, D2 Q2 (ElastiCache failover) |
| 2.2 Highly available and resilient environments (ELB, Route 53 health checks, Multi-AZ) | Q11, Q15 | Q11, Q15, Q16 | D2 Q5, Q7, Q8, Q12, Q15, Q17 | ELB health-check tuning detail: thin |
| 2.3 Backup and restore (AWS Backup, PITR, versioning, DR strategies) | Q4, Q24, Q27 | Q24, Q27 | D2 Q1, Q3, Q11 | S3 versioning as backup strategy: covered by D2 Q1/Q11 |
| 3.1 Provision and maintain resources (CFN, CDK, AMIs, deployment strategies, Terraform) | Q5, Q12, Q19, Q20, Q28 | Q3, Q8, Q13, Q19, Q20 | D3 Q5–Q12, Q15, Q18 | CDK, Terraform-in-exam: none (out of exam's managed-service bias) |
| 3.2 Automate management of existing resources (SSM, EventBridge, Lambda) | Q16, Q25 | Q12, Q25 | D3 Q1–Q4, Q13, Q14, Q16, Q17 | — |
| 4.1 Security and compliance tools and policies (IAM, CloudTrail, Config, SCPs) | Q1, Q13 | Q7, Q14 | D4 Q1, Q2, Q4, Q9, Q13, Q15, Q17, Q18 | SCPs at policy-evaluation level: covered by D4 Q1/Q13/Q17 |
| 4.2 Protect data and infrastructure (KMS, ACM, Secrets Manager, GuardDuty/Security Hub/Inspector) | Q7, Q22, Q29 | Q2, Q21, Q28 | D4 Q3, Q5–Q8, Q10–Q12, Q14, Q16 | Security Hub, Inspector depth: covered by D4 Q3/Q12/Q16 |
| 5.1 Networking features and connectivity (VPC, endpoints, peering, WAF, cost) | Q2, Q10, Q21 | Q22, Q30 | D5 Q1, Q6, Q8, Q9, Q14, Q15, Q18 | VPC endpoint policies, DNS Firewall, NACL evaluation, cost optimization: covered by D5 |
| 5.2 Domains, DNS, content delivery (Route 53, CloudFront) | Q15, Q30 | Q6, Q29 | D5 Q3, Q5, Q10, Q11, Q12, Q13, Q16 | CloudFront cache vs origin request policies: D5 Q10/Q11; DR15 drills it hands-on |
| 5.3 Troubleshoot network connectivity (Flow Logs, Reachability Analyzer, hybrid) | Q21 | Q15, Q29 | D5 Q2, Q7, Q11, Q17 | Reachability Analyzer: D5 Q7 (DR13 drills it hands-on); ELB access logs: D5 Q17 |

## Coverage by in-scope service (exam guide lists)

Services with no question yet are the blanks the domain sets and mocks must fill; the mocks (week 4) get full matrix coverage.

| Service category | Covered by | Notable blanks |
|---|---|---|
| Analytics (Athena, Data Firehose) | — | Athena via log export: S1 Q17 distractor only |
| Application Integration (EventBridge, SNS, SQS, Step Functions) | S1 Q14, S2 Q25-context, D1 Q11 | SQS DLQ mechanics, Step Functions: none yet (EventBridge scheduled rules: D3 Q4) |
| Cloud Financial Management (Cost and Usage Reports, Cost Explorer, Savings Plans) | — | none yet |
| Compute (EC2, Image Builder, Lambda) | S1 Q8, S2 Q8/Q23, D1 Q10/Q17 | Lambda event-source mapping: none yet (Image Builder pipelines: D3 Q15) |
| Containers (ECR, ECS, EKS) | S1 Q20, S2 Q13/Q20 | ECR, EKS: none (ECS deployment controllers: D3 Q9, Q11) |
| Database (Aurora, DynamoDB, DAX, ElastiCache, RDS, RDS Proxy) | S1 Q11/Q26/Q27, S2 Q11/Q16/Q26 | DAX, RDS Proxy: none yet (Aurora Serverless: D2 Q6; DynamoDB MREC global tables: D2 Q5; ElastiCache Multi-AZ: D2 Q2; RDS Multi-AZ shapes: D2 Q15/Q17) |
| Management and Governance (Auto Scaling, CDK, CloudFormation, CloudTrail, CloudWatch, Compute Optimizer, Config, Control Tower, Organizations, SCPs, SSM, Trusted Advisor) | S1 many, S2 many | Compute Optimizer, Control Tower, Service Catalog: none yet (CloudFormation: D3 Q5–Q8, Q12, Q18; SSM: D3 Q1–Q3, Q13, Q14) |
| Network and Content Delivery (CloudFront, Global Accelerator, PrivateLink, Route 53, Site-to-Site VPN, Transit Gateway, VPC, VPC endpoints, Flow Logs, peering, Reachability Analyzer) | S1 Q2/Q10/Q21/Q30, S2 Q6/Q22/Q29/Q30 | Global Accelerator: D5 Q5; Site-to-Site VPN: D5 Q6; Reachability Analyzer: D5 Q7; DNS Firewall: D5 Q9; ELB access logs: D5 Q17; Client VPN, Application Recovery Controller, Transit Gateway detail: none yet |
| Security, Identity, and Compliance (ACM, SGs, ELB, GuardDuty, Inspector, KMS, Macie, Network Firewall, NAT, NACLs, Secrets Manager, Security Hub, Shield, WAF) | S1 Q7/Q22/Q29, S2 Q2/Q21/Q28/Q30 | Shield: none yet (Macie: D4 Q8/Q16; Network Firewall: D4 Q11; Inspector: D4 Q3/Q16; Security Hub: D4 Q12/Q18; KMS rotation/grants: D4 Q5/Q6/Q14; SCPs: D4 Q1/Q13/Q17) |
| Storage (AWS Backup, EBS, EFS, FSx, S3, Storage Gateway) | S1 Q12/Q24, S2 Q24/Q26/Q27 | EFS/FSx selection, Storage Gateway: none yet (S3 versioning: D2 Q1/Q11; AWS Backup plans: D2 Q3) |

## Set summaries

- **S1** (`SOA-C03-practice-1.md`): 30 questions, D1 7 · D2 6 · D3 7 · D4 5 · D5 5. Verified 2026-12-17; corrections noted in Q11, Q24, Q27, Q29 keys.
- **S2** (`SOA-C03-practice-2.md`): 30 questions, D1 7 · D2 6 · D3 7 · D4 5 · D5 5. Verified 2026-12-17; corrections noted in Q23, Q25, Q26 keys.
- **D1** (`SOA-C03-domain-1.md`): 18 questions, all Domain 1 (tasks 1.1–1.3). Verified 2026-12-17.
- **D3** (`SOA-C03-domain-3.md`): 18 questions, all Domain 3 (tasks 3.1–3.2): CloudFormation change sets/drift/StackSets/policies, SSM State Manager/Patch Manager/maintenance windows/hybrid activations, ECS and CodeDeploy deployment controllers, Image Builder, EventBridge scheduled rules, S3 event notifications. Verified 2026-12-17.
- **D2** (`SOA-C03-domain-2.md`): 18 questions, all Domain 2 (tasks 2.1–2.3): S3 versioning, ElastiCache Multi-AZ failover, AWS Backup plans, Auto Scaling (grace period, instance refresh, scheduled scaling, lifecycle hooks, termination policy), DynamoDB MREC global tables, Aurora Serverless, ELB deregistration delay, Route 53 health checks, RDS Multi-AZ shapes. Verified 2026-12-17.
- **D4** (`SOA-C03-domain-4.md`): 18 questions, all Domain 4 (tasks 4.1–4.2): SCPs and policy evaluation, CloudTrail data events, Inspector, Macie, GuardDuty protection plans, Security Hub, Config conformance packs, KMS rotation and grants, Secrets Manager managed rotation, IAM credential report, Network Firewall. Verified 2026-12-17.
- **D5** (`SOA-C03-domain-5.md`): 18 questions, all Domain 5 (tasks 5.1–5.3): NACL rule evaluation and statelessness, Flow Logs, Reachability Analyzer, VPC endpoints and endpoint policies (PrivateLink), DNS Firewall, Route 53 latency/weighted routing, CloudFront cache vs origin request policies and invalidation, Global Accelerator, Site-to-Site VPN tunnels, WAF web ACL scope and rule actions, ELB access logs, public IPv4 cost. Verified 2026-12-17.
- Set 3 and the mocks: scheduled by the timeline (restart plan Parts 4–5). Mocks: week 4, after calibration point 1.

## Question → knowledge node

Question IDs are `set:question` (see header); node IDs are the front-matter `id:` of knowledge pages. A "—" cell records a coverage gap: no node page exists yet for that question's focus, and the gap is the point of the cell. The app renders these as review links next to missed questions (dev builds only). Pilot: domain set 1, mapped 2026-12-18 per plan 2026-12-18-quiz-node-links.

| Question | Knowledge nodes |
|---|---|
| D1:1 | cloudwatch, sns |
| D1:2 | cloudwatch, ec2 |
| D1:3 | cloudwatch |
| D1:4 | cloudwatch |
| D1:5 | cloudwatch, elb |
| D1:6 | cloudwatch, s3 |
| D1:7 | cloudwatch |
| D1:8 | cloudwatch |
| D1:9 | cloudwatch |
| D1:10 | cloudwatch, ec2 |
| D1:11 | eventbridge, sns |
| D1:12 | config, ssm-automation |
| D1:13 | ec2 |
| D1:14 | cloudwatch |
| D1:15 | cloudwatch |
| D1:16 | cloudwatch, elb |
| D1:17 | cloudwatch, ec2 |
| D1:18 | — |
