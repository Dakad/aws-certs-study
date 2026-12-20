# SOA-C03 practice coverage

Maps the [official SOA-C03 exam guide](../../../assets/docs/soa-c03-exam-guide.pdf) (v1.1, 2026-06-01) task statements and in-scope services to the questions that cover them in `tests/`. Update this file with every new set. Question IDs are `set:question`, where set is `S1` (practice set 1), `S2` (practice set 2), `S3` (practice set 3), or `D1`–`D5` (domain sets).

## Coverage by task statement

| Task | S1 | S2 | S3 | Domain sets | Gap |
|---|---|---|---|---|---|
| 1.1 Metrics, alarms, filters (CloudWatch, CloudTrail, Managed Prometheus) | Q1, Q3, Q8, Q9, Q14, Q17 | Q1, Q9, Q10, Q17, Q18 | Q5, Q9, Q15, Q18, Q23, Q25 | D1 (all) | Managed Prometheus: S3 Q9 (added 2026-12-19) |
| 1.2 Identify and remediate issues (EventBridge, SSM Automation, Config) | Q1, Q8, Q14, Q23 | Q9, Q23 | Q24, Q30 | D1 Q4, Q10–Q12 | — |
| 1.3 Performance optimization (compute, EBS, S3, shared storage, RDS) | Q26 | Q26 | Q19 | D1 Q13–Q15, Q19–Q21 | S3 multipart limits: D1 Q19 + DR16; placement strategies: D1 Q20 + DR16; gp3 elastic performance: D1 Q21 + DR16 (added 2026-12-19). Remaining: Transfer Acceleration question, EFS/FSx selection question; ElastiCache sizing/eviction: S3 Q19 |
| 2.1 Scalability and elasticity (scaling, caching, managed database scaling) | Q6, Q18 | Q4, Q5 | Q6, Q14 | D2 Q2, Q4, Q6, Q9, Q13, Q14, Q18 | Caching (CloudFront/ElastiCache as scaling): S2 Q11 partial, D2 Q2 (ElastiCache failover); SQS buffering and RDS Proxy connection scaling: S3 Q6/Q14 (added 2026-12-19) |
| 2.2 Highly available and resilient environments (ELB, Route 53 health checks, Multi-AZ) | Q11, Q15 | Q11, Q15, Q16 | Q26 | D2 Q5, Q7, Q8, Q12, Q15, Q17 | ELB health-check tuning detail: thin; health-check SG direction: D5 Q21/Q22 (added 2026-12-20); Step Functions durability/exactly-once: S3 Q26 |
| 2.3 Backup and restore (AWS Backup, PITR, versioning, DR strategies) | Q4, Q24, Q27 | Q24, Q27 | — | D2 Q1, Q3, Q11, Q19, Q20 | S3 versioning as backup strategy: covered by D2 Q1/Q11; S3 replication (SRR vs CRR, versioning prerequisites): D2 Q19/Q20 + DR17 (added 2026-12-19) |
| 3.1 Provision and maintain resources (CFN, CDK, AMIs, deployment strategies, Terraform) | Q5, Q12, Q19, Q20, Q28 | Q3, Q8, Q13, Q19, Q20 | Q4, Q16, Q20, Q27 | D3 Q5–Q12, Q15, Q18–Q20 | CDK: S3 Q4, D3 Q19–Q20 (construct levels L1/L2/L3, added 2026-12-20); Terraform-in-exam: none (out of exam's managed-service bias); subnet sizing/IP exhaustion: S3 Q27 |
| 3.2 Automate management of existing resources (SSM, EventBridge, Lambda) | Q16, Q25 | Q12, Q25 | Q11, Q24, Q30 | D3 Q1–Q4, Q13, Q14, Q16, Q17, Q21–Q22 | Managed-node registration (Default Host Management Configuration vs hybrid activations): D3 Q21–Q22 (added 2026-12-20) |
| 4.1 Security and compliance tools and policies (IAM, CloudTrail, Config, SCPs) | Q1, Q13 | Q7, Q14 | Q8, Q13, Q22, Q28 | D4 Q1, Q2, Q4, Q9, Q13, Q15, Q17, Q18 | SCPs at policy-evaluation level: covered by D4 Q1/Q13/Q17; Identity Center, Access Analyzer, ExternalId, Control Tower: S3 Q8/Q13/Q22/Q28 (added 2026-12-19) |
| 4.2 Protect data and infrastructure (KMS, ACM, Secrets Manager, GuardDuty/Security Hub/Inspector) | Q7, Q22, Q29 | Q2, Q21, Q28 | Q2 | D4 Q3, Q5–Q8, Q10–Q12, Q14, Q16 | Security Hub, Inspector depth: covered by D4 Q3/Q12/Q16; Shield: S3 Q2 |
| 5.1 Networking features and connectivity (VPC, endpoints, peering, WAF, cost) | Q2, Q10, Q21 | Q22, Q30 | Q1, Q7, Q12, Q17, Q21 | D5 Q1, Q6, Q8, Q9, Q14, Q15, Q18–Q22 | VPC endpoint policies, DNS Firewall, NACL evaluation, cost optimization: covered by D5; Client VPN, egress-only IGW, Transit Gateway, NLB, PrivateLink endpoint service: S3 Q1/Q7/Q12/Q17/Q21 (added 2026-12-19); NLB TCP-vs-TLS listener: D5 Q19/Q20; SG direction for health checks and client traffic: D5 Q21/Q22 (added 2026-12-20) |
| 5.2 Domains, DNS, content delivery (Route 53, CloudFront) | Q15, Q30 | Q6, Q29 | — | D5 Q3, Q5, Q10, Q11, Q12, Q13, Q16 | CloudFront cache vs origin request policies: D5 Q10/Q11; DR15 drills it hands-on |
| 5.3 Troubleshoot network connectivity (Flow Logs, Reachability Analyzer, hybrid) | Q21 | Q15, Q29 | — | D5 Q2, Q7, Q11, Q17 | Reachability Analyzer: D5 Q7 (DR13 drills it hands-on); ELB access logs: D5 Q17 |

## Coverage by in-scope service (exam guide lists)

Services with no question yet are the blanks the domain sets and mocks must fill; the mocks (week 4) get full matrix coverage.

| Service category | Covered by | Notable blanks |
|---|---|---|
| Analytics (Athena, Data Firehose) | — | Athena via log export: S1 Q17 distractor only |
| Application Integration (EventBridge, SNS, SQS, Step Functions) | S1 Q14, S2 Q25-context, D1 Q11; S3 Q6, Q10, Q11, Q24, Q30 | SQS DLQ mechanics: S3 Q10; Step Functions standard vs express: S3 Q26; EventBridge custom bus: S3 Q11; archive/replay: S3 Q30; Lambda SQS event-source mapping: S3 Q24 (added 2026-12-19) |
| Cloud Financial Management (Cost and Usage Reports, Cost Explorer, Savings Plans) | — | none yet |
| Compute (EC2, Image Builder, Lambda) | S1 Q8, S2 Q8/Q23, D1 Q10/Q17; S3 Q24, Q25, Q29 | Lambda event-source mapping: S3 Q24 (added 2026-12-19); Image Builder pipelines: D3 Q15; X-Ray tracing: S3 Q29 |
| Containers (ECR, ECS, EKS) | S1 Q20, S2 Q13/Q20; S3 Q25 | ECR, EKS: none (ECS deployment controllers: D3 Q9, Q11; Container Insights for ECS: S3 Q25) |
| Database (Aurora, DynamoDB, DAX, ElastiCache, RDS, RDS Proxy) | S1 Q11/Q26/Q27, S2 Q11/Q16/Q26; S3 Q14, Q19 | DAX: none yet (Aurora Serverless: D2 Q6; DynamoDB MREC global tables: D2 Q5; ElastiCache Multi-AZ: D2 Q2; ElastiCache node sizing/eviction: S3 Q19; RDS Proxy: S3 Q14; RDS Multi-AZ shapes: D2 Q15/Q17) |
| Management and Governance (Auto Scaling, CDK, CloudFormation, CloudTrail, CloudWatch, Compute Optimizer, Config, Control Tower, Organizations, SCPs, SSM, Trusted Advisor) | S1 many, S2 many; S3 Q4, Q5, Q9, Q15, Q16, Q18, Q20, Q23, Q25, Q28, Q29, Q30 | Compute Optimizer: none yet (CloudFormation: D3 Q5–Q8, Q12, Q18; SSM: D3 Q1–Q3, Q13, Q14; CDK: S3 Q4; Service Catalog: S3 Q16; Control Tower: S3 Q28; CloudWatch Synthetics/Contributor Insights/anomaly detection/cross-account observability: S3 Q5/Q15/Q18/Q23; Managed Prometheus: S3 Q9) |
| Network and Content Delivery (CloudFront, Global Accelerator, PrivateLink, Route 53, Site-to-Site VPN, Transit Gateway, VPC, VPC endpoints, Flow Logs, peering, Reachability Analyzer) | S1 Q2/Q10/Q21/Q30, S2 Q6/Q22/Q29/Q30; S3 Q1, Q7, Q12, Q17, Q21 | Global Accelerator: D5 Q5; Site-to-Site VPN: D5 Q6; Reachability Analyzer: D5 Q7; DNS Firewall: D5 Q9; ELB access logs: D5 Q17; NLB listener passthrough vs termination: D5 Q19/Q20 (added 2026-12-20); Client VPN: S3 Q1; egress-only internet gateway: S3 Q7; Transit Gateway: S3 Q12; NLB client IP preservation: S3 Q17; PrivateLink endpoint service: S3 Q21; Application Recovery Controller: none yet |
| Security, Identity, and Compliance (ACM, SGs, ELB, GuardDuty, Inspector, KMS, Macie, Network Firewall, NAT, NACLs, Secrets Manager, Security Hub, Shield, WAF) | S1 Q7/Q22/Q29, S2 Q2/Q21/Q28/Q30; S3 Q2, Q8, Q13, Q22 | Shield: S3 Q2 (added 2026-12-19); Macie: D4 Q8/Q16; Network Firewall: D4 Q11; Inspector: D4 Q3/Q16; Security Hub: D4 Q12/Q18; KMS rotation/grants: D4 Q5/Q6/Q14; SCPs: D4 Q1/Q13/Q17; IAM Identity Center: S3 Q8; IAM Access Analyzer: S3 Q13; ExternalId/confused deputy: S3 Q22; SG direction for health checks and client traffic: D5 Q21/Q22 (added 2026-12-20) |
| Storage (AWS Backup, EBS, EFS, FSx, S3, Storage Gateway) | S1 Q12/Q24, S2 Q24/Q26/Q27, D2 Q19/Q20; S3 Q3 | EFS/FSx selection: none yet (S3 versioning: D2 Q1/Q11; S3 replication: D2 Q19/Q20; AWS Backup plans: D2 Q3; Storage Gateway S3 File Gateway: S3 Q3) |

## Set summaries

- **S1** (`SOA-C03-practice-1.md`): 30 questions, D1 7 · D2 6 · D3 7 · D4 5 · D5 5. Verified 2026-12-17; corrections noted in Q11, Q24, Q27, Q29 keys.
- **S2** (`SOA-C03-practice-2.md`): 30 questions, D1 7 · D2 6 · D3 7 · D4 5 · D5 5. Verified 2026-12-17; corrections noted in Q23, Q25, Q26 keys.
- **S3** (`SOA-C03-practice-3.md`): 30 questions, D1 7 · D2 6 · D3 7 · D4 5 · D5 5. Written and source-verified 2026-12-19; targets the coverage blanks filled by this set (SQS/DLQ, Step Functions, RDS Proxy, Managed Prometheus, Synthetics, Contributor Insights, Container Insights, anomaly detection, cross-account observability, X-Ray, CDK, Service Catalog, RAM, Shield, IAM Identity Center, Access Analyzer, ExternalId, Control Tower, Client VPN, egress-only IGW, Transit Gateway, NLB, PrivateLink, ElastiCache sizing, subnet sizing, EventBridge archive/replay).
- **D1** (`SOA-C03-domain-1.md`): 21 questions, all Domain 1 (tasks 1.1–1.3). Verified 2026-12-17; Q19–Q21 (task 1.3 performance) verified 2026-12-19.
- **D3** (`SOA-C03-domain-3.md`): 22 questions, all Domain 3 (tasks 3.1–3.2): CloudFormation change sets/drift/StackSets/policies, SSM State Manager/Patch Manager/maintenance windows/hybrid activations, ECS and CodeDeploy deployment controllers, Image Builder, EventBridge scheduled rules, S3 event notifications; Q19–Q22 (CDK construct levels, managed-node registration) added 2026-12-20. Verified 2026-12-17; Q19–Q22 2026-12-20.
- **D2** (`SOA-C03-domain-2.md`): 20 questions, all Domain 2 (tasks 2.1–2.3): S3 versioning, ElastiCache Multi-AZ failover, AWS Backup plans, Auto Scaling (grace period, instance refresh, scheduled scaling, lifecycle hooks, termination policy), DynamoDB MREC global tables, Aurora Serverless, ELB deregistration delay, Route 53 health checks, RDS Multi-AZ shapes; Q19–Q20 (S3 replication, added 2026-12-19) verified 2026-12-19.
- **D4** (`SOA-C03-domain-4.md`): 18 questions, all Domain 4 (tasks 4.1–4.2): SCPs and policy evaluation, CloudTrail data events, Inspector, Macie, GuardDuty protection plans, Security Hub, Config conformance packs, KMS rotation and grants, Secrets Manager managed rotation, IAM credential report, Network Firewall. Verified 2026-12-17.
- **D5** (`SOA-C03-domain-5.md`): 22 questions, all Domain 5 (tasks 5.1–5.3): NACL rule evaluation and statelessness, Flow Logs, Reachability Analyzer, VPC endpoints and endpoint policies (PrivateLink), DNS Firewall, Route 53 latency/weighted routing, CloudFront cache vs origin request policies and invalidation, Global Accelerator, Site-to-Site VPN tunnels, WAF web ACL scope and rule actions, ELB access logs, public IPv4 cost; Q19–Q22 (NLB listener protocols, SG direction for health checks and client traffic) added 2026-12-20. Verified 2026-12-17; Q19–Q22 2026-12-20.
- Set 3 was written 2026-12-19 (ahead of the restart plan's end-of-week-2 slot, at the learner's request); the mocks remain scheduled by the timeline (restart plan Parts 4–5). Mocks: week 4, after calibration point 1.

## Question → knowledge node

Question IDs are `set:question` (see header); node IDs are the front-matter `id:` of knowledge pages. A "—" cell records a coverage gap: no node page exists yet for that question's focus, and the gap is the point of the cell. The app renders these as review links next to missed questions (dev builds only). Pilot: domain set 1, mapped 2026-12-18 per plan 2026-12-18-quiz-node-links; all sets mapped 2026-12-18 per plan 2026-12-18-coverage-remaining-sets-dynamodb; S3 mapped 2026-12-19. A cell links the node that is the review home for the question's focus — the canonical node for the service area under test, plus a concept node when one covers the tested distinction. The "—" cells mark the node-less areas: VPC networking (NACLs, Flow Logs, peering, endpoints, DNS Firewall), Route 53, CloudFront, WAF, CloudFormation, Auto Scaling, ECS/CodeDeploy, ElastiCache, AWS Backup, Image Builder, ACM, Macie, Network Firewall, Global Accelerator, Site-to-Site VPN, and the S3-only areas (SQS, Step Functions, Client VPN, Transit Gateway, NLB, PrivateLink endpoint services, RAM, Service Catalog, CDK, IAM Identity Center, Shield, Storage Gateway, Managed Prometheus, Synthetics, Contributor Insights, X-Ray).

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
| D1:18 | dynamodb |
| D1:19 | s3 |
| D1:20 | ec2 |
| D1:21 | ec2 |
| S1:1 | cloudtrail |
| S1:2 | — |
| S1:3 | cloudwatch, ec2 |
| S1:4 | recovery-objectives-and-verification |
| S1:5 | — |
| S1:6 | — |
| S1:7 | secretsmanager |
| S1:8 | cloudwatch, ec2 |
| S1:9 | cloudwatch |
| S1:10 | — |
| S1:11 | rds |
| S1:12 | — |
| S1:13 | iam |
| S1:14 | eventbridge, sns |
| S1:15 | — |
| S1:16 | ssm-automation |
| S1:17 | cloudwatch |
| S1:18 | — |
| S1:19 | — |
| S1:20 | — |
| S1:21 | — |
| S1:22 | ec2 |
| S1:23 | config, ssm-automation |
| S1:24 | s3 |
| S1:25 | ssm-automation |
| S1:26 | rds |
| S1:27 | dynamodb |
| S1:28 | — |
| S1:29 | — |
| S1:30 | — |
| S2:1 | cloudwatch |
| S2:2 | guardduty |
| S2:3 | — |
| S2:4 | — |
| S2:5 | — |
| S2:6 | — |
| S2:7 | config |
| S2:8 | — |
| S2:9 | cloudwatch |
| S2:10 | cloudwatch, elb |
| S2:11 | — |
| S2:12 | ssm-automation |
| S2:13 | — |
| S2:14 | iam, effective-authorization-evaluation |
| S2:15 | elb |
| S2:16 | rds |
| S2:17 | cloudwatch |
| S2:18 | cloudwatch, ec2 |
| S2:19 | — |
| S2:20 | — |
| S2:21 | kms |
| S2:22 | — |
| S2:23 | cloudwatch, ec2 |
| S2:24 | — |
| S2:25 | ssm-automation |
| S2:26 | ec2 |
| S2:27 | ec2 |
| S2:28 | kms, effective-authorization-evaluation |
| S2:29 | — |
| S2:30 | — |
| S3:1 | — |
| S3:2 | — |
| S3:3 | — |
| S3:4 | — |
| S3:5 | cloudwatch |
| S3:6 | — |
| S3:7 | — |
| S3:8 | — |
| S3:9 | — |
| S3:10 | — |
| S3:11 | eventbridge |
| S3:12 | — |
| S3:13 | access-analyzer, iam |
| S3:14 | rds |
| S3:15 | cloudwatch |
| S3:16 | — |
| S3:17 | elb |
| S3:18 | cloudwatch |
| S3:19 | — |
| S3:20 | — |
| S3:21 | — |
| S3:22 | iam, effective-authorization-evaluation |
| S3:23 | cloudwatch |
| S3:24 | lambda |
| S3:25 | cloudwatch |
| S3:26 | — |
| S3:27 | — |
| S3:28 | organizations |
| S3:29 | — |
| S3:30 | eventbridge |
| D2:1 | s3 |
| D2:2 | — |
| D2:3 | — |
| D2:4 | — |
| D2:5 | dynamodb |
| D2:6 | rds |
| D2:7 | elb |
| D2:8 | — |
| D2:9 | — |
| D2:10 | — |
| D2:11 | s3 |
| D2:12 | — |
| D2:13 | — |
| D2:14 | — |
| D2:15 | rds |
| D2:16 | dynamodb, elb |
| D2:17 | rds |
| D2:18 | — |
| D2:19 | s3 |
| D2:20 | s3 |
| D3:1 | ssm-automation |
| D3:2 | ssm-automation |
| D3:3 | ssm-automation |
| D3:4 | eventbridge |
| D3:5 | — |
| D3:6 | — |
| D3:7 | — |
| D3:8 | — |
| D3:9 | — |
| D3:10 | — |
| D3:11 | — |
| D3:12 | — |
| D3:13 | ssm-automation |
| D3:14 | ssm-automation |
| D3:15 | — |
| D3:16 | lambda |
| D3:17 | ssm-automation |
| D3:18 | — |
| D4:1 | organizations, effective-authorization-evaluation |
| D4:2 | cloudtrail |
| D4:3 | inspector |
| D4:4 | iam |
| D4:5 | kms |
| D4:6 | kms |
| D4:7 | secretsmanager |
| D4:8 | — |
| D4:9 | config |
| D4:10 | guardduty |
| D4:11 | — |
| D4:12 | securityhub |
| D4:13 | organizations, effective-authorization-evaluation |
| D4:14 | kms |
| D4:15 | organizations, config |
| D4:16 | inspector, guardduty |
| D4:17 | organizations, effective-authorization-evaluation |
| D4:18 | iam, cloudtrail, securityhub |
| D5:1 | — |
| D5:2 | — |
| D5:3 | — |
| D5:4 | — |
| D5:5 | — |
| D5:6 | — |
| D5:7 | — |
| D5:8 | — |
| D5:9 | — |
| D5:10 | — |
| D5:11 | — |
| D5:12 | — |
| D5:13 | — |
| D5:14 | — |
| D5:15 | — |
| D5:16 | — |
| D5:17 | elb |
| D5:18 | — |
| D3:19 | — |
| D3:20 | — |
| D3:21 | ssm-automation |
| D3:22 | ssm-automation |
| D5:19 | — |
| D5:20 | — |
| D5:21 | elb |
| D5:22 | elb |
