# SOA-C03 domain set 4: security and compliance

**What this is:** 18 original practice questions on SOA-C03 Domain 4 (Security and Compliance, 16% of the exam), written for this study plan. They target the governance gaps from restart plan Part 3.2: KMS (key policies, grants, rotation), Config conformance packs, GuardDuty/Security Hub/Inspector/Macie, SCPs at policy-evaluation level, Secrets Manager managed rotation, and credential auditing. IAM basics, CloudTrail event history lookup, Config remediation, S3 default encryption, cross-account KMS, and ACM renewal are already covered in sets 1–2 and are only touched as combinations here.
**Method:** weekday Daily 10 recall draws from this file; order is easy to hard. Multiple-response questions are written as numbered statements with combinations as the options, so each still has a single letter.
**Answer key:** at the end. Every answer was verified against current AWS documentation on 2026-12-17; each entry's `Source:` line is a live docs.aws.amazon.com URL. Log every miss with its domain and the misconception behind it.

---

## Questions

### 1.

`low`

An administrator attaches an SCP to an OU. What do SCPs do to the permissions of IAM users and roles in member accounts?

- A. They grant the permissions listed in the SCP to every principal in the OU
- B. They set the maximum available permissions; permissions are only granted by identity or resource policies
- C. They replace the identity-based policies of users in the OU
- D. They grant permissions only when the identity policy is also attached to the resource

### 2.

`low`

A team wants to know every `GetObject` and `PutObject` call made on objects in an S3 bucket, recorded by AWS. What must they enable, and what should they expect about cost?

- A. CloudTrail management events; they are free forever
- B. S3 server access logging; there is no cost
- C. CloudTrail data events for the bucket; they are not logged by default and incur additional charges
- D. AWS Config rules on the bucket; they record every object read

### 3.

`low`

Which resources does Amazon Inspector automatically discover and scan for software vulnerabilities and unintended network exposure?

- A. Amazon EC2 instances, container images in Amazon ECR, and Lambda functions
- B. Only EC2 instances, manually enrolled per account
- C. Only ECR images, scanned at push time by a pipeline hook
- D. S3 objects, scanned for sensitive data

### 4.

`low`

An auditor asks for evidence of credential hygiene: which IAM users have old passwords or access keys. What does the IAM credential report include, and how often can it be generated?

- A. All credentials including service-specific ones; unlimited times per hour
- B. Only access keys created in the last 90 days; once per day
- C. Passwords and all access keys per user; once per week
- D. Passwords, the first two access keys per user, MFA devices, and X.509 certificates; as often as once every four hours

### 5.

`medium`

A company enables automatic rotation on a symmetric customer managed KMS key. What happens?

- A. KMS generates new key material every year by default; the key ID and ARN stay the same and decryption is transparent
- B. KMS creates a new KMS key with a new ARN and the application must be repointed
- C. Asymmetric keys also get automatic rotation; symmetric keys must be rotated manually
- D. Rotation re-encrypts all existing ciphertext immediately

### 6.

`medium`

About AWS KMS grants: which statement is correct?

- A. A grant can deny a principal access that an IAM policy allows
- B. One grant can allow access to several KMS keys at once
- C. A grant allows access but never denies it; each grant covers exactly one KMS key
- D. Grants replace the key policy for cross-account access

### 7.

`medium`

A team wants to rotate database master-user credentials stored in Secrets Manager without writing or maintaining a rotation Lambda function. Which option fits?

- A. Use a service that offers managed rotation, such as Amazon RDS or Amazon Aurora master user credentials
- B. Write a Lambda function anyway; it is required for every secret type
- C. Use Systems Manager Parameter Store instead; it rotates automatically
- D. Recreate the secret every 30 days with a cron job

### 8.

`medium`

Which service uses machine learning and pattern matching to discover sensitive data in Amazon S3 and generate findings for review?

- A. AWS Config
- B. Amazon Inspector
- C. Amazon GuardDuty
- D. Amazon Macie

### 9.

`medium`

What is an AWS Config conformance pack?

- A. A bundle of IAM permissions boundaries applied to an OU
- B. A collection of Config rules and remediation actions deployed as a single entity
- C. A CloudFormation stack that pre-creates all compliant resources
- D. A GuardDuty detector configuration template

### 10.

`medium`

GuardDuty protection plans extend detection beyond the foundational findings. Which monitoring do the current protection plans provide?

