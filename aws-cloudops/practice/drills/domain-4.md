# Domain 4 drills: security, compliance, and governance

These drills train the Domain 4 governance gaps from restart plan Part 3.2: KMS customer managed keys (key policy vs IAM policy, rotation, deletion waiting period), AWS Config managed rules with automatic remediation, and GuardDuty trial findings. All drills run in the personal lab account (profile `personal-cloudops-lab`, region `eu-north-1`). DR12 uses the GuardDuty 30-day free trial the learner confirmed is unused (restart plan Part 6.1); the drill ends with the detector deleted, so the trial is not consumed by a forgotten detector.

**Safety reminder (every drill):** confirm identity with `aws sts get-caller-identity --profile personal-cloudops-lab --region eu-north-1` before mutating; tag every resource `study=soa-c03` and `drill=<id>`; end every drill with the teardown step and its verification. Cost guardrails (Budgets alerts at $10 and $25) must exist before DR10.

## DR10 (Task 4.2): KMS customer managed key — encryption, AccessDenied without key access, rotation, deletion window (30 min)
**Labs:** [Lab 03](../../knowledge/labs/03-iam-policy-evaluation/README.md), [Lab 05](../../knowledge/labs/05-data-protection-and-audit/README.md)

**Cost:** a customer managed KMS key is about $1/month (prorated to a few cents for a 30-minute drill), plus KMS request charges. **Setup:** a symmetric customer managed KMS key, an S3 bucket, and one test object. **Teardown:** delete the object, schedule key deletion with the 7-day minimum, and note the key becomes permanently deleted after the waiting period; verify with describe calls.

| Find | Where it is (answer) |
|---|---|
| The key's policy vs the caller's IAM policy | KMS → Customer managed keys → the key → Key policy; the caller's identity policy in IAM. Access requires the action to be allowed by both layers |
| The exact error when the key is not usable | `AccessDenied` / `KMS.AccessDeniedException` from the S3 or KMS call — the ciphertext names a key the caller cannot use |
| The rotation setting | `aws kms get-key-rotation-status --key-id <id>` → rotation enabled, once per year, transparent (key ID/ARN unchanged) |
| The deletion waiting period | `aws kms schedule-key-deletion --key-id <id> --pending-window-in-days 7` → the key enters `PendingDeletion` and is immediately unusable; `aws kms cancel-key-deletion` reverses it within the window; the window must be 7–30 days |

1. Create a symmetric customer managed key: `aws kms create-key --region eu-north-1` (tag it). Record the key ARN. Predict: can your admin user read an object encrypted with it? Why might a *different* principal with S3 read still fail?
2. Enable annual rotation: `aws kms enable-key-rotation --key-id <key-id>` and confirm with `get-key-rotation-status`. Explain in one sentence why rotation does not change the key ID/ARN and why existing ciphertext stays decryptable.
3. Create an S3 bucket, upload a small object encrypted with the key (`aws s3api put-object --bucket <b> --key test.txt --body file.txt --sse-kms-key-id <key-arn>`), and read it back successfully. Note which KMS operations your admin user triggered (CloudTrail: GenerateDataKey/Decrypt).
4. Prove the two policy layers: create an IAM user `dr10-reader` whose only permission is `s3:GetObject` on the bucket, create access keys for it, and attempt the same download with those credentials (environment variables or a temporary profile). Record the exact error. Explain which layer blocked the call and why granting S3 read alone is not enough for SSE-KMS objects.
5. Schedule key deletion with the minimum window (`--pending-window-in-days 7`), observe the key's state change to pending deletion, then cancel it (`cancel-key-deletion`) to keep using it. Explain the console warning about keys that were recently used.
6. Teardown: delete the test object, schedule key deletion again with 7 days (it will be permanently deleted after the waiting period — that is the intended end state), delete the `dr10-reader` user and its access keys, and verify: `aws kms describe-key` shows the pending state and `aws iam list-access-keys --user-name dr10-reader` returns nothing.

**Good answer:** "The CMK encrypts the object, but reading it requires the caller to pass two gates: the identity policy must allow `kms:Decrypt`, and the key policy must permit the principal — the S3-only user failed at the KMS gate with AccessDenied even though its S3 permission was fine. Rotation is transparent and keeps the same key ID/ARN because KMS tracks the backing key material, not the ARN. Deletion is deliberately slow: 7–30 days of pending deletion, cancelable, because deleting a key destroys every ciphertext that depends on it."

## DR11 (Task 4.1): Config managed rule with automatic remediation, then recorder off (45 min)
**Labs:** [Lab 05](../../knowledge/labs/05-data-protection-and-audit/README.md)

**Cost:** cents (Config charges per recorded configuration item and per remediation execution; the recorder is off within the hour). **Setup:** enable the AWS Config recorder in eu-north-1 (first-time setup may require the console), one managed rule, and one deliberately non-compliant S3 bucket. **Teardown:** delete the rule and bucket, then stop and delete the Config recorder; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The recorder and its delivery | `aws configservice describe-delivery-channels` / Config console → Settings; recorded items appear under Config → Rules and Resource inventory |
| The rule evaluation for your bucket | Config → Rules → the rule → Evaluations (compliance by resource, with the timeline of state changes) |
| The remediation that ran | Config → Rules → the rule → Remediation; the underlying SSM Automation document execution in Systems Manager → Automation |
| Why the rule went COMPLIANT after remediation | The remediation action enabled versioning on the bucket; the next evaluation re-assessed the now-compliant resource |

