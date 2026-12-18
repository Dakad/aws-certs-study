# Domain 1 drills: monitoring, logging, remediation, performance

These drills train the Domain 1 authoring gap: the learner reads alarms and metrics at work but has not built CloudWatch alarms, the agent configuration, metric filters, Logs Insights queries, EventBridge rules, or Config remediation by hand. All drills run in the personal lab account (profile `personal-cloudops-lab`, region `eu-north-1`) and are safe to repeat.

**Safety reminder (every drill):** confirm identity with `aws sts get-caller-identity --profile personal-cloudops-lab --region eu-north-1` before mutating; tag every resource `study=soa-c03` and `drill=<id>`; end every drill with the teardown step and its verification. Cost guardrails (Budgets alerts at $10 and $25) must exist before DR1.

## DR1 (Task 1.1): Make an alarm fire on purpose, then read why (30 min)
**Labs:** [Lab 01](../../knowledge/labs/01-disposable-alarm-and-iac/README.md)

**Cost:** under $0.05 (one t4g.nano for ~30 minutes plus CloudWatch datapoints). **Setup:** launch one t4g.nano in eu-north-1 with an instance profile that allows cloudwatch:PutMetricData and cloudwatch:SetAlarmState if needed; the alarm watches the instance's own CPUUtilization. **Teardown:** delete the alarm, then terminate the instance; verify with describe calls that nothing remains.

| Find | Where it is (answer) |
|---|---|
| The alarm's datapoints-to-alarm and missing-data setting | CloudWatch → Alarms → the alarm → Details (or `aws cloudwatch describe-alarms --alarm-names <name>`) |
| Why it changed state, and which datapoints were used | The alarm → History tab → the state-change entry → view the reasonData JSON (or `aws cloudwatch describe-alarm-history`) |
| The breach threshold evaluation window | The alarm definition: Period, EvaluationPeriods (M of N), ExtendedStatistic |

1. Create a 2-of-3 CPUUtilization alarm (period 60 s, threshold > 20%, missing data treated as breaching) on the t4g.nano. Predict its state before you generate load, and write the prediction down.
2. Confirm the initial state from the History JSON: read `reasonData` and identify which datapoints and setting drove INSUFFICIENT_DATA or OK.
3. Generate sustained CPU load (for example `stress-ng --cpu 2 --timeout 600s` or a busy loop), then watch the alarm transition to ALARM. Note how many periods it took.
4. Stop the load and watch it return to OK. Then terminate the instance while the alarm still exists and observe what INSUFFICIENT_DATA looks like for a dead source.
5. Teardown: delete the alarm and the instance; run `aws cloudwatch describe-alarms --alarm-names <name>` and `aws ec2 describe-instances` filtered by your tags and confirm both return nothing.

**Good answer:** "The alarm went ALARM after 2 of 3 consecutive 60-second periods exceeded 20% CPU; the History JSON's reasonData names the breaching datapoints and the threshold rule. With missing data treated as breaching, terminating the instance moved the alarm to ALARM via missing data, not via a real measurement — which is why missing-data treatment must match what silence means for that metric."

## DR2 (Task 1.1): The CloudWatch agent — memory metric, log file, filter, retention (45 min)
**Labs:** [Lab 01](../../knowledge/labs/01-disposable-alarm-and-iac/README.md)

**Cost:** under $0.05 (same tiny instance as DR1; CloudWatch Logs ingestion is small). **Setup:** reuse the DR1 instance or launch another t4g.nano; install the CloudWatch agent and give its instance role `CloudWatchAgentServerPolicy` (or an equivalent inline policy). **Teardown:** delete the log group and any metric-filter-created alarm; terminate the instance; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The agent's own log and whether it authenticates | `/opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log` on the instance |
| The published memory metric | CloudWatch → All metrics → CWAgent namespace → `mem_used_percent` |
| The log group and its retention setting | CloudWatch → Logs → Log groups → the group → Retention configuration |
| The metric filter and its created metric | CloudWatch → Logs → Log groups → the group → Metrics filters |

1. Install and configure the agent (JSON configuration with the `metrics` collection enabled for memory). Verify `mem_used_percent` appears in the CWAgent namespace.
2. Configure the agent to collect one application log file (write a line to `/var/log/app.log` in a loop), and confirm the log group appears.
3. Set the log group's retention to 1 day. Explain in one sentence why "Never expire" is the default and what it costs.
4. Create a metric filter that counts lines matching `ERROR`, then create an alarm on the resulting metric with 1-of-1 evaluation. Generate 20 ERROR lines and watch the alarm fire; read the alarm History to confirm the datapoint.
5. Run one Logs Insights query from scratch against the log group (for example `filter @message like /ERROR/ | stats count() as errors by bin(5m)`), and save it.
6. Teardown: delete the alarm and metric filter, delete the log group, terminate the instance; verify with `aws logs describe-log-groups` and `aws cloudwatch describe-alarms` that nothing remains.

**Good answer:** "Memory is an OS-level metric the hypervisor cannot see, so only the agent can publish it; the agent authenticates with the instance role, so a missing logs:PutLogEvents permission shows up as AccessDenied in amazon-cloudwatch-agent.log, not in the Console. Retention caps the storage bill; the metric filter turns log lines into a countable metric that alarms like any other."

## DR3 (Task 1.2): EventBridge → SNS, and a composite alarm (30 min)
**Labs:** [Lab 01](../../knowledge/labs/01-disposable-alarm-and-iac/README.md)

**Cost:** under $0.05 (SNS email notifications are free-tier friendly at this volume). **Setup:** create an SNS topic and subscribe your email; create an EventBridge rule matching EC2 instance state-change events; reuse a stopped/started instance from DR1 if available, or start/stop one tiny instance. **Teardown:** delete the SNS topic (which removes subscriptions), the rule, and the composite alarm; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The subscription state of your email | SNS → Topics → the topic → Subscriptions (note `PendingConfirmation` vs delivered) |
| The rule's event pattern and target | EventBridge → Rules → the rule → the pattern editor and Targets |
| Why nothing arrived while PendingConfirmation | SNS subscription semantics: unconfirmed subscriptions receive nothing |
| The composite alarm's rule expression | CloudWatch → Alarms → the composite alarm → its rule expression (AND of two metric alarms) |

1. Create the SNS topic and subscription. Observe the subscription stays `PendingConfirmation`; confirm via the email, then watch it become delivered. Explain why DR1-style automation would silently fail before confirmation.
2. Create an EventBridge rule with a pattern for `aws.ec2` → `EC2 Instance State-change Notification` with state `stopped`, targeting the SNS topic. Stop an instance and confirm the email arrives; read the event JSON in the notification and identify `userIdentity`-equivalent fields available in EventBridge.
3. Create two metric alarms (CPUUtilization > 20; StatusCheckFailed_System >= 1) on the same instance, then a composite alarm combining them with AND. No actions on the two children — only the composite notifies SNS.
4. Put the composite into ALARM (generate load for one child while failing the other is not possible on demand — instead lower both thresholds temporarily) and confirm exactly one notification path fires.
5. Teardown: delete the composite and metric alarms, the EventBridge rule, and the SNS topic; verify with `aws events list-rules`, `aws sns list-topics`, and `aws cloudwatch describe-alarms` that nothing remains.

**Good answer:** "EC2 publishes every state-change transition to EventBridge regardless of cause, so the rule catches OS-level shutdowns that a CloudTrail StopInstances filter would miss. SNS delivers nothing to a PendingConfirmation subscription — the confirmation email is part of the delivery path, not paperwork. The composite alarm holds the AND logic and the actions, so the children stay silent and noise drops."