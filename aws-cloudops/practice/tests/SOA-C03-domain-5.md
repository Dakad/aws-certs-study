# SOA-C03 domain set 5: networking and content delivery

**What this is:** 22 original practice questions on SOA-C03 Domain 5 (Networking and Content Delivery, 18% of scored content), written for this study plan. They target the networking gaps from restart plan Part 3.2: VPC endpoints and PrivateLink, NACL evaluation and statelessness, Flow Logs, Reachability Analyzer, Route 53 routing policies, CloudFront caching and invalidation, Global Accelerator, Site-to-Site VPN, WAF web ACL scope, and network cost optimization. NAT-gateway routing, OAC for private S3, private hosted zones, peering vs Transit Gateway, and WAF rate-based rules are already covered in sets 1–2 and are only touched as combinations here. Q19–Q20 (NLB listener protocols: TCP passthrough versus TLS termination, and layer-7 routing) and Q21–Q22 (security-group direction for health checks and for client traffic) were added 2026-12-20 after an external practice quiz exposed those gaps.
**Method:** weekday Daily 10 recall draws from this file; order is easy to hard. Multiple-response questions are written as numbered statements with combinations as the options, so each still has a single letter.
**Answer key:** at the end. Every answer was verified against current AWS documentation on 2026-12-17; Q19–Q22 on 2026-12-20. Each entry's `Source:` line is a live docs.aws.amazon.com URL. Log every miss with its domain and the misconception behind it.

---

## Questions

### 1.

`low`

A custom network ACL has these rules: rule 100 allows TCP port 443, rule 200 denies TCP port 443, and rule 300 allows all traffic. A request arrives at the subnet on port 443. How do network ACLs evaluate the rules?

- A. The request is denied, because deny rules always take precedence over allow rules
- B. Rule 100 matches, is applied, and no further rules are evaluated
- C. All matching rules are evaluated, and the most specific one wins
- D. Rules are evaluated in the order they were created, regardless of rule number

### 2.

`low`

Which statement about VPC Flow Logs is correct?

- A. Flow logs provide a real-time stream of every IP packet that crosses a VPC
- B. Flow logs capture only accepted traffic; rejected traffic cannot be logged
- C. Flow logs are not real-time: after you create one, it can take several minutes before data collection and publishing begins
- D. Flow logs can publish to CloudWatch Logs or Amazon S3, but only one flow log may exist per account

### 3.

`low`

An application runs behind an Application Load Balancer in eu-west-1 and another in ap-southeast-1. The company wants each user's DNS query answered from the Region that gives that user the lowest network latency. Which Route 53 routing policy fits?

- A. A latency-based routing policy
- B. A weighted routing policy
- C. A failover routing policy
- D. A geolocation routing policy

### 4.

`low`

A web ACL contains a rule that matches requests from a set of IP addresses, and the rule's action is Count. After the rule matches a request, what does AWS WAF do?

- A. The request is blocked and no later rules are evaluated
- B. The request is allowed and later rules are skipped
- C. Web ACL evaluation stops and the request is forwarded to the target
- D. The request is counted, and AWS WAF continues processing the remaining rules in the web ACL

### 5.

`low`

A company wants one fixed entry point for a global application so clients do not resolve different endpoints per Region, and wants client traffic to enter the AWS network close to the user. What does a standard AWS Global Accelerator accelerator provide?

- A. An anycast DNS name that changes with each endpoint's health
- B. Two static anycast IPv4 addresses, with traffic routed over the AWS global network to the optimal endpoint based on health, client location, and configured policies
- C. A single public IP address that moves between Regions on a schedule
- D. Static IPv6 addresses only, with no IPv4 support

### 6.

`medium`

A company creates a single AWS Site-to-Site VPN connection between its on-premises network and a VPC. How is the connection designed for redundancy?

- A. It has one tunnel; redundancy requires creating a second VPN connection
- B. It has two tunnels that share one public IP endpoint; redundancy comes from BGP route oscillation
- C. It has two tunnels, each with its own unique public IP address, and each tunnel terminates in a different Availability Zone; both should be configured for redundancy
- D. It has four tunnels, two in each of two Availability Zones

### 7.

`medium`

Users report that they cannot reach an application in a peer VPC. An engineer wants AWS to analyze the configuration and identify exactly which component blocks the path, without generating live test traffic between the resources. Which tool fits, and what does it do?