- A. S3 object encryption enforcement and KMS key rotation tracking
- B. IAM credential age reporting and MFA enforcement
- C. S3 data-event threat detection, OS-level runtime monitoring for EKS/ECS/EC2, EKS audit logs, and RDS login activity
- D. VPC flow log anomaly detection only, with no organization auto-enable

### 11.

`medium`

AWS Network Firewall filters traffic at the VPC perimeter. Which statements describe how it inspects traffic?

- A. It is stateful and supports Suricata-compatible stateful rule groups; traffic must be routed to a firewall endpoint (or filtered between subnets)
- B. It is stateless only; stateful inspection requires a third-party appliance
- C. It inspects traffic inline on every VPC resource without any routing changes
- D. It replaces security groups and NACLs entirely

### 12.

`higher`

How does AWS Security Hub relate to the other security services, and what does it cost?

- A. It replaces GuardDuty and Inspector; it has its own separate subscription
- B. It is a paid add-on required to see any GuardDuty findings
- C. It only aggregates findings within one Region and one account
- D. It ingests and aggregates findings from integrated services across accounts and Regions (OCSF format); it is available at no extra charge alongside Security Hub CSPM, GuardDuty, or Inspector

### 13.

`higher`

How do SCPs interact with identity-based policies, and who is exempt from them?

- A. SCPs grant permissions on top of identity policies; everyone is affected including the management account
- B. Effective permissions are the intersection of what SCPs (and RCPs) allow and what identity/resource policies allow; SCPs do not affect users or roles in the management account
- C. SCPs override identity policies with an explicit allow; member accounts only
- D. SCPs apply only to new IAM users created after the policy is attached

### 14.

`higher`

Which statements about KMS key material and grants are correct?

1. A grant allows access but can never deny it.
2. Enabling automatic rotation changes the key's ID and ARN.
3. Automatic rotation generates new key material for a symmetric customer managed key every year by default.

- A. 1 and 2 only
- B. 2 and 3 only
- C. 1 and 3 only
- D. 1, 2, and 3

### 15.

`higher`

Which statements about governance policies are correct?

1. An SCP never grants permissions; it specifies the maximum available permissions.
2. SCPs restrict the permissions of users and roles in the management account as well.
3. A Config conformance pack deploys rules and remediation actions as a single entity.

- A. 1 only
- B. 1 and 3 only
- C. 2 and 3 only
- D. 1, 2, and 3

### 16.

`higher`

Which statements about the detection services are correct?

1. Amazon Inspector automatically discovers and rescans eligible resources without manually scheduled assessment scans.
2. GuardDuty runtime monitoring watches operating-system-level events for EKS, ECS, and EC2 workloads.
3. Amazon Macie scans EC2 instances for software CVEs.

- A. 2 only
- B. 1 and 3 only
- C. 1 and 2 only
- D. 1, 2, and 3

### 17.

`high`

An SCP attached to a member account's OU explicitly denies `s3:DeleteBucket`. The user's identity-based policy allows `s3:*`. What happens when the user calls `s3:DeleteBucket`, and why?

- A. The call succeeds: identity-based policies take precedence over SCPs
- B. The call is denied only if the user also lacks an IAM permission boundary
- C. The call succeeds but generates a CloudTrail warning event
- D. The call is denied: SCPs set the maximum permissions for principals in the OU, and an explicit deny in the SCP path overrides the identity policy allow

### 18.

`high`

Which statements are correct?

1. The IAM credential report includes at most the first two access keys per user.
2. CloudTrail trails log data events (for example S3 object-level API calls) by default.
3. Security Hub generates findings in the Open Cybersecurity Schema Framework (OCSF) format.

- A. 1 and 2 only
- B. 2 and 3 only
- C. 1 only
- D. 1 and 3 only

---

## Answer key

These answers were verified against the current AWS documentation on 2026-12-17; each entry's `Source:` line is a live docs.aws.amazon.com URL. Log every miss with its domain and the misconception behind it.

**1. B.** SCPs do not grant permissions. They offer central control over the maximum available permissions; actual grants come from identity-based and resource-based policies. Domain 4.
Source: https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html.

**2. C.** Data events record resource operations (S3 object-level API activity, Lambda invocations). By default, trails and event data stores do not log data events, and additional charges apply. Domain 4.
Source: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html.

**3. A.** Inspector discovers and scans EC2 instances, ECR container images, and Lambda functions; it automatically discovers eligible resources and rescans on changes, with no manually scheduled assessment scans. Domain 4.
Source: https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html.

