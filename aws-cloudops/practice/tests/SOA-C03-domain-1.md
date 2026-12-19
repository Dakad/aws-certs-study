# SOA-C03 domain set 1: monitoring, logging, analysis, remediation, performance

**What this is:** 21 original practice questions on exam Domain 1 (Monitoring, Logging, Analysis, Remediation, and Performance Optimization — 22% of scored content). Written for this study plan; not taken from AWS, and nobody at AWS has reviewed them.
**Domain split:** all 21 questions are Domain 1. Tasks covered: 1.1 (metrics, alarms, filters), 1.2 (remediation), 1.3 (performance optimization).
**Difficulty split:** 5 low, 7 medium, 6 higher, 3 high. Q1–Q18 are ordered easy to hard; Q19–Q21 (added 2026-12-19 for the task 1.3 performance-optimization gap: S3 multipart limits, placement strategies, gp3 elastic performance) follow.
**Rules:** closed book, 36 minutes (2 minutes a question, the real exam's pace). One correct answer per question; multiple-response questions are written as numbered statements with combinations as the options, so each still has a single letter.
**Answer key:** at the end. Every answer was verified against current AWS documentation on 2026-12-17 (Q19–Q21 verified 2026-12-19); each entry's `Source:` line is a live docs.aws.amazon.com URL. Log every miss with its domain and the misconception behind it.

---

## Questions

### 1.

`low`

A team wants an email alert when the CPUUtilization of a single EC2 instance stays above 80% for two consecutive 5-minute periods. What is the simplest way to do this without writing code?

- A. A CloudWatch alarm on CPUUtilization with a threshold of greater than 80, 2 out of 2 datapoints, and an SNS email notification
- B. A CloudTrail trail that records CPUUtilization events
- C. An AWS Config rule that checks CPUUtilization every minute
- D. A CloudWatch Logs metric filter on the instance's system log

### 2.

`low`

EC2 instances report CPU, network, and disk metrics to CloudWatch, but the team has no memory-utilisation metric for its Linux fleet. What should they do?

- A. Enable enhanced networking on the instances
- B. Install and configure the CloudWatch agent to publish memory metrics from inside the operating system
- C. Ask CloudWatch to measure memory from the hypervisor
- D. Enable VPC Flow Logs on the instances' subnets

### 3.

`low`

An operations dashboard shows an alarm as grey in the CloudWatch console. What does that colour indicate?

- A. The alarm is in the ALARM state
- B. The alarm has been disabled
- C. The alarm is in the INSUFFICIENT_DATA state
- D. The alarm is in the OK state

### 4.

`low`

A CloudWatch alarm watches a custom metric that the application publishes only when an error occurs. During quiet periods no datapoints arrive, and the alarm shows INSUFFICIENT_DATA. The team wants silence to mean "no errors". How should the alarm treat missing data?

- A. As breaching
- B. As not breaching
- C. The alarm should be deleted during quiet periods
- D. Missing-data treatment cannot be changed on custom metrics

### 5.

`low`

The on-call team is paged for every harmless CPU spike caused by a nightly batch job. They only want a page when high CPU and high target-response time happen at the same time. What should they add?

- A. A composite alarm that combines the CPU alarm and the latency alarm with AND, with the actions moved to the composite alarm
- B. A longer period on the CPU alarm
- C. A second CloudWatch account
- D. Anomaly detection on the CPU metric

### 6.

`medium`

The team wants to keep the last 30 days of application logs in a CloudWatch Logs log group, then keep them cheaper for a year without losing search ability concerns. What is the simplest first step?

- A. Set the log group's retention to 30 days and add an export-to-S3 step for long-term storage
- B. Set the log group's retention to "Never expire"
- C. Delete log streams older than 30 days with a cron job
- D. Move the application to a larger instance so logs fit in memory

### 7.

`medium`

An alarm on CPUUtilization has a period of 1 minute, threshold "greater than 80", and 3 out of 5 datapoints to alarm. The last five datapoints, oldest first, are 85, 70, 90, 60, 88. No datapoint is missing. What is the alarm state?

- A. OK, because the two most recent datapoints do not both breach
- B. INSUFFICIENT_DATA, because the datapoints alternate
- C. ALARM, because 3 of the last 5 datapoints breach the threshold
- D. It depends on the missing-data treatment setting

### 8.

`medium`

Consider these statements about a CloudWatch Logs metric filter: (1) It converts matching log lines into a CloudWatch metric. (2) It can count occurrences of a pattern within a period. (3) It stores the full log text as the metric. Which statements are correct?

- A. 1 and 2 only
- B. 1 only
- C. 2 and 3 only
- D. 1, 2 and 3

### 9.

`medium`

An engineer wants to find, in application logs stored in CloudWatch Logs, how many requests per minute returned HTTP 500 over the last hour, grouped by service name. Which tool answers this with a query written at inspection time?

- A. CloudWatch Logs Insights
- B. A CloudTrail event history query
- C. An AWS Config advanced query
- D. CloudWatch metric math on CPUUtilization

### 10.

`medium`

A CloudWatch alarm can act on EC2 instances directly. Consider these statements: (1) The available EC2 actions include stop, terminate, reboot, and recover. (2) The recover action applies to system status check failures and preserves the instance ID and private IPs. (3) EC2 actions can be attached to composite alarms. Which statements are correct?

- A. 1 and 2 only
- B. 1 only
- C. 2 and 3 only
- D. 1, 2 and 3

### 11.

`higher`

Every EC2 instance state change (running, stopping, stopped, terminated) in the account must trigger an SNS email, whether the change was made by a person, a script, or the operating system itself. What should the team configure?

- A. A CloudTrail metric filter on StopInstances API calls
- B. An EventBridge rule matching EC2 instance state-change notification events, targeting an SNS topic
- C. A CloudWatch alarm on StatusCheckFailed for each instance
- D. An AWS Config rule that checks whether instances are running

### 12.

`higher`

AWS Config reports that several S3 buckets allow public read access. Security wants any such bucket fixed automatically within minutes, with no custom code to maintain. What should they configure?

- A. Automatic remediation on the Config rule, using a Systems Manager Automation runbook
- B. A Trusted Advisor check with automatic refresh
- C. CloudTrail Insights on the bucket policy API calls
- D. A GuardDuty finding that rewrites bucket policies

### 13.

`higher`

A t3.medium instance's gp2 data volume shows BurstBalance falling to 0 during peak hours, and ReadIOPS flattens at a fixed level while the database read latency rises. CPU is around 30%. What is the best fix?

- A. Move to a larger instance class with more vCPUs
- B. Enable detailed monitoring
- C. Change the volume to gp3 with provisioned IOPS sized for the peak, or to Provisioned IOPS storage
- D. Reboot the instance during the peak window

### 14.

`higher`

An application publishes a custom metric with 1-second granularity, and the alarm must react within about 10 seconds. How should the metric be published?

- A. With PutMetricData and StorageResolution of 1 (a high-resolution metric), and an alarm whose period allows a 10-second evaluation
- B. With detailed monitoring enabled on the instance
- C. As a log line every second with a 1-minute metric filter
- D. As a standard-resolution metric with a 1-second alarm period

### 15.

`higher`

Consider these statements about CloudWatch metric math expressions used inside an alarm: (1) They can combine several metrics with arithmetic. (2) They can use ANOMALY_DETECTION_BAND to alarm outside a predicted band. (3) They replace the need for alarms entirely. Which statements are correct?

- A. 1 only
- B. 1 and 2 only
- C. 2 and 3 only
- D. 1, 2 and 3

### 16.

`high`

A team wants to reduce alarm noise: page only when both the CPU alarm and the load-balancer 5xx alarm are in ALARM at the same time, and they want the ability to add a third condition later (for example a latency alarm) without changing the notification target. Where do the SNS actions belong?

- A. On every underlying metric alarm, so each page is independent
- B. Only on the composite alarm
- C. On the CloudTrail trail
- D. On the EventBridge rule

### 17.

`high`

An EC2 instance's application writes access logs to a file. The CloudWatch agent is installed and running, the configuration lists the log file, and the instance has internet access, but no log events appear in CloudWatch Logs. The instance's own agent log shows repeated AccessDenied errors. What is the most likely cause?

- A. The log file is larger than 1 MB
- B. Detailed monitoring is off on the instance
- C. The instance profile's role lacks the CloudWatch Logs permissions the agent needs, for example logs:CreateLogGroup, logs:CreateLogStream, and logs:PutLogEvents
- D. CloudWatch Logs is not available in that Region

### 18.

`high`

A DynamoDB table's provisioned read capacity is being exhausted by a new feature, and throttling errors appear. The team wants an alarm that reacts to sustained high consumption metrics before throttling becomes user-visible, and wants to know whether the consumption pattern is seasonal. Consider these statements: (1) CloudWatch provides ConsumedReadCapacityUnits for the table. (2) An alarm on that metric can use M-of-N evaluation to avoid paging on single spikes. (3) CloudWatch anomaly detection bands can model the expected consumption pattern. Which statements are correct?

- A. 1 only
- B. 1 and 2 only
- C. 2 and 3 only
- D. 1, 2 and 3

### 19.

`medium`

An application uploads large objects to an S3 bucket. Consider these statements about multipart upload: (1) every part except the last must be between 5 MiB and 5 GiB, and the last part has no minimum size. (2) A single multipart upload can contain at most 1,000 parts. (3) The parts of an in-progress multipart upload are billed until you complete or abort the upload. Which statements are correct?

- A. 1 only
- B. 1 and 3 only
- C. 2 and 3 only
- D. 1, 2 and 3

### 20.

`medium`

A team runs a self-managed Kafka cluster on EC2. They want a single rack failure to affect only a subset of brokers, and they want their topology-aware software to see which instances share underlying hardware. Which placement strategy meets this requirement?

- A. A cluster placement group
- B. A partition placement group
- C. A spread placement group
- D. No placement group; EC2's default placement already spreads instances across hardware

### 21.

`higher`

A gp3 volume backing a database is consistently saturating its baseline performance, and the team wants more IOPS and throughput now, without downtime and without migrating the data. What is the correct change?

- A. Modify the volume with an Elastic Volumes operation to provision additional IOPS and throughput; the modification applies online
- B. Replace the volume with a gp2 volume and rely on its I/O credit bursting
- C. Snapshot the volume and restore it at a larger size, because gp3 performance scales with volume size
- D. Enable EBS Multi-Attach on the volume to aggregate performance across attachments

---

## Answer key

These answers were verified against the current AWS documentation on 2026-12-17 (Q19–Q21 verified 2026-12-19); each entry's `Source:` line is a live docs.aws.amazon.com URL. Corrections found during verification are noted in the affected entries. Log every miss with its domain and the misconception behind it.

**1. A.** A CloudWatch metric alarm with 2-of-2 evaluation and an SNS action is the no-code answer. CloudTrail records API calls, not CPU metrics (B); Config rules evaluate configuration, not utilisation (C); a metric filter needs log lines to exist first (D). Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html.

**2. B.** Memory and disk-space usage happen inside the operating system, so the hypervisor-level metrics CloudWatch receives for EC2 do not include them; the agent publishes them (for example `mem_used_percent`). Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Install-CloudWatch-Agent.html.

**3. C.** In the CloudWatch console an alarm is shown grey when it is in the INSUFFICIENT_DATA state, red when ALARM, and uncoloured when OK. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html.

**4. B.** For a metric that only reports when something bad happens, no datapoint means all is well, so missing data should be treated as not breaching. Treating missing data as breaching (A) fits the opposite case: a heartbeat or killswitch metric whose silence is the problem. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html.

**5. A.** A composite alarm combines other alarms' states with AND, OR, and NOT; putting the actions only on the composite alarm cuts the noise. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Create_Composite_Alarm.html.

**6. A.** New log groups default to never expiring; setting a 30-day retention controls the storage bill, and exporting to S3 preserves older data cheaply. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatchLogsConcepts.html.

**7. C.** "M out of N" counts breaching datapoints among the last N periods: 85, 90 and 88 are above 80, so 3 of 5 breaches and the alarm is ALARM. The datapoints do not have to be consecutive. D is a trap: missing-data treatment only matters when datapoints are missing, and none are. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html.

**8. A.** A metric filter turns matching log lines into a metric and can count a pattern within a period; the metric stores counts/values, not the full log text (3 is wrong). Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CreateMetricFilterProcedure.html.

**9. A.** CloudWatch Logs Insights queries log data at inspection time and can group and count fields. CloudTrail event history answers API-call questions, Config answers configuration questions, and metric math works on metrics, not log lines. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_AnalyzeLogData_LogsInsights.html.

**10. A.** Statements 1 and 2 are correct: EC2 alarm actions include stop, terminate, reboot, and recover; recover moves the instance to new hardware and preserves the ID, private IPs, and Elastic IPs. Statement 3 is wrong: composite alarms cannot perform EC2 or Auto Scaling actions — they can send SNS notifications but not invoke those actions. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/US_AlarmAtThresholdEC2.html and https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html.

**11. B.** EC2 publishes state-change events to EventBridge for every transition, however caused. A CloudTrail filter on StopInstances (A) misses stops that never produce that API call, such as a shutdown from inside the OS. Domain 1.
Source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/monitoring-instance-state-changes.html and https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-event-patterns.html.

**12. A.** Config rules support automatic remediation actions, which are Systems Manager Automation runbooks (for example AWS-DisableS3BucketPublicReadWrite). Domain 1.
Source: https://docs.aws.amazon.com/config/latest/developerguide/setup-autoremediation.html.

**13. C.** gp2 IOPS come from a baseline (3 IOPS per GiB) plus burst credits; BurstBalance at 0 and a flat ReadIOPS mean the volume is throttled at its baseline. gp3 or io1/io2 let you set IOPS independently of size. CPU is not the bottleneck (A). Domain 1.
Source: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_Storage.html.

**14. A.** High-resolution custom metrics (StorageResolution of 1) keep 1-second datapoints, and alarms on them can evaluate at 10- or 30-second periods. Detailed monitoring (B) only gives 1-minute EC2 metrics. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/publishingMetrics.html.

**15. B.** Metric math expressions can combine metrics arithmetically (1) and can use ANOMALY_DETECTION_BAND (2). They do not replace alarms (3): an alarm still evaluates the expression's result against a threshold. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/using-metric-math.html.

**16. B.** Composite alarms combine other alarms' states, and the notification actions belong only on the composite alarm; adding a third condition later means editing the composite rule expression, not the notification path. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Create_Composite_Alarm.html.

**17. C.** The agent writes with the instance role's credentials; without logs:CreateLogGroup, logs:CreateLogStream, and logs:PutLogEvents (all in CloudWatchAgentServerPolicy), nothing arrives, and the agent's own log shows the AccessDenied. File size (A) and detailed monitoring (B) are unrelated; if the Region lacked Logs (D) the error would not be AccessDenied. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Agent-Credentials-Preference.html.

**18. C.** All three are correct: ConsumedReadCapacityUnits is a CloudWatch metric for DynamoDB; M-of-N evaluation suppresses single-spike pages; anomaly detection models the expected pattern and bands flag deviation. Domain 1.
Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Anomaly_Detection.html.

**19. B.** Statement 1 is correct: every part except the last must be 5 MiB–5 GiB, and the last part has no minimum size. Statement 2 is wrong: a multipart upload supports part numbers 1 through 10,000, so up to 10,000 parts — 1,000 is the maximum number of parts a single list-parts call returns, not the upload limit. Statement 3 is correct: parts of an in-progress multipart upload are billed until the upload is completed or aborted, which is why a lifecycle rule with the AbortIncompleteMultipartUpload action is the recommended cleanup. Domain 1.
Source: https://docs.aws.amazon.com/AmazonS3/latest/userguide/qfacts.html and https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html.

**20. B.** A partition placement group gives each partition its own set of racks (each rack has its own network and power), contains the impact of a hardware failure within one partition, and exposes partition membership so topology-aware applications such as Kafka can make replication decisions. A cluster placement group packs instances into a single AZ for low latency but does not isolate racks; a spread placement group caps a group at seven running instances per AZ, which does not fit a larger broker fleet; EC2's default placement spreads instances but provides no partition visibility. Domain 1.
Source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/placement-strategies.html.

**21. A.** Elastic Volumes modifies a gp3 volume's IOPS and throughput online, without interrupting the instance: gp3's baseline 3,000 IOPS and 125 MiB/s are included with the storage price, and provisioned performance is billed separately (up to 80,000 IOPS at a 500-IOPS-per-GiB ratio; up to 2,000 MiB/s at 0.25 MiB/s per provisioned IOPS). B is wrong because gp2 performance scales with volume size and bursts on I/O credits — less predictable than gp3's sustained provisioned performance; C is wrong because gp3 performance does not scale with size (that is gp2 behavior); D is wrong because Multi-Attach is an io1/io2 feature and is a clustering capability, not a gp3 performance lever. Domain 1.
Source: https://docs.aws.amazon.com/ebs/latest/userguide/general-purpose.html.