- A. Reachability Analyzer: it performs configuration analysis, producing hop-by-hop path details when the destination is reachable and identifying the blocking component when it is not
- B. VPC Flow Logs: they replay the blocked connection attempt end to end
- C. An AWS Config conformance pack: it evaluates connectivity rules across accounts
- D. Route 53 Resolver query logging: it records the failed connections

### 8.

`medium`

What is a VPC endpoint policy, and what does the default policy allow?

- A. An IAM identity-based policy attached to the endpoint's network interfaces; the default denies all principals
- B. A resource policy on the endpoint service; the default allows only the service owner's account
- C. A network ACL applied to the endpoint's subnets; the default allows all traffic within the VPC
- D. An IAM resource policy attached to the VPC endpoint that determines which principals can use it; the default allows all actions by all principals on all resources

### 9.

`medium`

A security team wants to block DNS queries from VPC instances to known-bad domains while allowing all other queries. They first add a network ACL outbound rule denying port 53, but instances still resolve names through the Amazon-provided DNS resolver. What is the correct AWS-native way to filter that DNS traffic?

- A. Add an inbound network ACL rule denying UDP port 53 from 0.0.0.0/0
- B. Use Route 53 Resolver DNS Firewall: create filtering rules in DNS Firewall rule groups and associate them with the VPC
- C. Enable VPC Flow Logs and block the source addresses with a metric filter alarm
- D. Attach an AWS WAF web ACL to the VPC and add a rule matching port 53

### 10.

`medium`

A team wants CloudFront to cache responses separately per query string, and separately wants to control which headers and cookies are forwarded to the origin. Which statement is correct?

- A. The cache policy controls what is forwarded to the origin; the origin request policy controls what is cached
- B. Cache policies and origin request policies are the same object under two names
- C. The cache policy controls the cache key (which values vary the cached object) and the TTL settings; the origin request policy controls which values CloudFront forwards to the origin
- D. Origin request policies apply only to custom origins, never to an S3 origin

### 11.

`medium`

After updating objects in an S3 origin behind a CloudFront distribution, users still see the old content for hours. The cache policy in use has a large minimum TTL. What is the supported way to force the edge locations to serve the new objects now?

- A. Create an invalidation for the object paths
- B. Reduce the distribution's default root object
- C. Create a second distribution in front of the same origin
- D. Disable origin access control on the bucket

### 12.

`higher`

A company releases a new version of an API and wants about 5% of DNS-resolved traffic to reach the new version while 95% stays on the old one, with the split adjustable while they observe. Which Route 53 configuration fits?

- A. A latency-based routing policy with two latency records
- B. A failover routing policy with a health check on the new version
- C. A geolocation routing policy keyed to the resolver's continent
- D. A weighted routing policy with relative weights such as 95 and 5

### 13.

`higher`

Which statement about associating AWS WAF web ACLs with resources is correct?

- A. One regional web ACL can be associated with both a CloudFront distribution and an Application Load Balancer in the same Region
- B. Regional web ACLs attach to regional resources such as Application Load Balancers, API Gateway REST APIs, AppSync GraphQL APIs, Cognito user pools, and App Runner services; CloudFront distributions require a global web ACL
- C. Each AWS resource can be associated with several web ACLs for defense in depth
- D. Web ACLs can be associated only with CloudFront distributions and Application Load Balancers; nothing else is supported

### 14.

`higher`

Which statements about network ACLs and security groups are correct?

1. Network ACLs are stateless: responses to allowed inbound traffic need their own outbound rule.
2. Security groups are stateful: responses to allowed inbound traffic are automatically allowed.
3. Network ACL rules are evaluated in order starting with the lowest-numbered rule, and the first match is applied.
4. Network ACLs can block DNS requests to and from the Amazon-provided DNS resolver (the VPC+2 address).

- A. 1 and 4 only
- B. 2 and 4 only
- C. 1, 2, and 3
- D. 1, 2, 3, and 4

### 15.

`higher`

Which statements about VPC endpoints are correct?

1. Gateway endpoints exist for Amazon S3 and Amazon DynamoDB.
2. Gateway endpoint traffic does not use AWS PrivateLink, unlike the other VPC endpoint types.
3. Interface endpoints create endpoint network interfaces with private IP addresses in the subnets you specify.
4. Traffic between a VPC and an endpoint service traverses the public internet.