1. Enable the Config recorder for eu-north-1 (console first-run or `aws configservice put-configuration-recorder` + `start-configuration-recorder`). Note what Config records and what it costs per recorded item.
2. Add the managed rule `s3-bucket-versioning-enabled` (scope: all buckets in the account, or tag-scoped to your study tags). Before creating any bucket, predict its evaluation result for an existing versioning-disabled bucket.
3. Create a versioning-disabled S3 bucket tagged `study=soa-c03,drill=DR11` and watch the rule evaluate it NON_COMPLIANT. Read the evaluation timeline.
4. Turn on automatic remediation for the rule: in the console choose Manage remediation → Automatic remediation → pick the prepopulated remediation action for this rule (if none is offered, write a small custom SSM document that calls `put-bucket-versioning`). Trigger re-evaluation and watch the remediation run: the SSM Automation execution enables versioning on the bucket, and the rule flips to COMPLIANT. Note the retry settings and the cost warning for repeated remediation.
5. Verify the fix independently: `aws s3api get-bucket-versioning --bucket <b>` now shows Enabled — the evidence is the resource itself, not the console badge.
6. Teardown: delete the rule, delete the bucket (empty it first), then stop and delete the Config recorder (`aws configservice stop-configuration-recorder`, `delete-configuration-recorder`) so recording charges stop; verify: `aws configservice describe-configuration-recorders` returns no recorder and Config → Rules is empty for your rule.

**Good answer:** "A Config rule is an evaluation, not an enforcement: it records that a resource is non-compliant. Automatic remediation closes the loop by running an SSM Automation document when the rule fires — here enabling versioning — and the next evaluation flips the resource to COMPLIANT. The recorder itself is billable per recorded item, so the drill ends with it stopped; leaving a recorder running in a lab account is a standing cost."

## DR12 (Tasks 4.1/4.2): GuardDuty trial sample findings plus a CloudTrail evidence review (30 min)
**Labs:** [Lab 05](../../knowledge/labs/05-data-protection-and-audit/README.md)

**Cost:** free (the GuardDuty 30-day free trial the learner confirmed is unused; the detector is deleted at the end so the trial is not left running). **Setup:** enable GuardDuty in eu-north-1, generate sample findings, and review real CloudTrail events from DR10–DR11. **Teardown:** delete the sample findings, then delete the detector; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The detector and its status | `aws guardduty list-detectors --region eu-north-1`; GuardDuty console → Settings shows the trial status |
| Sample findings and their marker | GuardDuty → Findings: samples carry the `[SAMPLE]` prefix and `"sample": true` in `additionalInfo`; generated via Settings → Sample findings (console) or `aws guardduty create-sample-findings --detector-id <id> --finding-types <type>` |
| Finding anatomy | A finding JSON: `severity`, `resource`, `type`, `action`, and the evidence fields GuardDuty collected (for example the CloudTrail or flow-log detail behind a real finding) |
| Your own control-plane evidence | CloudTrail event history: `CreateKey`, `EnableKeyRotation`, `ScheduleKeyDeletion`, `PutConfigurationRecorder`, `CreateDetector` — who, when, from where |

1. Confirm no detector exists (`aws guardduty list-detectors`), then enable GuardDuty in eu-north-1. Note the foundational data sources GuardDuty monitors (CloudTrail management events, VPC Flow Logs, DNS query logs) and that Extended Threat Detection is on by default.
2. Generate sample findings: console Settings → Sample findings → Generate sample findings (one of each finding type), or the CLI `create-sample-findings` for specific types. Confirm the samples appear with the `[SAMPLE]` prefix and `"sample": true`. Explain why samples are approximations with placeholder values, and what they are good for (testing filters and EventBridge rules, not evidence of a real incident).
3. Pick two sample findings of different severities and read their JSON: severity, affected resource, type, recommended action. Then archive or suppress them so the findings page is clean.
4. CloudTrail evidence review (5 minutes): find today's events for the DR10–DR11 actions — `CreateKey`, `EnableKeyRotation`, `ScheduleKeyDeletion`, `PutConfigurationRecorder`, `CreateDetector`. Identify principal, event source, and source IP for each. This is the same evidence path you use at work: symptom → CloudTrail → who changed what.
5. Teardown: archive/delete remaining sample findings, then delete the detector (`aws guardduty delete-detectors --detector-id <id>`) so the trial does not run unattended; verify: `aws guardduty list-detectors` returns no detector in eu-north-1.

**Good answer:** "GuardDuty turned the account's own telemetry into findings without any agent: foundational sources (CloudTrail management events, flow logs, DNS logs) feed detection, and sample findings let you learn the finding schema safely. Samples are marked `[SAMPLE]`/`sample: true` — useful for testing automation, never as incident evidence. The CloudTrail review is the complementary skill: GuardDuty tells you what looks threatening; CloudTrail tells you exactly which API call, by which principal, produced the change."