**4. D.** The credential report lists all users and the status of passwords, the first two access keys per user, MFA devices, and X.509 signing certificates; it can be generated as often as once every four hours. Service-specific credentials are not included. Domain 4.
Source: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_getting-report.html.

**5. A.** Automatic rotation generates new key material for the key every year by default (custom periods possible); the KMS key remains the same logical resource (same ID/ARN), and KMS transparently uses the correct key material for decryption, so no application change is needed. Asymmetric, HMAC, and custom key store keys are not eligible for automatic rotation (manual rotation). Domain 4.
Source: https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html.

**6. C.** A grant can allow access but cannot deny it; each grant allows access to exactly one KMS key, with one grantee (principal or service principal). Grants are evaluated alongside key policies and IAM policies. Domain 4.
Source: https://docs.aws.amazon.com/kms/latest/developerguide/grants.html.

**7. A.** Some services offer managed rotation, where the service configures and manages rotation and you do not use a Lambda function: among them Amazon RDS and Amazon Aurora master user credentials (also DocumentDB, Redshift, Cognito app client secrets, ECS Service Connect). Domain 4.
Source: https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotate-secrets_managed.html.

**8. D.** Macie discovers sensitive data in S3 using machine learning and pattern matching, and generates findings for review; built-in and custom criteria identify the sensitive data. Domain 4.
Source: https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html.

**9. B.** A conformance pack is a collection of Config rules and remediation actions deployed as a single entity; AWS provides managed packs, and custom packs are authored as a YAML template. Domain 4.
Source: https://docs.aws.amazon.com/config/latest/developerguide/conformance-packs.html.

**10. C.** The current protection plans include S3 Protection (S3 data events), Runtime Monitoring (OS-level events for EKS, ECS, EC2), EKS Audit Logs, and RDS login-activity monitoring, with auto-enable for Organizations accounts. Domain 4.
Source: https://docs.aws.amazon.com/guardduty/latest/ug/protection-plans-overview.html.

**11. A.** Network Firewall is a stateful, managed firewall and IPS for VPCs; it uses Suricata-compatible stateful rules, filters at the VPC perimeter when traffic is routed to a firewall endpoint (or between subnets), and offers Next Generation or Classic policy versions. Domain 4.
Source: https://docs.aws.amazon.com/network-firewall/latest/developerguide/what-is-aws-network-firewall.html.

**12. D.** Security Hub ingests findings from integrated services (including GuardDuty, Inspector, Macie, and Security Hub CSPM) and aggregates them across accounts and Regions in OCSF format; it is available at no extra charge alongside those services. The Essentials plan is an optional paid add-on. Domain 4.
Source: https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub-v2.html.

**13. B.** Effective permissions are the logical intersection of what SCPs (and RCPs) allow and what identity-based/resource-based policies allow; SCPs do not affect users or roles in the management account. Domain 4.
Source: https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html and https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps_evaluation.html.

**14. C.** Statement 1 is correct (grants allow, never deny).
Statement 2 is false: the key remains the same logical resource with the same properties (ID/ARN).
Statement 3 is correct (annual by default for symmetric customer managed keys).
Domain 4.
Source: https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html and https://docs.aws.amazon.com/kms/latest/developerguide/grants.html.

**15. B.** Statement 1 is correct (an SCP never grants permissions).
Statement 2 is false: SCPs do not affect users or roles in the management account.
Statement 3 is correct.
Domain 4.
Source: https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html and https://docs.aws.amazon.com/config/latest/developerguide/conformance-packs.html.

**16. C.** Statement 1 is correct (Inspector discovers and rescans automatically).
Statement 2 is correct (runtime monitoring covers EKS, ECS, EC2 OS-level events).
Statement 3 is false: EC2 vulnerability scanning is Inspector's job; Macie focuses on sensitive data in S3.
Domain 4.
Source: https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html, https://docs.aws.amazon.com/guardduty/latest/ug/protection-plans-overview.html, and https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html.

**17. D.** SCPs set the maximum available permissions for principals in the OU; the effective permissions are the intersection of the SCP allowance and the identity policy. An explicit deny in the SCP path cannot be widened by an identity-policy allow. Domain 4.
Source: https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps_evaluation.html.

**18. D.** Statement 1 is correct (the report includes the first two access keys per user).
Statement 2 is false: data events are not logged by default.
Statement 3 is correct (OCSF).
Domain 4.
Source: https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_getting-report.html, https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html, and https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub-v2.html.