- A. 1, 2, and 3
- B. 1 and 4 only
- C. 2 and 4 only
- D. 1, 2, 3, and 4

### 16.

`higher`

Which statements about Route 53 routing policies are correct?

1. Latency-based routing answers a query from the Region that gives the user the lowest latency, based on latency data measured over time.
2. Weighted routing sends traffic to a resource in proportion to the relative weight assigned to that resource's records.
3. A latency routing policy can be used for records in a private hosted zone.
4. Weighted routing considers the geographic location of the resolver that sends the query.

- A. 1 and 4 only
- B. 2 and 3 only
- C. 1, 2, and 4
- D. 1, 2, and 3

### 17.

`high`

An operations team needs per-request evidence for an Application Load Balancer: which client IP hit the load balancer, when, along which request path, with which response code and target response time. They find no such records anywhere. What is the most likely explanation, and what does the relevant feature actually provide?

- A. ELB access logs are always on for ALBs; the records live in CloudTrail event history
- B. ELB access logs are an optional feature that is disabled by default; when enabled, they capture request time, client IP address, latencies, request paths, and server responses, stored as compressed files in an S3 bucket you specify
- C. ELB access logs record only 5xx responses, so normal traffic produces no records
- D. ALBs cannot log per-request data; VPC Flow Logs is the only source of request-level detail

### 18.

`high`

A workload runs on 200 EC2 instances, each with an auto-assigned public IPv4 address, and the instances reach Amazon S3 over the internet. The company wants to reduce networking cost without reducing availability. Which change does current AWS pricing support best?

- A. Keep the auto-assigned public IPv4 addresses; AWS no longer charges for them
- B. Replace the public addresses with a NAT gateway in every Availability Zone, which is cheaper per instance
- C. Move the instances to private subnets, removing the public IPv4 addresses, and reach S3 through an S3 gateway endpoint, which has no additional charge
- D. Attach a WAF web ACL to the instances to reduce the number of billable IP addresses

### 19.

`higher`

Backend servers authenticate clients by validating client certificates during the TLS handshake; the handshake must complete between client and server, with no intermediary terminating or re-encrypting the session. A load balancer is added in front of them. Which configuration meets the requirement?

- A. An ALB HTTPS listener on port 443 forwarding to an HTTPS target group
- B. An NLB TLS listener on port 443 forwarding to a TCP target group
- C. An NLB TCP listener on port 443 forwarding to a TCP target group
- D. An NLB TLS listener on port 443 forwarding to a TLS target group

### 20.

`medium`

The requirement changes: TLS termination at the load balancer is now acceptable, and the load balancer must route requests to different target groups by HTTP header and path. Which configuration provides the header and path routing?

- A. An NLB TCP listener on port 443
- B. An NLB TLS listener on port 443
- C. An ALB HTTPS listener on port 443 with listener rules on headers and paths
- D. An NLB TCP listener on port 443 with a TLS target group

### 21.

`medium`

After cutting over from an old web tier to an Application Load Balancer, every target fails health checks on the application port. The targets' security group allows that port only from the old tier's security group; the instances answer correctly when tested locally on each instance. Which change makes the health checks pass?

- A. Add an outbound rule to the targets' security group allowing the port to the load balancer's security group
- B. Add an inbound rule to the load balancer's security group allowing the port from the targets' security group
- C. Add an inbound rule to the targets' security group allowing the port from the load balancer's security group
- D. Register the targets by IP address instead of instance ID

### 22.

`higher`

After the health-check fix, targets report healthy but internet clients cannot reach the application through the new load balancer. The targets' security group allows the application port from the load balancer's security group; the load balancer's security group allows port 443 only from the old tier's security group, which no longer exists. Where does the missing permission live?

- A. In an inbound rule on the targets' security group allowing port 443 from anywhere
- B. In an inbound rule on the load balancer's security group allowing port 443 from the client range
- C. In an outbound rule on the targets' security group allowing responses to clients
- D. In a rule on the old tier's security group, restored for the new load balancer

---

## Answer key

These answers were verified against the current AWS documentation on 2026-12-17; each entry's `Source:` line is a live docs.aws.amazon.com URL. Log every miss with its domain and the misconception behind it.

