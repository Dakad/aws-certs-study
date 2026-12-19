# Domain 5 drills: networking and content delivery

These drills train the Domain 5 gaps from restart plan Part 3.2: NACL statelessness with ephemeral ports plus Flow Logs and Reachability Analyzer evidence, the S3 gateway endpoint, and CloudFront with origin access control. DR19 (added 2026-12-19) covers Route 53 routing policies and a WAF web ACL. All drills run in the personal lab account (profile `personal-cloudops-lab`, region `eu-north-1`). DR13 and DR14 can share one VPC in the same session; DR15 and DR19's WAF half can share one distribution/ALB in the same session.

**Safety reminder (every drill):** confirm identity with `aws sts get-caller-identity --profile personal-cloudops-lab --region eu-north-1` before mutating; tag every resource `study=soa-c03` and `drill=<id>`; end every drill with the teardown step and its verification. Do not create a NAT gateway in these drills — the no-NAT constraint is the lesson. Cost guardrails (Budgets alerts at $10 and $25) must exist before DR13.

## DR13 (Task 5.3): NACL ephemeral ports, Flow Logs ACCEPT/REJECT, and one Reachability Analyzer path (45 min)
**Labs:** [Lab 02](../../knowledge/labs/02-network-reachability/README.md)

**Cost:** under $0.50 (two t4g.nano instances for ~45 minutes; each Reachability Analyzer analysis run is the main item — check the VPC pricing page's Network Analysis section). **Setup:** a VPC with a public subnet (default NACL) and a private subnet (custom NACL you deliberately break), VPC Flow Logs on the private subnet publishing to CloudWatch Logs, and one instance in each subnet. **Teardown:** delete the flow log, instances, custom NACL, and VPC; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The custom NACL's inbound and outbound rules and their numbers | VPC → Network ACLs → the custom NACL; rules are evaluated lowest number first, first match wins |
| The REJECT record in Flow Logs | CloudWatch Logs → the flow log group → query `action = "REJECT"` — the record shows srcaddr/dstaddr/srcport/dstport/protocol of the rejected flow |
| Why the rejection happened | The NACL is stateless: the inbound rule allows TCP 22 in, but the response leaves the subnet on an ephemeral port and needs its own outbound rule |
| The blocking component Reachability Analyzer names | VPC → Reachability Analyzer → the analysis result: hop-by-hop path when reachable, the blocking component (NACL rule) when not |

1. Build the topology: VPC 10.0.0.0/16, public subnet 10.0.0.0/24 (default NACL), private subnet 10.0.1.0/24 with a custom NACL whose rules you control. Create one t4g.nano in each subnet (instance A public, instance B private; no NAT anywhere). Before breaking anything, write down your prediction of what `nc -zv <B-private-ip> 22` from A will do.
2. Enable VPC Flow Logs on the private subnet publishing to a CloudWatch Logs log group (capture all traffic). Wait a few minutes — flow logs are not real-time.
3. Break the custom NACL on purpose: make its outbound rules allow only TCP 22 (or deny all outbound except the rule-100-style minimum) so the return traffic from B cannot leave. From A, attempt `nc -zv 10.0.1.x 22` (or an SSH attempt). Observe the timeout, then find the matching records in the flow log group: the REJECT record's srcport/dstport tell you which port range the NACL blocked.
4. Fix it: add an outbound NACL rule allowing the ephemeral range (TCP 1024–65535, or all traffic outbound) to the public subnet. Retry from A — the connection now succeeds. Find the ACCEPT record pair in the flow logs and explain why a stateful firewall would have produced no REJECT at all.
5. Run one Reachability Analyzer path while the NACL is still broken: `aws ec2 create-network-insights-path --source <instance-B-id> --destination <instance-A-id> --protocol TCP`, then `aws ec2 start-network-insights-analysis --network-insights-path-id <nip-...>`, then `aws ec2 describe-network-insights-analyses --network-insights-analysis-ids <nia-...>`. Read the result: `NetworkPathFound` and the `Explanations` array naming the blocking component. Fix the NACL, run the analysis again, and confirm the hop-by-hop forward and return path components. Note the per-analysis charge.
6. Teardown: delete the Reachability Analyzer analysis (`aws ec2 delete-network-insights-analysis`) and then its path (`aws ec2 delete-network-insights-path`), delete the flow log, terminate both instances, delete the custom NACL, and delete the VPC; verify: `aws ec2 describe-vpcs`, `describe-flow-logs`, and `describe-network-insights-analyses` return nothing for your resources.

**Good answer:** "The NACL rejected the return traffic, not the request: the inbound rule allowed TCP 22 in, but because NACLs are stateless, B's response — source port 22 to A's ephemeral port — is a separate outbound evaluation, and without an outbound rule for the ephemeral range it was rejected. The Flow Logs REJECT record is the evidence (srcaddr, dstaddr, srcport, dstport, protocol); Reachability Analyzer names the same blocker from configuration alone, without a single packet. A security group, being stateful, would have allowed the response automatically."

## DR14 (Task 5.1): S3 gateway endpoint from a private subnet (30 min)
**Labs:** [Lab 02](../../knowledge/labs/02-network-reachability/README.md)

**Cost:** free (gateway endpoints have no additional charge; reuse DR13's VPC and instances the same day, or recreate the minimal topology). **Setup:** an S3 gateway endpoint for the service `com.amazonaws.<region>.s3` attached to the private subnet's route table. **Teardown:** delete the endpoint, then the DR13 resources; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The route the endpoint adds | VPC → Route tables → the private subnet's route table: a route whose destination is the AWS-managed S3 prefix list (`pl-...`) and whose target is the endpoint (`vpce-...`) |
| The endpoint itself | VPC → Endpoint endpoints (or `aws ec2 describe-vpc-endpoints --service-name com.amazonaws.eu-north-1.s3`) |
| Proof traffic used the endpoint | From the private instance (no internet route at all): `aws s3 ls` / put+get an object succeeds; `aws ec2 describe-route-tables` shows the prefix-list route |
| What breaks when you delete the endpoint | The same S3 call from the private subnet now fails — there is no IGW or NAT route to the public S3 endpoint |

1. Reuse DR13's VPC (or create the minimal one: private subnet, no IGW/NAT route to the internet for the test instance). Create the S3 gateway endpoint for `com.amazonaws.eu-north-1.s3`, selecting the private subnet's route table.
2. Read the route table: find the route the endpoint added — destination is the AWS-managed prefix list for S3, target is `vpce-...`. Explain why this route works without an internet gateway: the target is a VPC-native resource, not an internet-routable address, and the traffic never leaves the AWS network.
3. Give the private instance an instance profile with S3 read/write (or use the DR13 instance's profile), then from inside it run `aws s3 ls`, upload an object, and read it back. Confirm success with no NAT gateway and no public IP on the instance.
4. Prove the dependency: delete the gateway endpoint and repeat the `aws s3 ls` from the private instance — it now fails. Note the exact error and explain it with the route table evidence.
5. Teardown: (recreate the endpoint if you want to keep studying, otherwise) delete the endpoint and the DR13 VPC resources; verify: `aws ec2 describe-vpc-endpoints` returns nothing for your service and `describe-vpcs` shows no leftover VPC.

**Good answer:** "The gateway endpoint is not a network hop you route around — it is a target in the route table. Adding it inserts a route for the S3 prefix list pointing at `vpce-...`, so S3-bound traffic from the private subnet resolves through the endpoint instead of the public S3 IP space, with no IGW, no NAT, and no additional charge. Deleting the endpoint removes the route, and the private instance loses S3 access immediately — the route table is the evidence of both states."

## DR15 (Task 5.2): CloudFront with OAC, invalidation, and a cache-policy change (45 min)
**Labs:** [Lab 02](../../knowledge/labs/02-network-reachability/README.md)

**Cost:** cents (a handful of requests and one invalidation; an enabled distribution with no traffic is essentially free — disable it at teardown). **Setup:** a private S3 bucket, an origin access control (OAC) plus the bucket policy that allows only your distribution, and a CloudFront distribution in front of the bucket. **Teardown:** disable the distribution and wait for it to be disabled, delete it, empty and delete the bucket; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The bucket policy that locks the bucket to CloudFront | S3 → the bucket → Permissions → Bucket policy: principal `cloudfront.amazonaws.com`, action `s3:GetObject`, condition `AWS:SourceArn` = the distribution ARN; Block Public Access stays on |
| Proof direct S3 access is blocked | `curl` the S3 HTTPS URL of an object → 403 AccessDenied, while the CloudFront domain returns 200 |
| The cache state of an object | Create an invalidation (`aws cloudfront create-invalidation --distribution-id <id> --paths "/<key>"`) and watch the old content disappear only after it completes |
| What the cache policy controls | CloudFront → the distribution → Behaviors → the cache policy attached to the behavior (cache key settings and TTL); compare with an origin request policy if you create one |

1. Create the distribution with the S3 origin and restrict access to the bucket (the console wizard creates the OAC and the bucket policy for you, or create them yourself). Upload a small object and fetch it two ways: via the CloudFront domain (200) and via the S3 HTTPS URL (403). Explain which policy produces the 403.
2. Update the object in S3 with new content. Fetch it via CloudFront and observe that you still get the old content — the edge cache is serving it per the cache policy's TTL. Write down the expected TTL behavior before you test anything else.
3. Create an invalidation for the object's path, watch its status go Incomplete → Completed, and fetch again: the new content appears. Note how long the invalidation took and what it cost (check current CloudFront pricing for invalidations).
4. Change the caching behavior: attach a cache policy with minimum TTL 0 (for example the managed `CachingDisabled` policy) to the behavior, or tighten/loosen the TTL as you choose. Update the object in S3 again and fetch via CloudFront without an invalidation. Observe whether the new content appears immediately and explain the difference from step 2.
5. Optional (time allowing): create an origin request policy and attach it to the behavior, then compare what reaches the origin with S3 server access logs or by observing which headers the origin receives — cache policy decides what is cached, origin request policy decides what is forwarded.
6. Teardown: disable the distribution (`aws cloudfront get-distribution-config` → edit `Enabled` to false → `aws cloudfront update-distribution` with the if-match ETag), wait for the status to become Disabled, delete the distribution, empty and delete the bucket, and verify: `aws cloudfront list-distributions` shows no enabled distribution and `aws s3 ls` on your bucket fails.

**Good answer:** "OAC signs CloudFront's requests to S3, and the bucket policy allows only that distribution's ARN, so the bucket has no public path — direct S3 URLs get 403 while CloudFront gets 200. The cache policy owns the cache: TTL settings decide how long stale content survives (step 2) and an invalidation forces removal (step 3); a minimum-TTL-0 cache policy makes every request go to the origin (step 4). The origin request policy is a different lever — it decides which headers, cookies, and query strings the origin ever sees."

## DR19 (Tasks 5.1/5.2): Route 53 routing policies and a WAF web ACL in front of a protected resource (45 min)
**Labs:** [Lab 02](../../knowledge/labs/02-network-reachability/README.md)

**Cost:** Route 53: a standard hosted zone is $0.50/month for the first 25 zones, but a zone deleted within 12 hours of creation is not charged; standard queries bill at $0.40 per million and latency-based-routing queries at $0.60 per million — a drill's worth of `dig` queries is a fraction of a cent. WAF (pricing through 2027-01-31): web ACL $5/month and each rule $1/month, prorated hourly, plus $0.60 per million requests; a same-day session costs cents. Note that AWS WAF pricing changes on 2027-02-01 to per-protected-resource billing ($0.01/hour per resource, about $7.30/month). **Setup:** a public hosted zone (for a domain you own, or an unregistered name you query directly), a few routing-policy records, and a WAF web ACL with one rule attached to a CloudFront distribution or ALB (reuse the DR15 distribution the same day if you run these together). **Teardown:** delete the hosted zone within 12 hours of creation, disassociate and delete the web ACL, tear down any ALB created for the drill; verify nothing remains.

| Find | Where it is (answer) |
|---|---|
| The zone's authoritative name servers | `aws route53 get-hosted-zone` → `DelegationSet.NameServers`; query them directly with `dig @<ns> <record>` — the zone answers even without registrar delegation |
| What each routing policy puts in the record set | `aws route53 list-resource-record-sets` → the weighted set carries `Weight` values; latency-based records resolve by the querier's location, so the answer depends on where the query originates |
| The WAF rule, its statement, and its action | WAF console → the web ACL → Rules; the rule's statement (e.g. a path pattern) and action (block/allow/count) decide the response |
| The blocked vs allowed response | `curl` the protected path: the WAF rule's action produces its response (e.g. 403 for block) while an allowed path returns the origin's response |
| Where the WAF charges come from | The WAF pricing page: web ACL $5/month + rule $1/month + $0.60 per million requests through 2027-01-31; per-protected-resource billing from 2027-02-01 |

1. Create a public hosted zone. Use a domain you own if you have one; otherwise use any syntactically valid unregistered name — the zone answers queries sent directly to its name servers regardless of public delegation. Get the four name servers (`aws route53 get-hosted-zone` or the Console) and run `dig @<ns> <zone> NS` to confirm you are talking to the authoritative servers.
2. Create a weighted record set with two A records at different weights (e.g. 70/30 pointing at two addresses you control, or two documentation addresses), then query it repeatedly with `dig @<ns>` and observe the distribution. Note the query billing tier: weighted/failover/multivalue records bill as standard queries ($0.40 per million).
3. Create a latency-based routing record set with two values and query it from your location; note that latency-based-routing queries bill at a higher rate ($0.60 per million) and that the answer depends on the resolver's location, not on weights. Optional (time allowing): create a Route 53 health check on an AWS endpoint (the first 50 AWS-endpoint health checks are free) and a failover record pair; watch the health-check status flip when you point the check at a dead endpoint.
4. Create a WAF web ACL with one rule whose statement matches a path prefix (e.g. `/blocked`) with action `block`, and associate it with a protected resource: reuse the DR15 CloudFront distribution the same day (attach the web ACL before DR15's teardown disables it), or create a minimal ALB and tear it down in the same session. Test both paths with `curl`: the blocked path gets the rule's action, the allowed path reaches the origin.
5. Record the billing dimensions while the web ACL exists (web ACL, rules, requests) and read the pricing page's two regimes — through 2027-01-31 and from 2027-02-01. The exam is 2027-02-12, so know that WAF moved to per-protected-resource billing the month before it.
6. Teardown: delete the hosted zone within 12 hours of creation (the pricing page exempts it from the $0.50 charge), disassociate the web ACL from its resource and delete the web ACL (`aws wafv2` calls or the Console), delete any ALB created for the drill, delete any health check you created, and verify: the zone no longer appears in `aws route53 list-hosted-zones` (by name), `aws wafv2 get-web-acl` no longer returns your ACL, and no ALB remains.

**Good answer:** "A public hosted zone answers queries sent directly to its name servers even without registrar delegation, so routing policies are observable without owning a domain — weighted sets split by weight, latency-based sets answer by the querier's location, and the query types bill at different rates ($0.40 vs $0.60 per million). A zone deleted within 12 hours of creation is not charged, which is why the drill deletes it the same day. WAF evaluates its rules per request against the associated resource: the rule's statement and action decide the response, and the billing dimensions (web ACL, rules, requests through 2027-01-31; per-protected-resource from 2027-02-01) are why the drill removes the ACL the same session."