**1. B.** Network ACL rules are evaluated in order, starting with the lowest-numbered rule; when traffic matches a rule, that rule is applied and no additional rules are evaluated. There is no "deny wins" or "most specific wins" logic. Rule 100 matches port 443 before rule 200 ever sees the traffic. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html.

**2. C.** Flow logs do not capture real-time log streams: after you create a flow log, it can take several minutes to begin collecting and publishing data. They can capture accepted traffic, rejected traffic, or all traffic (so B is wrong), and you can create flow logs for a VPC, a subnet, or a network interface with no one-per-account limit (so D is wrong). Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-basics.html.

**3. A.** With a latency-based routing policy, Route 53 checks which Regions you created latency records for, finds the Region that gives the user the lowest latency, and returns that record's value. Weighted routing splits traffic by weight, failover routing is active/passive, and geolocation answers by the viewer's geographic location. Domain 5.
Source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-latency.html.

**4. D.** Allow and Block are terminating actions: the match determines the final disposition and AWS WAF does not process any later rules. Count is a non-terminating action: AWS WAF counts the request, then continues processing the rules that follow in the web ACL. Domain 5.
Source: https://docs.aws.amazon.com/waf/latest/developerguide/web-acl-rule-actions.html.

**5. B.** By default, Global Accelerator provides static IP addresses that you associate with the accelerator; for IPv4 there are two static anycast IPv4 addresses (dual-stack adds two static IPv6 addresses). For standard accelerators, Global Accelerator routes traffic over the AWS global network to the optimal endpoint based on health, client location, and configured policies; endpoints can be Network Load Balancers, Application Load Balancers, EC2 instances, or Elastic IP addresses. Domain 5.
Source: https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html.

**6. C.** Each Site-to-Site VPN connection has two tunnels, with each tunnel using a unique public IP address, and each tunnel terminates in a different Availability Zone. It is important to configure both tunnels for redundancy: when one becomes unavailable, traffic is automatically routed to the available tunnel. Standard tunnel bandwidth is up to 1.25 Gbps per tunnel. Domain 5.
Source: https://docs.aws.amazon.com/vpn/latest/s2svpn/VPNTunnels.html.

**7. A.** Reachability Analyzer is a configuration analysis tool: when the destination is reachable it produces hop-by-hop details of the virtual network path, and when it is not it identifies the blocking component (for example a security group, network ACL, route table, or load balancer configuration issue). It analyzes configuration rather than replaying live traffic, and you are charged per analysis run. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/reachability/what-is-reachability-analyzer.html.

**8. D.** A VPC endpoint policy is an IAM resource policy that you attach to a VPC endpoint; it determines which principals can use the VPC endpoint to access the endpoint service. The default VPC endpoint policy allows all actions by all principals on all resources over the VPC endpoint. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html.

**9. B.** Network ACLs can't block DNS requests to or from the Route 53 Resolver (the VPC+2 address), so no NACL rule can filter those queries. Route 53 Resolver DNS Firewall is the native option: you create reusable filtering rules in DNS Firewall rule groups, associate the rule groups to your VPC, and deny the domains you know to be bad while allowing all other queries. Domain 5.
Source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resolver-dns-firewall.html and https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html.

**10. C.** A cache policy controls what CloudFront caches: cache key settings decide which values (query strings, headers, cookies) are included in the cache key, and TTL settings decide how long objects remain valid. An origin request policy controls which values CloudFront forwards to the origin. They solve different problems, and origin request policies are not limited to custom origins. Domain 5.
Source: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cache-key-understand-cache-policy.html and https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/origin-request-understand-origin-request-policy.html.

**11. A.** Objects stay in the CloudFront cache until their TTL expires, and a cache policy minimum TTL keeps content cached even when the origin sends no-cache directives. Creating an invalidation for the object paths forces the edge locations to remove the cached copies, so the next requests fetch the updated objects from the origin. Domain 5.
Source: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html.

**12. D.** With weighted routing you create records with the same name and type for each resource and give each record a relative weight; Route 53 sends traffic to a resource based on its weight as a share of the total weight of all records in the group. Weights of 95 and 5 therefore direct roughly 5% of DNS queries to the new version, and you can adjust the weights while observing. Domain 5.
Source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-weighted.html.

**13. B.** Regional web ACLs associate with regional resources: API Gateway REST APIs, Application Load Balancers, ELB for Envoy proxy, AppSync GraphQL APIs, Cognito user pools, App Runner services, and Amplify apps. CloudFront distributions require a global web ACL (hard-coded to us-east-1). Each AWS resource can be associated with only one web ACL, and a web ACL associated with a CloudFront distribution cannot be associated with any other resource type. Domain 5.
Source: https://docs.aws.amazon.com/waf/latest/developerguide/web-acl-associating-aws-resource.html.

**14. C.** Statements 1–3 are correct: NACLs are stateless (responses to allowed inbound traffic need their own outbound rule), security groups are stateful (responses to allowed inbound traffic are automatically allowed), and NACL rules are evaluated in order from the lowest-numbered rule with the first match applied. Statement 4 is false: network ACLs can't block DNS requests to or from the Route 53 Resolver; use Route 53 Resolver DNS Firewall for that. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html.

**15. A.** Statements 1–3 are correct: gateway endpoints exist for S3 and DynamoDB; gateway endpoints do not use AWS PrivateLink, unlike the other VPC endpoint types; and interface endpoints create endpoint network interfaces with private IP addresses in the subnets you specify. Statement 4 is false: traffic between a VPC endpoint and an endpoint service stays within the AWS network, without traversing the public internet. Domain 5.
Source: https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html and https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html.

**16. D.** Statements 1–3 are correct: latency-based routing answers from the Region with the lowest latency for the user; weighted routing sends traffic in proportion to the assigned relative weights; and latency routing policies can be used for records in private hosted zones. Statement 4 is false: geographic location of the query source is what geolocation and geoproximity routing policies consider, not weighted routing. Domain 5.
Source: https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-latency.html and https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-weighted.html.

**17. B.** ELB access logs are an optional feature of Elastic Load Balancing that is disabled by default — that is why no records exist. When enabled, they capture detailed information about requests sent to the load balancer: the time a request was received, the client's IP address, latencies, request paths, and server responses, stored as compressed files in an S3 bucket you specify. VPC Flow Logs records IP flow metadata, not per-request HTTP detail. Domain 5.
Source: https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-access-logs.html.

**18. C.** AWS charges for all public IPv4 addresses, including public IPv4 addresses associated with running instances and Elastic IP addresses; moving instances to private subnets removes that per-address charge. S3 gateway endpoints provide reliable connectivity to S3 and DynamoDB without an internet gateway or NAT device, and there is no additional charge for using gateway endpoints. Domain 5.
Source: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-instance-addressing.html and https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html.

**19. C.** An NLB TCP listener passes the encrypted stream through at layer 4, so the servers complete the TLS handshake with the client and can validate its certificate. A TLS listener terminates TLS at the load balancer with its server certificate (B, D), so the client certificate never reaches the targets; an ALB HTTPS listener terminates at the load balancer as well (A). Domain 5.
Source: https://docs.aws.amazon.com/elasticloadbalancing/latest/network/load-balancer-listeners.html.

**20. C.** Header and path routing is layer 7: only an application load balancer inspects HTTP requests. NLB listeners operate at layer 4 regardless of protocol — a TCP listener passes bytes through and a TLS listener terminates TLS, but neither reads HTTP headers (A, B, D). Domain 5.
Source: https://docs.aws.amazon.com/elasticloadbalancing/latest/application/listener-rules.html.

**21. C.** Health checks originate at the load balancer's nodes and terminate at the targets, so the targets' security group must allow inbound from the load balancer's security group. Security groups are stateful, so responses need no outbound rule (A); an inbound rule on the load balancer's security group governs client-to-load-balancer traffic, not load-balancer-to-target (B); the registration type does not change which security-group rules apply (D). Domain 5.
Source: https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-security-groups.html.

**22. B.** Each security group gates traffic to the ENIs it is attached to; clients terminate at the load balancer, so the client-facing gate is the load balancer's inbound rule, which still points at a decommissioned tier. The targets only need the load-balancer hop, already fixed (A adds an unnecessary public path to the targets); SG statefulness makes C unnecessary; restoring a deleted tier's group (D) is not how the new load balancer's permissions are defined. Domain 5.
Source: https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-it-works.html.